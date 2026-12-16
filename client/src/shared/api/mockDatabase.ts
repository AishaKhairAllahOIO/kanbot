import type {
  Project,
  ProjectWithStats,
  Sprint,
  SprintStats,
  Todo,
  TodoStatus,
  User,
} from "../types/api";

const today = new Date().toISOString().slice(0, 10);
const addDays = (date: string, days: number) => {
  const result = new Date(`${date}T00:00:00.000Z`);
  result.setUTCDate(result.getUTCDate() + days);
  return result.toISOString().slice(0, 10);
};
const atNine = (date: string) => `${date}T09:00:00.000Z`;
const ago = (days: number) => atNine(addDays(today, -days));

export const mockUser: User = {
  id: "seed-user",
  name: "Aisha Khair Allah",
  email: "aishakhairallah3@gmail.com",
  createdAt: ago(30),
};

export const seedProjectIds = {
  KAN: "seed-project-kan",
  PORT: "seed-project-port",
  PP: "seed-project-pp",
  STU: "seed-project-stu",
  REC: "seed-project-rec",
} as const;

const seedProjects: Project[] = [
  {
    id: seedProjectIds.KAN,
    name: "Kanbot Web App",
    key: "KAN",
    description:
      "Building the Kanbot frontend: auth, backlog, sprint board and the AI assistant.",
    createdAt: ago(30),
    updatedAt: atNine(today),
  },
  {
    id: seedProjectIds.PORT,
    name: "Personal Portfolio",
    key: "PORT",
    description: "My personal portfolio website: about me, projects and contact.",
    createdAt: ago(10),
    updatedAt: ago(2),
  },
  {
    id: seedProjectIds.PP,
    name: "Project Planner",
    key: "PP",
    description: "Planning my graduation project: scope, milestones and team.",
    createdAt: ago(1),
    updatedAt: atNine(today),
  },
  {
    id: seedProjectIds.STU,
    name: "Study Planner",
    key: "STU",
    description: "Weekly study schedule with exam countdowns.",
    createdAt: ago(5),
    updatedAt: atNine(today),
  },
  {
    id: seedProjectIds.REC,
    name: "Recipe Book App",
    key: "REC",
    description: "Mobile-first app to save, search and scale recipes.",
    createdAt: ago(8),
    updatedAt: atNine(today),
  },
];

export const mockProjects: Project[] = [...seedProjects];

const emptyStats = (): SprintStats => ({
  totalTodos: 0,
  doneTodos: 0,
  totalPoints: 0,
  donePoints: 0,
  byStatus: { todo: 0, in_progress: 0, in_review: 0, done: 0 },
});

export const mockTodos: Todo[] = [];
export const mockSprints: Sprint[] = [];
const deletedTodos = new Map<string, Todo>();

function statsFor(todos: Todo[]): SprintStats {
  const stats = emptyStats();
  for (const todo of todos) {
    stats.totalTodos += 1;
    stats.totalPoints += todo.storyPoints ?? 0;
    stats.byStatus[todo.status] += 1;
    if (todo.status === "done") {
      stats.doneTodos += 1;
      stats.donePoints += todo.storyPoints ?? 0;
    }
  }
  return stats;
}

export function getSprint(sprintId: string): Sprint | undefined {
  const sprint = mockSprints.find((item) => item.id === sprintId);
  if (!sprint) return undefined;
  return {
    ...sprint,
    stats: statsFor(mockTodos.filter((todo) => todo.sprintId === sprintId)),
  };
}

export function getProject(projectId: string): ProjectWithStats | undefined {
  const project = mockProjects.find((item) => item.id === projectId);
  if (!project) return undefined;
  const todos = mockTodos.filter((todo) => todo.projectId === projectId);
  const active = mockSprints.find(
    (sprint) => sprint.projectId === projectId && sprint.status === "active",
  );
  return {
    ...project,
    stats: {
      backlogCount: todos.filter((todo) => todo.sprintId === null).length,
      totalTodos: todos.length,
      activeSprint: active ? { id: active.id, name: active.name } : null,
    },
  };
}

export function getTodo(todoId: string): Todo | undefined {
  return mockTodos.find((todo) => todo.id === todoId);
}

