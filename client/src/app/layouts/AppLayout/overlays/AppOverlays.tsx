import { useCallback, useEffect, useState } from "react";
import { useParams } from "react-router";
import { SprintFormDialog } from "@/features/sprints/components/SprintFormDialog";
import { TodoDetailsDialog } from "@/features/todos/components/TodoDetailsDialog";
import { AiPlanningHost } from "./AiPlanningHost";
import { CommandPaletteHost } from "./CommandPaletteHost";
import { useAppShortcuts } from "./hooks/useAppShortcuts";
import { CompleteSprintAction } from "./sprint-actions/CompleteSprintAction";
import { StartSprintAction } from "./sprint-actions/StartSprintAction";
import { WorkspaceBackgroundPicker } from "@/features/appearance/components/WorkspaceBackgroundPicker";
import { useLayoutStore } from "../shared/store/layoutStore";

export function AppOverlays() {
  const { projectId } = useParams();
  const backgroundPickerOpen = useLayoutStore((state) => state.isBackgroundPickerOpen);
  const setAiPlanningTab = useLayoutStore((state) => state.setAiPlanningTab);
  const [createSprintOpen, setCreateSprintOpen] = useState(false);
  const [startSprintOpen, setStartSprintOpen] = useState(false);
  const [completeSprintOpen, setCompleteSprintOpen] = useState(false);
  const [selectedTodoId, setSelectedTodoId] = useState<string | null>(null);
  const openCreateSprint = useCallback(() => setCreateSprintOpen(true), []);
  const openStartSprint = useCallback(() => setStartSprintOpen(true), []);
  const openCompleteSprint = useCallback(() => setCompleteSprintOpen(true), []);
  const { registry, activeSprintId } = useAppShortcuts({
    projectId,
    onCreateSprint: openCreateSprint,
    onStartSprint: openStartSprint,
    onCompleteSprint: openCompleteSprint,
  });

  useEffect(() => {
    if (!projectId) setAiPlanningTab(null);
  }, [projectId, setAiPlanningTab]);

  return (
    <>
      <CommandPaletteHost
        registry={registry}
        onOpenTodo={setSelectedTodoId}
      />
      {backgroundPickerOpen && <WorkspaceBackgroundPicker />}
      {projectId && createSprintOpen && (
        <SprintFormDialog
          open
          projectId={projectId}
          onOpenChange={setCreateSprintOpen}
        />
      )}
      {projectId && startSprintOpen && (
        <StartSprintAction
          projectId={projectId}
          onOpenChange={setStartSprintOpen}
        />
      )}
      {projectId && completeSprintOpen && activeSprintId && (
        <CompleteSprintAction
          projectId={projectId}
          activeSprintId={activeSprintId}
          onOpenChange={setCompleteSprintOpen}
        />
      )}
      {projectId && (
        <AiPlanningHost
          projectId={projectId}
          onOpenTodo={setSelectedTodoId}
        />
      )}
      {selectedTodoId && (
        <TodoDetailsDialog
          todoId={selectedTodoId}
          onOpenChange={(open) => !open && setSelectedTodoId(null)}
        />
      )}
    </>
  );
}
