import { ApiError } from "@/shared/api/errors";
import {
  createMockId,
  getSprint,
  mockProjects,
  mockSprints,
  mockTodos,
  seedSprintsForProject,
  statsForSprint,
} from "@/shared/api/mockDatabase";
import type {
  CompleteSprintRequest,
  CreateSprintRequest,
  Sprint,
  SprintBoardResponse,
  StartSprintRequest,
  UpdateSprintRequest,
} from "@/shared/types/api";

const today = () => new Date().toISOString().slice(0, 10);
const addDays = (date: string, days: number) => {
  const result = new Date(`${date}T00:00:00.000Z`);
  result.setUTCDate(result.getUTCDate() + days);
  return result.toISOString().slice(0, 10);
};
const now = () => new Date().toISOString();
const statuses = ["todo", "in_progress", "in_review", "done"] as const;

function requireSprint(sprintId: string): Sprint {
  const sprint = getSprint(sprintId);
  if (!sprint) throw new ApiError(404, "NOT_FOUND", "Sprint not found.");
  return sprint;
}

function assertDates(startDate: string | null | undefined, endDate: string | null | undefined) {
  if (startDate && endDate && endDate < startDate) {
    throw new ApiError(400, "VALIDATION_ERROR", "End date must be on or after the start date", [
      { path: "endDate", message: "End date must be on or after the start date" },
    ]);
  }
}

function moveTodoToBacklog(todoId: string) {
  const todo = mockTodos.find((item) => item.id === todoId);
  if (!todo) return;
  todo.sprintId = null;
  todo.updatedAt = now();
  todo.order = mockTodos.filter(
    (item) => item.projectId === todo.projectId && item.sprintId === null,
  ).length - 1;
}