export function statsForSprint(sprintId: string): SprintStats {
  return statsFor(mockTodos.filter((todo) => todo.sprintId === sprintId));
}

export function createMockId(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export function makeMockTodo(
  projectId: string,
  sprintId: string | null,
  key: string,
  title: string,
  type: Todo["type"],
  priority: Todo["priority"],
  storyPoints: Todo["storyPoints"],
  status: TodoStatus,
  description: string,
  labels: string[] = [],
  order = 0,
): Todo {
  const createdAt = new Date().toISOString();
  return {
    id: createMockId(key.toLowerCase()),
    projectId,
    sprintId,
    key,
    title,
    description,
    type,
    status,
    priority,
    storyPoints,
    labels,
    dueDate: null,
    order,
    createdAt,
    updatedAt: createdAt,
    completedAt: status === "done" ? createdAt : null,
  };
}

function addSeedTodos(
  projectId: string,
  sprintId: string | null,
  createdDaysAgo: number,
  doneDaysAgo: number,
  entries: Array<
    [
      string,
      Todo["type"],
      Todo["priority"],
      Todo["storyPoints"],
      TodoStatus,
      string,
      string?,
    ]
  >,
) {
  const orders = new Map<string, number>();
  entries.forEach(
    ([title, type, priority, storyPoints, status, description, label], index) => {
      const keyPrefix =
        mockProjects.find((project) => project.id === projectId)?.key ?? "PRJ";
      const key = `${keyPrefix}-${mockTodos.filter((todo) => todo.projectId === projectId).length + 1}`;
      const listKey = sprintId === null ? "backlog" : status;
      const order = orders.get(listKey) ?? 0;
      orders.set(listKey, order + 1);
      const createdAt = ago(Math.max(0, createdDaysAgo - (index % 3)));
      const completedAt = status === "done" ? ago(doneDaysAgo) : null;
      mockTodos.push({
        id: `seed-todo-${key.toLowerCase()}`,
        projectId,
        sprintId,
        key,
        title,
        description,
        type,
        status,
        priority,
        storyPoints,
        labels: label ? [label] : [],
        dueDate:
          title === "Complete sprint dialog"
            ? addDays(today, 1)
            : title === "Due date picker in the details modal"
              ? addDays(today, 6)
              : title === "Exam countdown card"
                ? addDays(today, 2)
                : null,
        order,
        createdAt,
        updatedAt: completedAt ?? createdAt,
        completedAt,
      });
    },
  );
}

function addSeedSprint(
  id: string,
  projectId: string,
  name: string,
  goal: string,
  status: Sprint["status"],
  startOffset: number | null,
  endOffset: number | null,
  completedOffset: number | null = null,
  summary: Sprint["summary"] = null,
) {
  const startDate = startOffset === null ? null : addDays(today, startOffset);
  const endDate = endOffset === null ? null : addDays(today, endOffset);
  const startedAt = startDate ? atNine(startDate) : null;
  const completedAt =
    completedOffset === null ? null : atNine(addDays(today, completedOffset));
  mockSprints.push({
    id,
    projectId,
    name,
    goal,
    startDate,
    endDate,
    status,
    startedAt,
    completedAt,
    completedStats: null,
    summary,
    stats: emptyStats(),
    createdAt: ago(30),
    updatedAt: atNine(today),
  });
}

const kan = seedProjectIds.KAN;
const kanSprint1 = "seed-sprint-kan-1";
const kanSprint2 = "seed-sprint-kan-2";
const kanSprint3 = "seed-sprint-kan-3";
const kanSprint4 = "seed-sprint-kan-4";
addSeedSprint(
  kanSprint1,
  kan,
  "Sprint 1",
  "Set up the project and authentication",
  "completed",
  -21,
  -8,
  -8,
  {
    content:
      "## Sprint 1 summary\n\n**Goal:** Set up the project and authentication\n\n**Progress:** 4/5 todos, 13/16 points (81%).\n\n### Highlights\n\n- **KAN-1** Set up Vite + React + TypeScript\n- **KAN-2** Build the login page\n- **KAN-3** Build the register page\n- **KAN-4** Add the auth guard\n\n### Not finished\n\n1 todo(s) were not finished and were carried over.\n\n### Suggestions\n\n- Keep todos small (≤ 5 points) so progress is visible every day.",
    source: "mock",
    generatedAt: atNine(addDays(today, -8)),
  },
);
addSeedSprint(
  kanSprint2,
  kan,
  "Sprint 2",
  "A working backlog and sprint board",
  "active",
  -6,
  8,
);
addSeedSprint(kanSprint3, kan, "Sprint 3", "Ship the AI assistant", "planned", null, null);
addSeedSprint(kanSprint4, kan, "Sprint 4", "Polish, test and deploy", "planned", null, null);

addSeedTodos(kan, kanSprint1, 22, 10, [
  ["Set up Vite + React + TypeScript", "task", "high", 2, "done", "Create the client with Vite, enable strict TypeScript, and add ESLint, Prettier and the folder structure (pages, components, api, store).", "setup"],
  ["Build the login page", "story", "high", 3, "done", "Email and password form with validation. Show an error message for wrong credentials and a loading state on the button while the request is running.", "auth"],
  ["Build the register page", "story", "high", 3, "done", "Name, email and password form. Validate that the email is valid and the password has at least 8 characters, then log the new user in automatically.", "auth"],
  ["Add the auth guard", "task", "urgent", 5, "done", "Protect all project pages: redirect to /login when there is no valid token, and redirect logged-in users away from /login and /register.", "auth"],
]);
addSeedTodos(kan, kanSprint2, 8, 3, [
  ["Persist the session across reloads", "task", "high", 3, "done", "Keep the token in localStorage and restore the user on app start by calling /auth/me, so refreshing the page does not log the user out.", "auth"],
  ["Projects list page", "story", "high", 3, "done", "List the user's projects as cards with name, key and description, plus a dialog to create a new project."],
  ["Backlog list with create todo", "story", "high", 5, "in_review", "Show backlog todos with type, priority and points. Include a quick-add input and a form to set type, priority, points and labels.", "backlog"],
  ["Todo details modal", "story", "medium", 5, "in_progress", "Open a modal from any card to edit the title, description, status, priority, points and labels, with autosave and a delete button."],
  ["Drag and drop between columns", "story", "high", 8, "in_progress", "Move cards between To Do, In Progress, In Review and Done on the sprint board, and reorder them inside a column. Update the server on drop and roll back on error.", "board"],
  ["Sprint progress bar", "task", "low", 2, "todo", "Show completed points out of total points for the active sprint at the top of the board, with the days left.", "board"],
  ["Board shows wrong count after delete", "bug", "urgent", 1, "todo", "After deleting a card the column counter keeps the old number until the page is refreshed. The counter should be derived from the todos list.", "board"],
  ["Toast notifications for API errors", "story", "medium", 3, "todo", "Show a dismissible toast whenever a request fails, with a retry button for network errors.", "ux"],
  ["Due date picker in the details modal", "story", "medium", 3, "todo", "Let the user set or clear a due date, and highlight overdue todos in red on cards.", "board"],
]);
addSeedTodos(kan, kanSprint3, 10, 0, [
  ["AI assistant chat panel", "story", "high", 5, "todo", "Side panel with a message list and input. Show a typing indicator, handle errors, and keep the panel open while navigating between pages.", "ai"],
  ["Generate todos with AI", "story", "high", 5, "todo", "The user describes a feature and the assistant proposes a list of todos with type and points. The user can edit them before adding to the backlog.", "ai"],
  ["AI suggests story points", "story", "medium", 5, "todo", "Estimate story points for a todo from its title and description, and show a short reason next to the suggestion.", "ai"],
  ["Chat history persists per project", "task", "medium", 3, "todo", "Keep the assistant conversation of each project when switching pages or reloading, with a button to clear it.", "ai"],
]);
addSeedTodos(kan, kanSprint4, 5, 0, [
  ["Write unit tests for the auth store", "task", "high", 3, "todo", "Cover login, logout and session restore with Vitest, including the failure cases.", "testing"],
  ["Responsive board layout on mobile", "story", "high", 5, "todo", "Under 768px the columns become a horizontally scrollable list and the details modal becomes full screen.", "board"],
  ["Accessibility pass: focus and aria labels", "task", "medium", 3, "todo", "Check keyboard navigation, visible focus states and screen reader labels on all dialogs and buttons.", "a11y"],
  ["Deploy the client to Vercel", "task", "high", 2, "todo", "Read the API base URL from an environment variable, add the production build, and document the deployment steps.", "devops"],
]);
addSeedTodos(kan, null, 12, 0, [
  ["Plan sprint with AI", "story", "high", 5, "todo", "Given the backlog and the sprint capacity, the assistant suggests which todos to include and why.", "ai"],
  ["Sprint summary with AI", "story", "medium", 3, "todo", "When a sprint is completed, generate a short summary with highlights, unfinished work and suggestions.", "ai"],
  ["Complete sprint dialog", "story", "high", 3, "todo", "Dialog that shows done and unfinished todos and lets the user move unfinished ones to the backlog or the next sprint."],
  ["Sprints history page", "story", "medium", 3, "todo", "List completed sprints with their goal, dates, stats and AI summary."],
  ["Search and filter the backlog", "task", "medium", 3, "todo", "Search by title and filter by type, priority and label. Keep the filters in the URL.", "backlog"],
  ["Empty states for every page", "task", "low", 2, "todo", "Friendly messages with an action button when there are no projects, no todos or no active sprint."],
  ["Login button stays disabled after an error", "bug", "high", 1, "todo", "After a failed login the button stays disabled, so the user must refresh the page to try again.", "auth"],
  ["Dark mode", "story", "low", 5, "todo", "Light and dark themes with a toggle in the header. Remember the choice and follow the system theme by default."],
  ["Keyboard shortcuts", "task", "low", null, "todo", "Shortcuts for creating a todo (C), searching (/) and closing dialogs (Esc). Points to be estimated."],
  ["Burndown chart for the active sprint", "story", "low", 8, "todo", "Line chart of remaining points per day against the ideal line.", "board"],
  ["Drag ghost card flickers in Safari", "bug", "medium", 2, "todo", "The drag preview disappears for a frame when entering a new column in Safari.", "board"],
  ["Manage labels (create, rename, color)", "story", "low", 5, "todo", "A small settings page to edit the label list used by todos.", "backlog"],
  ["Write the README with setup steps", "task", "low", 1, "todo", "Explain how to run the server and the client, the seed command and the demo account.", "docs"],
]);

const studySprint = "seed-sprint-study-1";
addSeedSprint(studySprint, seedProjectIds.STU, "Sprint 1", "Basic weekly calendar", "active", -4, 3);
addSeedTodos(seedProjectIds.STU, studySprint, 4, 1, [
  ["Weekly calendar grid", "story", "high", 5, "done", "Seven-day grid with hourly slots and a highlight for the current day.", "calendar"],
  ["Add a study session dialog", "story", "high", 3, "in_progress", "Pick subject, day, start time and duration, and prevent overlapping sessions.", "calendar"],
  ["Exam countdown card", "task", "medium", 2, "todo", "Show the number of days left until the next exam on the dashboard."],
]);
addSeedTodos(seedProjectIds.STU, null, 3, 0, [
  ["Pomodoro timer", "story", "low", 5, "todo", "25/5 timer linked to a study session, with a sound when the time is up.", "timer"],
  ["Session colors do not match the subject", "bug", "medium", 1, "todo", "New sessions always use the default blue instead of the color of the chosen subject.", "calendar"],
]);

const recipeSprint1 = "seed-sprint-recipe-1";
const recipeSprint2 = "seed-sprint-recipe-2";
addSeedSprint(recipeSprint1, seedProjectIds.REC, "Sprint 1", "Save and view recipes", "completed", -7, -1, -1);
addSeedSprint(recipeSprint2, seedProjectIds.REC, "Sprint 2", "Servings scaler and search", "active", 0, 7);
addSeedTodos(seedProjectIds.REC, recipeSprint1, 7, 2, [
  ["Recipe list page", "story", "high", 3, "done", "Cards with photo, title and cooking time, in a responsive grid.", "recipes"],
  ["Add recipe form", "story", "high", 3, "done", "Title, ingredients list and steps with validation and the option to add or remove rows.", "recipes"],
]);
addSeedTodos(seedProjectIds.REC, recipeSprint2, 2, 0, [
  ["Image upload for recipes", "story", "medium", 3, "in_progress", "Upload from camera or gallery, resized to 1200px, with a preview before saving.", "recipes"],
  ["Servings scaler", "story", "high", 5, "todo", "Multiply all ingredient amounts when the number of servings changes.", "scaler"],
  ["Search by ingredient", "task", "medium", 3, "todo", "Show only recipes that contain every typed ingredient.", "search"],
]);
addSeedTodos(seedProjectIds.REC, null, 2, 0, [
  ["Favorites tab", "story", "low", 3, "todo", "Heart icon on cards and a dedicated list of favorite recipes."],
  ["Shopping list from a recipe", "story", "low", 5, "todo", "Send the ingredients of a recipe to a checklist and let the user tick them off."],
  ["Decimal amounts show too many digits", "bug", "medium", 2, "todo", "After scaling, 0.3333333 cups should be displayed as 1/3 cup.", "scaler"],
]);
addSeedTodos(seedProjectIds.PORT, null, 9, 0, [
  ["Write the About section", "task", "medium", 2, "todo", "Two short paragraphs about me, my studies and the skills I want to highlight, with a photo."],
  ["Add project screenshots", "task", "low", 1, "todo", "Take clean screenshots of Kanbot and the other projects and add them to the projects section."],
]);
addSeedTodos(seedProjectIds.PP, null, 1, 0, [
  ["Write the project description", "task", "medium", 1, "todo", "A short paragraph explaining the problem, the users and the main features of the graduation project."],
  ["Create the first sprint", "task", "high", 2, "todo", "Define a goal for the first week and pick the todos that fit the team capacity.", "planning"],
  ["Invite a teammate", "task", "low", 1, "todo", "Share the project with the team and agree on the labels and the definition of done."],
]);

for (const sprint of mockSprints) {
  sprint.stats = statsForSprint(sprint.id);
  if (sprint.id === kanSprint1) {
    sprint.completedStats = {
      ...sprint.stats,
      totalTodos: 5,
      doneTodos: 4,
      totalPoints: 16,
      donePoints: 13,
      byStatus: { todo: 0, in_progress: 1, in_review: 0, done: 4 },
      carriedOver: 1,
    };
  }
  if (sprint.id === recipeSprint1) {
    sprint.completedStats = {
      totalTodos: 3,
      doneTodos: 2,
      totalPoints: 9,
      donePoints: 6,
      byStatus: { todo: 0, in_progress: 1, in_review: 0, done: 2 },
      carriedOver: 1,
    };
    sprint.summary = {
      content:
        "## Sprint 1 summary\n\n**Goal:** Save and view recipes\n\n**Progress:** 2/3 todos, 6/9 points (67%).\n\n### Highlights\n\n- **REC-1** Recipe list page\n- **REC-2** Add recipe form\n\n### Not finished\n\n1 todo(s) were not finished and were carried over.\n\n### Suggestions\n\n- Split big stories like image upload into smaller steps.",
      source: "mock",
      generatedAt: atNine(addDays(today, -1)),
    };
  }
}

export function findMockProjectById(projectId: string): ProjectWithStats | undefined {
  return getProject(projectId);
}

export function getDeletedMockTodo(todoId: string): Todo | undefined {
  return deletedTodos.get(todoId);
}

export function rememberDeletedMockTodo(todo: Todo): void {
  deletedTodos.set(todo.id, todo);
}

export function forgetDeletedMockTodo(todoId: string): void {
  deletedTodos.delete(todoId);
}

export function seedSprintsForProject(projectId: string): Sprint[] {
  return mockSprints
    .filter((sprint) => sprint.projectId === projectId)
    .map((sprint) => getSprint(sprint.id)!)
    .sort((a, b) => {
      const rank = { active: 0, planned: 1, completed: 2 };
      return rank[a.status] - rank[b.status] || a.createdAt.localeCompare(b.createdAt);
    });
}
