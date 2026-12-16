import { ApiError } from "@/shared/api/errors";
import {
  createMockId,
  forgetDeletedMockTodo,
  getDeletedMockTodo,
  getTodo,
  mockProjects,
  mockSprints,
  mockTodos,
  rememberDeletedMockTodo,
} from "@/shared/api/mockDatabase";
import type {
  BulkCreateTodosRequest,
  BulkCreateTodosResponse,
  CreateTodoRequest,
  MoveTodoRequest,
  Todo,
  TodoListQuery,
  UpdateTodoRequest,
} from "@/shared/types/api";

const listRank = { todo: 0, in_progress: 1, in_review: 2, done: 3 };
const now = () => new Date().toISOString();
const undoTimers = new Map<string, ReturnType<typeof setTimeout>>();
const nextTodoNumber = new Map(
  mockProjects.map((project) => [
    project.id,
    mockTodos
      .filter((todo) => todo.projectId === project.id)
      .reduce(
        (max, todo) => Math.max(max, Number(todo.key.split("-").at(-1)) || 0),
        0,
      ) + 1,
  ]),
);

function requireTodo(todoId: string): Todo {
  const todo = getTodo(todoId);
  if (!todo) throw new ApiError(404, "NOT_FOUND", "Todo not found.");
  return todo;
}

function nextKey(projectId: string): string {
  const project = mockProjects.find((item) => item.id === projectId);
  if (!project) throw new ApiError(404, "NOT_FOUND", "Project not found.");
  const next = nextTodoNumber.get(projectId) ?? 1;
  nextTodoNumber.set(projectId, next + 1);
  return `${project.key}-${next}`;
}

function assertOpenSprint(projectId: string, sprintId: string | null | undefined) {
  if (sprintId == null) return;
  const sprint = mockSprints.find(
    (item) => item.id === sprintId && item.projectId === projectId,
  );
  if (!sprint) throw new ApiError(404, "NOT_FOUND", "Sprint not found.");
  if (sprint.status === "completed") {
    throw new ApiError(409, "CONFLICT", "You cannot add todos to a completed sprint.");
  }
}

function sortTodoList(items: Todo[]) {
  return items.sort(
    (a, b) =>
      (a.sprintId === b.sprintId
        ? (a.sprintId === null ? 0 : listRank[a.status] - listRank[b.status]) ||
          a.order - b.order ||
          a.createdAt.localeCompare(b.createdAt)
        : (a.sprintId ?? "").localeCompare(b.sprintId ?? "")),
  );
}

function createTodo(projectId: string, body: CreateTodoRequest): Todo {
  assertOpenSprint(projectId, body.sprintId);
  const sprintId = body.sprintId ?? null;
  const status = body.status ?? "todo";
  const list = mockTodos.filter(
    (todo) =>
      todo.projectId === projectId &&
      todo.sprintId === sprintId &&
      (sprintId === null || todo.status === status),
  );
  const todo: Todo = {
    id: createMockId("todo"),
    projectId,
    sprintId,
    key: nextKey(projectId),
    title: body.title.trim(),
    description: body.description ?? "",
    type: body.type ?? "task",
    status,
    priority: body.priority ?? "medium",
    storyPoints: body.storyPoints ?? null,
    labels: body.labels ?? [],
    dueDate: body.dueDate ?? null,
    order: list.length,
    createdAt: now(),
    updatedAt: now(),
    completedAt: status === "done" ? now() : null,
  };
  mockTodos.push(todo);
  return todo;
}

