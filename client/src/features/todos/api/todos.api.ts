import { request } from "../../../shared/api/client";
import { isMockMode } from "../../../shared/api/mockMode";
import type {
  BulkCreateTodosRequest,
  BulkCreateTodosResponse,
  CreateTodoRequest,
  MoveTodoRequest,
  Todo,
  TodoListQuery,
  UpdateTodoRequest,
} from "../../../shared/types/api";
import { TODOS_ENDPOINTS } from "../api/todos.endpoints";
import { todosMock } from "../api/todos.mock";

function queryString(query: TodoListQuery) {
  const params = new URLSearchParams();
  Object.entries(query).forEach(([key, value]) => {
    if (value) params.set(key, String(value));
  });
  return params.size ? `?${params.toString()}` : "";
}

export const todosApi = {
  list: (projectId: string, query: TodoListQuery = {}) =>
    isMockMode
      ? todosMock.list(projectId, query)
      : request<{ todos: Todo[] }>(
          "GET",
          `${TODOS_ENDPOINTS.LIST(projectId)}${queryString(query)}`,
        ),

  get: (todoId: string) =>
    isMockMode
      ? todosMock.get(todoId)
      : request<{ todo: Todo }>("GET", TODOS_ENDPOINTS.DETAILS(todoId)),

  create: (projectId: string, body: CreateTodoRequest) =>
    isMockMode
      ? todosMock.create(projectId, body)
      : request<{ todo: Todo }>(
          "POST",
          TODOS_ENDPOINTS.CREATE(projectId),
          body,
        ),

  createMany: (projectId: string, body: BulkCreateTodosRequest) =>
    isMockMode
      ? todosMock.createMany(projectId, body)
      : request<BulkCreateTodosResponse>(
          "POST",
          TODOS_ENDPOINTS.BULK_CREATE(projectId),
          body,
        ),

  update: (todoId: string, body: UpdateTodoRequest) =>
    isMockMode
      ? todosMock.update(todoId, body)
      : request<{ todo: Todo }>("PATCH", TODOS_ENDPOINTS.UPDATE(todoId), body),

  move: (todoId: string, body: MoveTodoRequest) =>
    isMockMode
      ? todosMock.move(todoId, body)
      : request<{ todo: Todo }>("POST", TODOS_ENDPOINTS.MOVE(todoId), body),

  remove: (todoId: string) =>
    isMockMode
      ? todosMock.remove(todoId)
      : request<void>("DELETE", TODOS_ENDPOINTS.DELETE(todoId)),

  restore: (todoId: string) =>
    isMockMode
      ? todosMock.restore(todoId)
      : request<{ todo: Todo }>("POST", TODOS_ENDPOINTS.RESTORE(todoId)),
};
