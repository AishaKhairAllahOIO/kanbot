import { useEffect, useMemo, useRef, useState } from "react";
import {
  DndContext,
  DragOverlay,
  KeyboardSensor,
  MouseSensor,
  TouchSensor,
  closestCenter,
  pointerWithin,
  useSensor,
  useSensors,
  type CollisionDetection,
  type DragEndEvent,
} from "@dnd-kit/core";
import { sortableKeyboardCoordinates } from "@dnd-kit/sortable";
import { createPortal } from "react-dom";
import { useLocation, useNavigate, useParams } from "react-router";
import type { Todo, TodoPriority, TodoType } from "@/shared/types/api";
import { ApiError, getErrorMessage } from "@/shared/api/errors";
import { Button } from "@/shared/components/Button";
import { EmptyState } from "@/shared/components/EmptyState";
import { Modal } from "@/shared/components/Modal";
import { Skeleton } from "@/shared/components/Skeleton";
import { useDocumentTitle } from "@/shared/hooks/useDocumentTitle";
import { useLayoutStore } from "@/app/layouts/AppLayout/shared/store/layoutStore";
import { useUiPreferencesStore } from "@/app/stores/uiPreferencesStore";
import { useTodos } from "@/features/todos/hooks/useTodos";
import { useRemoveTodo, useMoveTodo } from "@/features/todos/hooks";
import { useSprints } from "@/features/sprints/hooks/useSprints";
import { PlannedSprintSection } from "@/features/backlog/components/PlannedSprintSection";
import { Topbar } from "@/app/layouts";
import { BacklogToolbar } from "@/features/backlog/components/BacklogToolbar";
import { BacklogTodoSection } from "@/features/backlog/components/BacklogTodoSection";
import { BulkActionsBar } from "@/features/todos/components/BulkActionsBar";
import { useBulkTodoActions } from "@/features/todos/hooks/useBulkTodoActions";
import {
  exportTodosToCsv,
  exportTodosToMarkdown,
} from "@/features/todos/utils/exportTodos";
import { TodoDetailsDialog } from "@/features/todos/components/TodoDetailsDialog";
import { TodoRowPreview } from "@/features/todos/components/TodoRow";
import { SprintFormDialog } from "@/features/sprints/components/SprintFormDialog";
import { LabelManagementDialog } from "@/features/todos/components/labels";
import { SprintTemplateDialog } from "@/features/sprints/components/SprintTemplateDialog";
import {
  buildBacklogFilterPath,
  matchesBacklogFilters,
  parseBacklogFilterPath,
} from "@/features/backlog/utils/backlogFilterSlug";

interface TodoListDragData {
  listId: string;
  itemIds: string[];
  todoKey?: string;
  todo?: Todo;
}

const listAwareCollisionDetection: CollisionDetection = (args) => {
  const pointerCollisions = pointerWithin(args);
  const pointerItemCollisions = pointerCollisions.filter(
    ({ id }) => !String(id).startsWith("list:"),
  );
  if (pointerItemCollisions.length > 0) return pointerItemCollisions;
  if (pointerCollisions.length > 0) return pointerCollisions;

  return closestCenter(args);
};