function moveTodo(todo: Todo, sprintId: string | null, status: Todo["status"], position: number) {
  const currentSprint = mockSprints.find((item) => item.id === todo.sprintId);
  if (currentSprint?.status === "completed") {
    throw new ApiError(
      409,
      "CONFLICT",
      `${todo.key} belongs to a completed sprint and cannot be moved.`,
    );
  }
  assertOpenSprint(todo.projectId, sprintId);
  const oldList = mockTodos
    .filter(
      (item) =>
        item.projectId === todo.projectId &&
        item.sprintId === todo.sprintId &&
        (todo.sprintId === null || item.status === todo.status),
    )
    .sort((a, b) => a.order - b.order);
  oldList.filter((item) => item.id !== todo.id).forEach((item, index) => (item.order = index));
  todo.sprintId = sprintId;
  todo.status = status;
  todo.completedAt = status === "done" ? todo.completedAt ?? now() : null;
  todo.updatedAt = now();
  const targetList = mockTodos
    .filter(
      (item) =>
        item.id !== todo.id &&
        item.projectId === todo.projectId &&
        item.sprintId === sprintId &&
        (sprintId === null || item.status === status),
    )
    .sort((a, b) => a.order - b.order);
  const index = Math.max(0, Math.min(position, targetList.length));
  targetList.splice(index, 0, todo);
  targetList.forEach((item, order) => (item.order = order));
  return todo;
}

export const todosMock = {
  async list(projectId: string, query: TodoListQuery = {}): Promise<{ todos: Todo[] }> {
    if (!mockProjects.some((project) => project.id === projectId)) {
      throw new ApiError(404, "NOT_FOUND", "Project not found.");
    }
    const search = query.search?.trim().toLowerCase();
    const todos = mockTodos.filter((todo) => {
      const matchesSprint =
        query.sprintId === undefined ||
        todo.sprintId === (query.sprintId === "backlog" ? null : query.sprintId);
      const searchable = [
        todo.key,
        todo.title,
        todo.description,
        ...todo.labels,
      ].join(" ").toLowerCase();
      return (
        todo.projectId === projectId &&
        matchesSprint &&
        (!query.status || todo.status === query.status) &&
        (!query.priority || todo.priority === query.priority) &&
        (!query.type || todo.type === query.type) &&
        (!search || searchable.includes(search))
      );
    });
    return { todos: sortTodoList(todos) };
  },

  async get(todoId: string): Promise<{ todo: Todo }> {
    return { todo: requireTodo(todoId) };
  },

  async create(projectId: string, body: CreateTodoRequest): Promise<{ todo: Todo }> {
    return { todo: createTodo(projectId, body) };
  },

  async createMany(
    projectId: string,
    body: BulkCreateTodosRequest,
  ): Promise<BulkCreateTodosResponse> {
    return { todos: body.todos.map((todo) => createTodo(projectId, todo)) };
  },

  async update(todoId: string, body: UpdateTodoRequest): Promise<{ todo: Todo }> {
    const todo = requireTodo(todoId);
    const sprintId = body.sprintId === undefined ? todo.sprintId : body.sprintId;
    const status = body.status ?? todo.status;
    if (sprintId !== todo.sprintId || status !== todo.status) {
      moveTodo(todo, sprintId, status, Number.MAX_SAFE_INTEGER);
    }
    Object.assign(todo, body, { updatedAt: now() });
    return { todo };
  },

  async move(todoId: string, body: MoveTodoRequest): Promise<{ todo: Todo }> {
    const todo = requireTodo(todoId);
    return {
      todo: moveTodo(
        todo,
        body.sprintId === undefined ? todo.sprintId : body.sprintId,
        body.status ?? todo.status,
        body.position,
      ),
    };
  },

  async remove(todoId: string): Promise<void> {
    const todo = requireTodo(todoId);
    const timer = setTimeout(() => {
      forgetDeletedMockTodo(todoId);
      undoTimers.delete(todoId);
    }, 15_000);
    undoTimers.set(todoId, timer);
    rememberDeletedMockTodo({ ...todo, labels: [...todo.labels] });
    mockTodos.splice(mockTodos.indexOf(todo), 1);
  },

  async restore(todoId: string): Promise<{ todo: Todo }> {
    const todo = getDeletedMockTodo(todoId);
    if (!todo) throw new ApiError(404, "NOT_FOUND", "Todo undo not found.");
    const timer = undoTimers.get(todoId);
    if (timer) clearTimeout(timer);
    undoTimers.delete(todoId);
    mockTodos.push(todo);
    forgetDeletedMockTodo(todoId);
    return { todo };
  },
};
