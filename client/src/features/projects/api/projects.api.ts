import { request } from "../../../shared/api/client";
import { isMockMode } from "../../../shared/api/mockMode";
import type {
  CreateProjectRequest,
  ProjectWithStats,
  UpdateProjectRequest,
} from "../../../shared/types/api";
import { PROJECTS_ENDPOINTS } from "../api/projects.endpoints";
import { projectsMock } from "../api/projects.mock";

export const projectsApi = {
  list: () =>
    isMockMode
      ? projectsMock.list()
      : request<{ projects: ProjectWithStats[] }>("GET", PROJECTS_ENDPOINTS.LIST),
  get: (projectId: string) =>
    isMockMode
      ? projectsMock.get(projectId)
      : request<{ project: ProjectWithStats }>(
          "GET",
          PROJECTS_ENDPOINTS.DETAILS(projectId),
        ),
  create: (body: CreateProjectRequest) =>
    isMockMode
      ? projectsMock.create(body)
      : request<{ project: ProjectWithStats }>(
          "POST",
          PROJECTS_ENDPOINTS.CREATE,
          body,
        ),
  update: (projectId: string, body: UpdateProjectRequest) =>
    isMockMode
      ? projectsMock.update(projectId, body)
      : request<{ project: ProjectWithStats }>(
          "PATCH",
          PROJECTS_ENDPOINTS.UPDATE(projectId),
          body,
        ),
  remove: (projectId: string) =>
    isMockMode
      ? projectsMock.remove(projectId)
      : request<void>("DELETE", PROJECTS_ENDPOINTS.DELETE(projectId)),
};