export const sprintsMock = {
  async list(projectId: string): Promise<{ sprints: Sprint[] }> {
    if (!mockProjects.some((project) => project.id === projectId)) {
      throw new ApiError(404, "NOT_FOUND", "Project not found.");
    }
    return { sprints: seedSprintsForProject(projectId) };
  },

  async get(sprintId: string): Promise<{ sprint: Sprint }> {
    return { sprint: requireSprint(sprintId) };
  },

  async board(sprintId: string): Promise<SprintBoardResponse> {
    const sprint = requireSprint(sprintId);
    const columns: SprintBoardResponse["columns"] = {
      todo: [],
      in_progress: [],
      in_review: [],
      done: [],
    };
    for (const todo of mockTodos) {
      if (todo.sprintId === sprintId) columns[todo.status].push(todo);
    }
    for (const status of statuses) {
      columns[status].sort((a, b) => a.order - b.order);
    }
    return { sprint, columns };
  },

  async create(
    projectId: string,
    body: CreateSprintRequest,
  ): Promise<{ sprint: Sprint }> {
    const project = mockProjects.find((item) => item.id === projectId);
    if (!project) throw new ApiError(404, "NOT_FOUND", "Project not found.");
    const selectedTodos = (body.todoIds ?? []).map((todoId) => {
      const todo = mockTodos.find((item) => item.id === todoId && item.projectId === projectId);
      if (!todo || todo.sprintId !== null) {
        throw new ApiError(400, "VALIDATION_ERROR", "Todo not found or not in the backlog.", [
          { path: "todoIds", message: "Choose todos currently in the backlog." },
        ]);
      }
      return todo;
    });
    const startDate = body.startDate ?? null;
    const endDate = body.endDate ?? null;
    assertDates(startDate, endDate);
    const sprints = seedSprintsForProject(projectId);
    const number = sprints.length + 1;
    const timestamp = now();
    const sprint: Sprint = {
      id: createMockId("sprint"),
      projectId,
      name: body.name ?? `Sprint ${number}`,
      goal: body.goal ?? "",
      startDate,
      endDate,
      status: "planned",
      startedAt: null,
      completedAt: null,
      completedStats: null,
      summary: null,
      stats: {
        totalTodos: 0,
        doneTodos: 0,
        totalPoints: 0,
        donePoints: 0,
        byStatus: { todo: 0, in_progress: 0, in_review: 0, done: 0 },
      },
      createdAt: timestamp,
      updatedAt: timestamp,
    };
    mockSprints.push(sprint);
    for (const todo of selectedTodos) {
      todo.sprintId = sprint.id;
      todo.order = mockTodos.filter(
        (item) => item.projectId === projectId && item.sprintId === sprint.id,
      ).length;
      todo.updatedAt = timestamp;
    }
    return { sprint: getSprint(sprint.id)! };
  },

  async update(
    sprintId: string,
    body: UpdateSprintRequest,
  ): Promise<{ sprint: Sprint }> {
    const sprint = mockSprints.find((item) => item.id === sprintId);
    if (!sprint) throw new ApiError(404, "NOT_FOUND", "Sprint not found.");
    const startDate = body.startDate === undefined ? sprint.startDate : body.startDate;
    const endDate = body.endDate === undefined ? sprint.endDate : body.endDate;
    assertDates(startDate, endDate);
    Object.assign(sprint, body, { updatedAt: now() });
    return { sprint: getSprint(sprintId)! };
  },

  async remove(sprintId: string): Promise<void> {
    const sprint = mockSprints.find((item) => item.id === sprintId);
    if (!sprint) throw new ApiError(404, "NOT_FOUND", "Sprint not found.");
    if (sprint.status !== "planned") {
      throw new ApiError(409, "CONFLICT", "Only planned sprints can be deleted.");
    }
    mockTodos
      .filter((todo) => todo.sprintId === sprintId)
      .forEach((todo) => moveTodoToBacklog(todo.id));
    mockSprints.splice(mockSprints.indexOf(sprint), 1);
  },

  async start(
    sprintId: string,
    body: StartSprintRequest,
  ): Promise<{ sprint: Sprint }> {
    const sprint = mockSprints.find((item) => item.id === sprintId);
    if (!sprint) throw new ApiError(404, "NOT_FOUND", "Sprint not found.");
    if (sprint.status !== "planned") {
      throw new ApiError(409, "CONFLICT", "Only planned sprints can be started.");
    }
    const active = mockSprints.find(
      (item) => item.projectId === sprint.projectId && item.status === "active",
    );
    if (active) {
      throw new ApiError(
        409,
        "CONFLICT",
        `"${active.name}" is still active. Complete it before starting another sprint.`,
      );
    }
    const startDate = body.startDate ?? sprint.startDate ?? today();
    const endDate =
      body.endDate ??
      (sprint.endDate && sprint.endDate >= startDate
        ? sprint.endDate
        : addDays(startDate, 14));
    assertDates(startDate, endDate);
    Object.assign(sprint, {
      status: "active",
      startDate,
      endDate,
      startedAt: now(),
      updatedAt: now(),
    });
    return { sprint: getSprint(sprintId)! };
  },

  async complete(
    sprintId: string,
    body: CompleteSprintRequest,
  ): Promise<{ sprint: Sprint }> {
    const sprint = mockSprints.find((item) => item.id === sprintId);
    if (!sprint) throw new ApiError(404, "NOT_FOUND", "Sprint not found.");
    if (sprint.status !== "active") {
      throw new ApiError(409, "CONFLICT", "Only the active sprint can be completed.");
    }
    let targetSprintId: string | null = null;
    if (body.moveUnfinishedTo !== "backlog") {
      const target = mockSprints.find(
        (item) =>
          item.id === body.moveUnfinishedTo &&
          item.projectId === sprint.projectId &&
          item.status === "planned",
      );
      if (!target) {
        throw new ApiError(400, "VALIDATION_ERROR", "Choose the backlog or a planned sprint.", [
          { path: "moveUnfinishedTo", message: "Choose the backlog or a planned sprint" },
        ]);
      }
      targetSprintId = target.id;
    }
    const todos = mockTodos.filter((todo) => todo.sprintId === sprintId);
    const completedStats = {
      ...statsForSprint(sprintId),
      carriedOver: todos.filter((todo) => todo.status !== "done").length,
    };
    for (const todo of todos.filter((item) => item.status !== "done")) {
      if (targetSprintId === null) {
        moveTodoToBacklog(todo.id);
      } else {
        todo.sprintId = targetSprintId;
        todo.order = mockTodos.filter(
          (item) => item.projectId === sprint.projectId && item.sprintId === targetSprintId,
        ).length - 1;
      }
    }
    Object.assign(sprint, {
      status: "completed",
      completedAt: now(),
      completedStats,
      updatedAt: now(),
    });
    return { sprint: getSprint(sprintId)! };
  },
};