export function BacklogPage() {
  useDocumentTitle("Backlog");
  const { projectId = "" } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const pendingFilterPath = useRef<string | null>(null);
  const lastFilterPath = useRef(location.pathname);
  const skipFilterPathSync = useRef(false);
  const stateHighlightTimeout = useRef<number | null>(null);
  const setAiPlanningTab = useLayoutStore((state) => state.setAiPlanningTab);
  const setSectionCollapsed = useUiPreferencesStore((state) => state.setCollapsed);
  const [newlyAddedTodoIds, setNewlyAddedTodoIds] = useState<Set<string>>(
    () => new Set(),
  );
  const [highlightedSprintId, setHighlightedSprintId] = useState<string | null>(null);
  const [initialFilters] = useState(() =>
    parseBacklogFilterPath(location.pathname, projectId),
  );
  const [search, setSearch] = useState(initialFilters.search);
  const [priority, setPriority] = useState<TodoPriority | "">(
    initialFilters.priority,
  );
  const [type, setType] = useState<TodoType | "">(initialFilters.type);
  const [label, setLabel] = useState(initialFilters.label);
  const [selectedTodoId, setSelectedTodoId] = useState<string | null>(null);
  const [deletingTodo, setDeletingTodo] = useState<Todo>();
  const [deleteError, setDeleteError] = useState("");
  const [createSprintOpen, setCreateSprintOpen] = useState(false);
  const [createTodoOpen, setCreateTodoOpen] = useState(false);
  const [manageLabelsOpen, setManageLabelsOpen] = useState(false);
  const [sprintTemplateOpen, setSprintTemplateOpen] = useState(false);
  const [draggedTodo, setDraggedTodo] = useState<Todo | null>(null);
  const [draggedTodoWidth, setDraggedTodoWidth] = useState<number | null>(null);

  useEffect(() => {
    if (pendingFilterPath.current === location.pathname) {
      pendingFilterPath.current = null;
      lastFilterPath.current = location.pathname;
      return;
    }
    if (lastFilterPath.current === location.pathname) return;

    lastFilterPath.current = location.pathname;
    skipFilterPathSync.current = true;
    const filters = parseBacklogFilterPath(location.pathname, projectId);
    setSearch(filters.search);
    setPriority(filters.priority);
    setType(filters.type);
    setLabel(filters.label);
  }, [location.pathname, projectId]);

  useEffect(() => {
    if (skipFilterPathSync.current) {
      skipFilterPathSync.current = false;
      return;
    }
    const nextPath = buildBacklogFilterPath(projectId, {
      search,
      priority,
      type,
      label,
    });
    if (nextPath === location.pathname) return;
    pendingFilterPath.current = nextPath;
    navigate(nextPath, { replace: true });
  }, [label, location.pathname, navigate, priority, projectId, search, type]);

  useEffect(() => {
    let highlightTimeout: number | undefined;

    const handleBacklogTodosAdded = (event: Event) => {
      const todoIds = (event as CustomEvent<unknown>).detail;
      if (!Array.isArray(todoIds) || !todoIds.every((id) => typeof id === "string")) {
        return;
      }

      setSectionCollapsed(`backlog:${projectId}:todos`, false);
      setNewlyAddedTodoIds(new Set(todoIds));
      window.clearTimeout(highlightTimeout);
      highlightTimeout = window.setTimeout(
        () => setNewlyAddedTodoIds(new Set()),
        3200,
      );
    };

    window.addEventListener("kanbot:backlog-todos-added", handleBacklogTodosAdded);
    return () => {
      window.removeEventListener("kanbot:backlog-todos-added", handleBacklogTodosAdded);
      window.clearTimeout(highlightTimeout);
    };
  }, [projectId, setSectionCollapsed]);

  useEffect(() => {
    const state = location.state as {
      highlightTodoIds?: unknown;
      highlightSprintId?: unknown;
    } | null;
    const todoIds = state?.highlightTodoIds;
    const validTodoIds =
      Array.isArray(todoIds) && todoIds.every((id) => typeof id === "string")
        ? todoIds
        : null;
    const sprintId =
      typeof state?.highlightSprintId === "string"
        ? state.highlightSprintId
        : null;
    if (!validTodoIds?.length && !sprintId) {
      return;
    }

    if (validTodoIds?.length) {
      setSectionCollapsed(`backlog:${projectId}:todos`, false);
    }
    if (sprintId) {
      setSectionCollapsed(`backlog:sprint:${sprintId}`, false);
    }
    if (stateHighlightTimeout.current !== null) {
      window.clearTimeout(stateHighlightTimeout.current);
    }
    window.requestAnimationFrame(() => {
      setNewlyAddedTodoIds(new Set(validTodoIds ?? []));
      setHighlightedSprintId(sprintId);
      stateHighlightTimeout.current = window.setTimeout(
        () => {
          setNewlyAddedTodoIds(new Set());
          setHighlightedSprintId(null);
        },
        3200,
      );
    });
    navigate(`${location.pathname}${location.search}${location.hash}`, {
      replace: true,
      state: null,
    });
  }, [location.hash, location.key, location.pathname, location.search, location.state, navigate, projectId, setSectionCollapsed]);

  useEffect(() => () => {
    if (stateHighlightTimeout.current !== null) {
      window.clearTimeout(stateHighlightTimeout.current);
    }
  }, []);

  const projectTodosQuery = useTodos(projectId);
  const sprintsQuery = useSprints(projectId);
  const todoMove = useMoveTodo(projectId);
  const dragSensors = useSensors(
    useSensor(MouseSensor, { activationConstraint: { distance: 4 } }),
    useSensor(TouchSensor, {
      activationConstraint: { delay: 180, tolerance: 8 },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  );
  const todoRemove = useRemoveTodo(projectId);
  const bulk = useBulkTodoActions(projectId);

  function openAiPlanningTab(tab: "generate" | "plan") {
    setAiPlanningTab(tab);
  }

  const projectTodos = useMemo(
    () => projectTodosQuery.data?.todos ?? [],
    [projectTodosQuery.data?.todos],
  );
  const backlogTodos = useMemo(
    () => projectTodos.filter((todo) => todo.sprintId === null),
    [projectTodos],
  );
  const filteredProjectTodos = useMemo(
    () =>
      projectTodos.filter((todo) =>
        matchesBacklogFilters(todo, { search, priority, type, label }),
      ),
    [label, priority, projectTodos, search, type],
  );
  const filteredTodos = useMemo(
    () => filteredProjectTodos.filter((todo) => todo.sprintId === null),
    [filteredProjectTodos],
  );
  const sprints = sprintsQuery.data?.sprints ?? [];
  const plannedSprints = sprints.filter(
    (sprint) => sprint.status === "planned",
  );
  const activeSprint =
    sprints.find((sprint) => sprint.status === "active") ?? null;

  const availableLabels = useMemo(() => {
    const set = new Set<string>();
    projectTodos.forEach((t) => t.labels.forEach((l) => set.add(l)));
    return Array.from(set).sort();
  }, [projectTodos]);

  const filtersActive = Boolean(search.trim() || priority || type || label);
  const totalPoints = backlogTodos.reduce(
    (sum, todo) => sum + (todo.storyPoints ?? 0),
    0,
  );

  function handleCrossListDragEnd(event: DragEndEvent) {
    setDraggedTodo(null);
    setDraggedTodoWidth(null);
    if (!event.over || event.active.id === event.over.id) return;
    const activeData = event.active.data.current as
      | TodoListDragData
      | undefined;
    const overData = event.over.data.current as TodoListDragData | undefined;
    if (!activeData || !overData) return;

    const droppingOnList = String(event.over.id).startsWith("list:");
    const sameList = activeData.listId === overData.listId;
    const overIndex = overData.itemIds.indexOf(String(event.over.id));
    const position = droppingOnList
      ? overData.itemIds.length - Number(sameList)
      : overIndex;
    if (position < 0) return;

    todoMove.mutate({
      todoId: String(event.active.id),
      body: {
        sprintId: overData.listId === "backlog" ? null : overData.listId,
        position,
      },
    });
  }

  async function deleteTodo() {
    if (!deletingTodo) return;
    setDeleteError("");
    try {
      await todoRemove.mutateAsync(deletingTodo.id);
      setDeletingTodo(undefined);
    } catch (error) {
      if (error instanceof ApiError && error.code === "NOT_FOUND") {
        setDeletingTodo(undefined);
        return;
      }
      setDeleteError(getErrorMessage(error));
    }
  }

  function clearFilters() {
    setSearch("");
    setPriority("");
    setType("");
    setLabel("");
  }

  return (
    <section>
      <Topbar
        title="Backlog"
        meta={
          projectTodosQuery.isLoading ? (
            <span role="status" aria-label="Loading backlog summary">
              <Skeleton className="h-4 w-24" />
            </span>
          ) : (
            <span className="shrink-0">
              {backlogTodos.length} todos · {totalPoints} pts
            </span>
          )
        }
      />
      <BacklogToolbar
        search={search}
        setSearch={setSearch}
        priority={priority}
        setPriority={setPriority}
        type={type}
        setType={setType}
        label={label}
        setLabel={setLabel}
        availableLabels={availableLabels}
        onClearFilters={clearFilters}
        onManageLabels={() => setManageLabelsOpen(true)}
        onOpenSprintTemplate={() => setSprintTemplateOpen(true)}
        onExportCsv={() =>
          exportTodosToCsv(backlogTodos, `${projectId}-backlog.csv`)
        }
        onExportMarkdown={() =>
          exportTodosToMarkdown(
            backlogTodos,
            `Project Backlog`,
            `${projectId}-backlog.md`,
          )
        }
        onCreateTodo={() => setCreateTodoOpen(true)}
        onCreateSprint={() => setCreateSprintOpen(true)}
      />

      <DndContext
        sensors={dragSensors}
        collisionDetection={listAwareCollisionDetection}
        onDragStart={({ active }) => {
          const data = active.data.current as TodoListDragData | undefined;
          setDraggedTodo(data?.todo ?? null);
          setDraggedTodoWidth(active.rect.current.initial?.width ?? null);
        }}
        onDragEnd={handleCrossListDragEnd}
        onDragCancel={() => {
          setDraggedTodo(null);
          setDraggedTodoWidth(null);
        }}
        accessibility={{
          announcements: {
            onDragStart: ({ active }) => {
              const data = active.data.current as TodoListDragData | undefined;
              return `Picked up ${data?.todoKey ?? active.id}.`;
            },
            onDragOver: ({ active, over }) => {
              const data = active.data.current as TodoListDragData | undefined;
              return over ? `Moving ${data?.todoKey ?? active.id}.` : "";
            },
            onDragEnd: ({ active, over }) => {
              const data = active.data.current as TodoListDragData | undefined;
              return over ? `Dropped ${data?.todoKey ?? active.id}.` : "";
            },
            onDragCancel: ({ active }) => {
              setDraggedTodo(null);
              setDraggedTodoWidth(null);
              const data = active.data.current as TodoListDragData | undefined;
              return `Cancelled moving ${data?.todoKey ?? active.id}.`;
            },
          },
        }}
      >
        <div className="pb-8">
          {projectTodosQuery.isError && (
            <div className="mb-4">
              <EmptyState
                title="Project todos could not be loaded"
                description={getErrorMessage(projectTodosQuery.error)}
                error
                action={
                  <Button onClick={() => void projectTodosQuery.refetch()}>
                    Try again
                  </Button>
                }
              />
            </div>
          )}
          {sprintsQuery.isError && (
            <div className="mb-4">
              <EmptyState
                title="Sprints could not be loaded"
                description={getErrorMessage(sprintsQuery.error)}
                error
                action={
                  <Button onClick={() => void sprintsQuery.refetch()}>
                    Try again
                  </Button>
                }
              />
            </div>
          )}
          {sprintsQuery.isLoading && (
            <div
              className="mb-4 grid gap-3"
              role="status"
              aria-label="Loading planned sprints"
            >
              <SprintSectionSkeleton />
            </div>
          )}
          {plannedSprints.map((sprint) => (
            <PlannedSprintSection
              key={sprint.id}
              projectId={projectId}
              sprint={sprint}
              filters={{ search, priority, type, label }}
              filtersActive={filtersActive}
              filterRevision={location.key}
              onClearFilters={clearFilters}
              isHighlighted={highlightedSprintId === sprint.id}
              sprints={sprints}
              activeSprint={activeSprint}
              onOpenTodo={setSelectedTodoId}
              onDeleteTodo={setDeletingTodo}
              isSelected={bulk.isSelected}
              onToggleSelect={bulk.toggle}
              onToggleSelectAll={bulk.toggleAll}
            />
          ))}

          {projectTodosQuery.isLoading ? (
            <BacklogLoadingSkeleton />
          ) : !projectTodosQuery.isError ? (
            <BacklogTodoSection
              highlightedTodoIds={newlyAddedTodoIds}
              projectId={projectId}
              todos={filteredTodos}
              totalTodos={backlogTodos.length}
              totalPoints={totalPoints}
              summaryLoading={projectTodosQuery.isLoading}
              sprints={sprints}
              filtersActive={filtersActive}
              isSelected={bulk.isSelected}
              onToggleSelect={bulk.toggle}
              onToggleSelectAll={() =>
                bulk.toggleAll(filteredTodos.map((t) => t.id))
              }
              isAllSelected={
                filteredTodos.length > 0 &&
                filteredTodos.every((t) => bulk.isSelected(t.id))
              }
              onClearFilters={clearFilters}
              onOpenTodo={setSelectedTodoId}
              onMoveTodo={(todoId, body) => todoMove.mutate({ todoId, body })}
              onDeleteTodo={setDeletingTodo}
              onGenerateTodos={() => openAiPlanningTab("generate")}
            />
          ) : null}
        </div>
        {createPortal(
          <DragOverlay dropAnimation={null}>
            {draggedTodo && (
              <div style={{ width: draggedTodoWidth ?? undefined }}>
                <TodoRowPreview todo={draggedTodo} />
              </div>
            )}
          </DragOverlay>,
          document.body,
        )}
      </DndContext>

      <BulkActionsBar
        selectedCount={bulk.selectedCount}
        sprints={sprints}
        isProcessing={bulk.isProcessing}
        error={bulk.error}
        onClear={bulk.clear}
        onMoveToSprint={bulk.bulkMoveToSprint}
        onChangePriority={bulk.bulkChangePriority}
        onDelete={bulk.bulkDelete}
      />

      {manageLabelsOpen && (
        <LabelManagementDialog
          open
          projectId={projectId}
          allLabels={availableLabels}
          onOpenChange={setManageLabelsOpen}
        />
      )}
      {sprintTemplateOpen && (
        <SprintTemplateDialog
          open
          projectId={projectId}
          onOpenChange={setSprintTemplateOpen}
        />
      )}
      {selectedTodoId && (
        <TodoDetailsDialog
          todoId={selectedTodoId}
          onOpenChange={(open) => !open && setSelectedTodoId(null)}
        />
      )}
      {createTodoOpen && (
        <TodoDetailsDialog
          todoId={null}
          projectId={projectId}
          onOpenChange={setCreateTodoOpen}
        />
      )}
      {createSprintOpen && (
        <SprintFormDialog
          open
          projectId={projectId}
          onOpenChange={setCreateSprintOpen}
        />
      )}
      <Modal
        open={Boolean(deletingTodo)}
        onOpenChange={(open) => {
          if (!open) {
            setDeletingTodo(undefined);
            setDeleteError("");
          }
        }}
        title={`Delete “${deletingTodo?.key ?? "todo"}”?`}
        description="This permanently deletes this todo."
        size="confirm"
      >
        <div className="grid gap-4">
          {deleteError && (
            <p role="alert" className="text-small text-danger">
              {deleteError}
            </p>
          )}
          <div className="flex justify-end gap-2">
            <Button onClick={() => setDeletingTodo(undefined)}>Cancel</Button>
            <Button
              variant="danger"
              loading={todoRemove.isPending}
              onClick={() => void deleteTodo()}
            >
              Delete todo
            </Button>
          </div>
        </div>
      </Modal>
    </section>
  );
}

function SprintSectionSkeleton() {
  return (
    <section className="theme-card mb-4 overflow-hidden rounded-md border-s-2 border-s-info">
      <header className="flex min-h-12 flex-wrap items-center gap-3 border-b border-line bg-info/5 px-3 py-2">
        <Skeleton className="size-7 shrink-0" />
        <div className="flex min-w-40 flex-1 items-center gap-2">
          <Skeleton className="h-4 w-32" />
          <Skeleton className="h-5 w-16 rounded-full" />
          <Skeleton className="h-3 w-28" />
        </div>
        <Skeleton className="h-6 w-24 rounded-full" />
        <Skeleton className="h-8 w-8" />
      </header>
      <div className="grid gap-1 py-2">
        {Array.from({ length: 3 }, (_, index) => (
          <div key={index} className="flex min-h-11 items-center gap-2 px-2">
            <Skeleton className="size-4 shrink-0" />
            <Skeleton className="h-3 w-12 shrink-0" />
            <Skeleton className="h-4 min-w-0 flex-1" />
            <Skeleton className="hidden h-6 w-16 rounded-full sm:block" />
            <Skeleton className="hidden h-6 w-20 rounded-full md:block" />
            <Skeleton className="size-6 shrink-0 rounded-full" />
          </div>
        ))}
      </div>
    </section>
  );
}

function BacklogLoadingSkeleton() {
  return (
    <section
      className="theme-card mt-5 overflow-hidden rounded-md border-s-2 border-s-brand"
      role="status"
      aria-label="Loading backlog"
    >
      <div className="flex min-h-12 items-center gap-2 border-b border-line bg-brand-soft/50 px-3">
        <Skeleton className="size-4" />
        <Skeleton className="size-7 rounded-sm" />
        <Skeleton className="h-4 w-20" />
        <Skeleton className="h-5 w-28 rounded-full" />
        <Skeleton className="ms-auto h-4 w-12" />
      </div>
      <div className="grid gap-1 py-2">
        {Array.from({ length: 4 }, (_, index) => (
          <div key={index} className="flex min-h-11 items-center gap-2 px-2">
            <Skeleton className="size-4 shrink-0" />
            <Skeleton className="h-4 w-3 shrink-0" />
            <Skeleton className="h-3 w-14 shrink-0" />
            <Skeleton className="h-4 min-w-0 flex-1" />
            <Skeleton className="hidden h-6 w-14 rounded-full sm:block" />
            <Skeleton className="hidden h-6 w-20 rounded-full sm:block" />
            <Skeleton className="size-6 shrink-0 rounded-full" />
            <Skeleton className="size-6 shrink-0" />
          </div>
        ))}
      </div>
      <div className="flex min-h-14 items-center gap-3 border-t border-dashed border-line-strong px-4 py-2">
        <Skeleton className="size-4 shrink-0" />
        <Skeleton className="h-4 w-20 shrink-0" />
        <Skeleton className="h-4 min-w-0 w-56 max-w-full" />
      </div>
    </section>
  );
}
