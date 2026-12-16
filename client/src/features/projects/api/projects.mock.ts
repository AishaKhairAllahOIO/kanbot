import { ApiError } from "@/shared/api/errors";
import {
  createMockId,
  getProject,
  mockProjects,
  mockSprints,
  mockTodos,
} from "@/shared/api/mockDatabase";
import type {
  CreateProjectRequest,
  ProjectWithStats,
  UpdateProjectRequest,
} from "@/shared/types/api";

function projectKey(name: string) {
  const words = name.toUpperCase().replace(/[^A-Z ]/g, " ").split(/\s+/).filter(Boolean);
  const key =
    words.length > 1
      ? words.map((word) => word[0]).join("").slice(0, 4)
      : (words[0] ?? "").slice(0, 3);
  return key.length >= 2 ? key : "PRJ";
}

function uniqueKey(key: string, exceptId?: string) {
  if (mockProjects.some((project) => project.key === key && project.id !== exceptId)) {
    throw new ApiError(409, "CONFLICT", `You already have a project with the key "${key}".`, [
      { path: "key", message: "This key is already used by another project" },
    ]);
  }
}

export const projectsMock = {
  async list(): Promise<{ projects: ProjectWithStats[] }> {
    return {
      projects: [...mockProjects]
        .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
        .map((project) => getProject(project.id)!),
    };
  },

  async get(projectId: string): Promise<{ project: ProjectWithStats }> {
    const project = getProject(projectId);
    if (!project) throw new ApiError(404, "NOT_FOUND", "Project not found.");
    return { project };
  },

  async create(body: CreateProjectRequest): Promise<{ project: ProjectWithStats }> {
    const base = (body.key ?? projectKey(body.name)).trim().toUpperCase();
    let key = base;
    if (body.key) {
      uniqueKey(key);
    } else {
      for (let suffix = 0; mockProjects.some((project) => project.key === key); suffix += 1) {
        key = `${base}${String.fromCharCode(65 + suffix)}`.slice(0, 6);
      }
    }
    const now = new Date().toISOString();
    const project = {
      id: createMockId("project"),
      name: body.name.trim(),
      key,
      description: body.description?.trim() ?? "",
      createdAt: now,
      updatedAt: now,
    };
    mockProjects.push(project);
    return { project: getProject(project.id)! };
  },

  async update(
    projectId: string,
    body: UpdateProjectRequest,
  ): Promise<{ project: ProjectWithStats }> {
    const project = mockProjects.find((item) => item.id === projectId);
    if (!project) throw new ApiError(404, "NOT_FOUND", "Project not found.");
    if (body.key) uniqueKey(body.key.toUpperCase(), projectId);
    Object.assign(project, {
      ...(body.name === undefined ? {} : { name: body.name.trim() }),
      ...(body.key === undefined ? {} : { key: body.key.trim().toUpperCase() }),
      ...(body.description === undefined
        ? {}
        : { description: body.description.trim() }),
      updatedAt: new Date().toISOString(),
    });
    return { project: getProject(projectId)! };
  },

  async remove(projectId: string): Promise<void> {
    const index = mockProjects.findIndex((project) => project.id === projectId);
    if (index < 0) throw new ApiError(404, "NOT_FOUND", "Project not found.");
    mockProjects.splice(index, 1);
    for (let todoIndex = mockTodos.length - 1; todoIndex >= 0; todoIndex -= 1) {
      if (mockTodos[todoIndex]?.projectId === projectId) mockTodos.splice(todoIndex, 1);
    }
    for (let sprintIndex = mockSprints.length - 1; sprintIndex >= 0; sprintIndex -= 1) {
      if (mockSprints[sprintIndex]?.projectId === projectId) {
        mockSprints.splice(sprintIndex, 1);
      }
    }
  },
};
