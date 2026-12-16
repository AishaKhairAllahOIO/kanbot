import {
  TODO_PRIORITIES,
  TODO_TYPES,
  type TodoPriority,
  type TodoType,
} from "@/shared/types/api";
import type { Todo } from "@/shared/types/api";

export interface BacklogFilters {
  search: string;
  priority: TodoPriority | "";
  type: TodoType | "";
  label: string;
}

export function matchesBacklogFilters(
  todo: Todo,
  filters: BacklogFilters,
): boolean {
  const search = filters.search.trim().toLowerCase();
  const selectedLabel = slugifyFilter(filters.label);
  return (
    (!search ||
      [todo.key, todo.title, todo.description, ...todo.labels]
        .some((value) => value.toLowerCase().includes(search))) &&
    (!filters.priority || todo.priority === filters.priority) &&
    (!filters.type || todo.type === filters.type) &&
    (!selectedLabel ||
      todo.labels.some(
        (todoLabel) => slugifyFilter(todoLabel) === selectedLabel,
      ))
  );
}

export function slugifyFilter(value: string): string {
  return value
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, "-")
    .replace(/^-|-$/g, "");
}

function restoreFilterValue(value: string): string {
  let decoded: string;
  try {
    decoded = decodeURIComponent(value);
  } catch {
    return value.replace(/-/g, " ");
  }
  return decoded.replace(/-/g, " ");
}

export function parseBacklogFilterPath(
  pathname: string,
  projectId: string,
): BacklogFilters {
  const prefix = `/projects/${projectId}/backlog`;
  const suffix = pathname.startsWith(prefix)
    ? pathname.slice(prefix.length)
    : "";
  const filters: BacklogFilters = {
    search: "",
    priority: "",
    type: "",
    label: "",
  };

  for (const segment of suffix.split("/").filter(Boolean)) {
    if (segment.startsWith("search-")) {
      filters.search = restoreFilterValue(segment.slice("search-".length));
    } else if (segment.startsWith("priority-")) {
      const value = segment.slice("priority-".length);
      if (TODO_PRIORITIES.includes(value as TodoPriority)) {
        filters.priority = value as TodoPriority;
      }
    } else if (segment.startsWith("type-")) {
      const value = segment.slice("type-".length);
      if (TODO_TYPES.includes(value as TodoType)) {
        filters.type = value as TodoType;
      }
    } else if (segment.startsWith("label-")) {
      filters.label = restoreFilterValue(segment.slice("label-".length));
    }
  }

  return filters;
}

export function buildBacklogFilterPath(
  projectId: string,
  filters: BacklogFilters,
): string {
  const segments = [
    filters.search.trim() && `search-${slugifyFilter(filters.search.trim())}`,
    filters.type && `type-${filters.type}`,
    filters.priority && `priority-${filters.priority}`,
    filters.label.trim() && `label-${slugifyFilter(filters.label.trim())}`,
  ].filter((segment): segment is string => Boolean(segment));

  return `/projects/${projectId}/backlog${segments.length ? `/${segments.join("/")}` : ""}`;
}
