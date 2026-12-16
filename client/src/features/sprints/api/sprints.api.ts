import { request } from "../../../shared/api/client";
import { isMockMode } from "../../../shared/api/mockMode";
import { SPRINTS_ENDPOINTS } from "../api/sprints.endpoints";
import type {
  CompleteSprintRequest,
  CreateSprintRequest,
  Sprint,
  SprintBoardResponse,
  StartSprintRequest,
  UpdateSprintRequest,
} from "../../../shared/types/api";
import { sprintsMock } from "../api/sprints.mock";

export const sprintsApi = {
  list: (projectId: string) =>
    isMockMode
      ? sprintsMock.list(projectId)
      : request<{ sprints: Sprint[] }>("GET", SPRINTS_ENDPOINTS.LIST(projectId)),
  get: (sprintId: string) =>
    isMockMode
      ? sprintsMock.get(sprintId)
      : request<{ sprint: Sprint }>("GET", SPRINTS_ENDPOINTS.DETAILS(sprintId)),
  board: (sprintId: string) =>
    isMockMode
      ? sprintsMock.board(sprintId)
      : request<SprintBoardResponse>("GET", SPRINTS_ENDPOINTS.BOARD(sprintId)),
  create: (projectId: string, body: CreateSprintRequest) =>
    isMockMode
      ? sprintsMock.create(projectId, body)
      : request<{ sprint: Sprint }>(
          "POST",
          SPRINTS_ENDPOINTS.CREATE(projectId),
          body,
        ),
  update: (sprintId: string, body: UpdateSprintRequest) =>
    isMockMode
      ? sprintsMock.update(sprintId, body)
      : request<{ sprint: Sprint }>(
          "PATCH",
          SPRINTS_ENDPOINTS.UPDATE(sprintId),
          body,
        ),
  remove: (sprintId: string) =>
    isMockMode
      ? sprintsMock.remove(sprintId)
      : request<void>("DELETE", SPRINTS_ENDPOINTS.DELETE(sprintId)),
  start: (sprintId: string, body: StartSprintRequest) =>
    isMockMode
      ? sprintsMock.start(sprintId, body)
      : request<{ sprint: Sprint }>(
          "POST",
          SPRINTS_ENDPOINTS.START(sprintId),
          body,
        ),
  complete: (sprintId: string, body: CompleteSprintRequest) =>
    isMockMode
      ? sprintsMock.complete(sprintId, body)
      : request<{ sprint: Sprint }>(
          "POST",
          SPRINTS_ENDPOINTS.COMPLETE(sprintId),
          body,
        ),
};
