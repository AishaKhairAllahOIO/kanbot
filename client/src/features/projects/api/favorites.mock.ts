import { mockProjects } from "@/shared/api/mockDatabase";
import type { Project } from "@/shared/types/api";

const favorites = new Set<string>(["seed-project-kan", "seed-project-rec"]);
const listeners = new Set<() => void>();
const listFavorites = (): Project[] =>
  mockProjects.filter((project) => favorites.has(project.id));
const snapshot = () => JSON.stringify([...favorites]);
const notify = () => listeners.forEach((listener) => listener());

export const favoritesMock = {
  subscribe(listener: () => void) {
    listeners.add(listener);
    return () => listeners.delete(listener);
  },

  getSnapshot: snapshot,

  list(): Project[] {
    return listFavorites();
  },

  add(projectId: string): Project[] {
    if (mockProjects.some((project) => project.id === projectId)) {
      favorites.add(projectId);
      notify();
    }
    return listFavorites();
  },

  remove(projectId: string): Project[] {
    favorites.delete(projectId);
    notify();
    return listFavorites();
  },

  toggle(projectId: string): Project[] {
    if (favorites.has(projectId)) {
      favorites.delete(projectId);
    } else if (mockProjects.some((project) => project.id === projectId)) {
      favorites.add(projectId);
    }
    notify();
    return listFavorites();
  },
};
