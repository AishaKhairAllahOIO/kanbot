import { ApiError } from "@/shared/api/errors";
import {
  getProject,
  getSprint,
  mockSprints,
  mockTodos,
  statsForSprint,
} from "@/shared/api/mockDatabase";
import type {
  AiStatusResponse,
  ChatMessage,
  ChatRequest,
  ChatResponse,
  DraftTodo,
  GenerateTodosRequest,
  GenerateTodosResponse,
  PlanSprintRequest,
  PlanSprintResponse,
  SprintSummary,
  SprintSummaryResponse,
  Todo,
} from "@/shared/types/api";

const conversations = new Map<string, ChatMessage[]>();
const delay = () => new Promise((resolve) => setTimeout(resolve, 450 + Math.random() * 350));
const priorities = { urgent: 0, high: 1, medium: 2, low: 3 };

function requireProject(projectId: string) {
  const project = getProject(projectId);
  if (!project) throw new ApiError(404, "NOT_FOUND", "Project not found.");
  return project;
}

function backlogFor(projectId: string) {
  return mockTodos.filter((todo) => todo.projectId === projectId && todo.sprintId === null);
}

function draftTodo(title: string, index: number): DraftTodo {
  return {
    title: title.charAt(0).toUpperCase() + title.slice(1),
    description: `Implement "${title}". Done when it works end to end and is reviewed.`,
    type: /bug|fix|error|crash/i.test(title) ? "bug" : "task",
    priority: index === 0 ? "high" : "medium",
    storyPoints: ([2, 3, 5][index % 3] ?? 3) as DraftTodo["storyPoints"],
  };
}

function generateDrafts(prompt: string, count: number): DraftTodo[] {
  const items = prompt
    .split(/\n|;|,(?=\s)/)
    .map((item) => item.replace(/^\s*([-*•]|\d+[.)])\s*/, "").trim())
    .filter((item) => item.length > 2);
  if (items.length > 1) return items.slice(0, count).map(draftTodo);
  const topic = prompt.trim().replace(/[.!?]+$/, "").slice(0, 80);
  const drafts = [
    `Design the UI for ${topic}`,
    `Build the main ${topic} components`,
    `Connect ${topic} to the API`,
    `Validate ${topic} forms`,
    `Handle edge cases for ${topic}`,
    `Make ${topic} responsive`,
    `Write tests for ${topic}`,
    `Improve accessibility of ${topic}`,
    `Add analytics events for ${topic}`,
    `Document ${topic}`,
  ];
  return drafts.slice(0, count).map(draftTodo);
}

function chatReply(
  projectId: string,
  question: string,
  history: ChatMessage[],
): string {
  const project = requireProject(projectId);
  const q = question.toLowerCase();
  const backlog = backlogFor(projectId);
  const active = mockSprints.find(
    (sprint) => sprint.projectId === projectId && sprint.status === "active",
  );
  const activeTodos = active
    ? mockTodos.filter((todo) => todo.sprintId === active.id)
    : [];
  const activeStats = active ? statsForSprint(active.id) : null;

  if (/\b(create|add|generate|new)\b.*\b(todo|task|story|stories|tasks|todos)\b/.test(q)) {
    return `I can draft todos for **${project.name}**. Use **Create todos** and describe the feature; I’ll suggest items you can review before saving.`;
  }
  if (/\b(plan|next sprint|capacity)\b/.test(q)) {
    const first = backlog[0];
    return `**${project.name}** has ${backlog.length} backlog todos.${first ? ` I can help prioritize items such as **${first.key} ${first.title}**.` : ""} Use **Plan sprint** to select work within your point capacity.`;
  }
  if (/sprint|progress|status|how.*(going|doing)/.test(q)) {
    if (!active || !activeStats) {
      return `There is no active sprint for **${project.name}**. Plan one from the backlog, then press **Start sprint**.`;
    }
    const sampleTodo = activeTodos[0];
    return [
      `**${active.name}** — ${active.goal || "No sprint goal set."}`,
      "",
      `- Done: ${activeStats.doneTodos}/${activeStats.totalTodos} todos and ${activeStats.donePoints}/${activeStats.totalPoints} points`,
      `- In progress: ${activeStats.byStatus.in_progress}; in review: ${activeStats.byStatus.in_review}; to do: ${activeStats.byStatus.todo}`,
      ...(sampleTodo ? [`- Current work includes **${sampleTodo.key} ${sampleTodo.title}**`] : []),
    ].join("\n");
  }
  if (/backlog|priorit|important|urgent|what.*(next|first)/.test(q)) {
    const top = [...backlog]
      .sort(
        (a, b) =>
          priorities[a.priority] - priorities[b.priority] ||
          a.order - b.order,
      )
      .slice(0, 5);
    if (!top.length) return `The **${project.name}** backlog is empty.`;
    return [
      `Here are the highest-priority items in **${project.name}**:`,
      "",
      ...top.map(
        (todo) =>
          `- **${todo.key}** ${todo.title} _(${todo.priority}, ${todo.storyPoints ?? "?"} pts)_`,
      ),
    ].join("\n");
  }
  if (/\b(that|it|more|why|those|them)\b/.test(q)) {
    const previousQuestion = [...history]
      .reverse()
      .find((message) => message.role === "user")?.content;
    const previousReply = [...history]
      .reverse()
      .find((message) => message.role === "assistant")?.content;
    if (previousQuestion && previousReply) {
      return `Following up on **${previousQuestion}**: ${previousReply}`;
    }
  }
  const projectTodo = mockTodos.find(
    (todo) =>
      todo.projectId === projectId &&
      `${todo.title} ${todo.description}`.toLowerCase().includes(q),
  );
  if (projectTodo) {
    return `**${projectTodo.key} ${projectTodo.title}** is in ${projectTodo.sprintId ? mockSprints.find((sprint) => sprint.id === projectTodo.sprintId)?.name ?? "a sprint" : "the backlog"} (${projectTodo.status}, ${projectTodo.priority} priority). ${projectTodo.description}`;
  }
  return `I’m Kanbot, your assistant for **${project.name}**. Ask me about its ${backlog.length} backlog todos, its active sprint, or what to prioritize next.`;
}

export const aiMock = {
  async status(): Promise<AiStatusResponse> {
    return { mode: "mock", model: null };
  },

  async chat(projectId: string, body: ChatRequest): Promise<ChatResponse> {
    requireProject(projectId);
    const latestUserMessage = body.messages.at(-1);
    if (!latestUserMessage || latestUserMessage.role !== "user") {
      throw new ApiError(400, "VALIDATION_ERROR", "The last message must be from the user.");
    }
    const history = conversations.get(projectId) ?? [];
    const incoming = body.messages.slice(-30);
    const question = latestUserMessage.content;
    await delay();
    const assistant: ChatMessage = {
      role: "assistant",
      content: chatReply(projectId, question, history),
    };
    conversations.set(projectId, [...incoming, assistant].slice(-30));
    return { message: assistant, source: "mock" };
  },

  async generateTodos(
    projectId: string,
    body: GenerateTodosRequest,
  ): Promise<GenerateTodosResponse> {
    requireProject(projectId);
    await delay();
    return {
      todos: generateDrafts(body.prompt, body.count ?? 5),
      source: "mock",
    };
  },

  async planSprint(
    projectId: string,
    body: PlanSprintRequest,
  ): Promise<PlanSprintResponse> {
    const project = requireProject(projectId);
    await delay();
    const focusWords = (body.focus ?? "").toLowerCase().split(/\W+/).filter((word) => word.length > 3);
    const backlog = [...backlogFor(projectId)]
      .filter((todo) => todo.storyPoints !== null)
      .sort(
        (a, b) =>
          Number(matchesFocus(b, focusWords)) - Number(matchesFocus(a, focusWords)) ||
          priorities[a.priority] - priorities[b.priority] ||
          Number(b.type === "bug") - Number(a.type === "bug") ||
          a.order - b.order,
      );
    const selected: Todo[] = [];
    let totalPoints = 0;
    for (const todo of backlog) {
      const points = todo.storyPoints ?? 0;
      if (totalPoints + points <= body.capacity) {
        selected.push(todo);
        totalPoints += points;
      }
    }
    const goal =
      body.focus?.trim() ||
      (selected[0]
        ? `Ship "${selected[0].title}" and the other top-priority items`
        : "Clean up the backlog");
    const reasoning = selected.length
      ? `Picked ${selected.length} todos by priority${focusWords.length ? " and focus" : ""}, for ${totalPoints} of ${body.capacity} points.`
      : `No estimated todo fits in ${body.capacity} points.`;
    return {
      goal: project.name ? goal : "Clean up the backlog",
      todoIds: selected.map((todo) => todo.id),
      totalPoints,
      reasoning,
      source: "mock",
    };
  },

  async summarizeSprint(sprintId: string): Promise<SprintSummaryResponse> {
    const sprint = getSprint(sprintId);
    if (!sprint) throw new ApiError(404, "NOT_FOUND", "Sprint not found.");
    if (sprint.status === "planned") {
      throw new ApiError(409, "CONFLICT", "A planned sprint has nothing to summarize yet. Start it first.");
    }
    await delay();
    const todos = mockTodos.filter((todo) => todo.sprintId === sprintId);
    const stats = sprint.completedStats ?? statsForSprint(sprintId);
    const done = todos.filter((todo) => todo.status === "done");
    const unfinished = todos.filter((todo) => todo.status !== "done");
    const percent = stats.totalPoints
      ? Math.round((stats.donePoints / stats.totalPoints) * 100)
      : 0;
    const summary: SprintSummary = {
      content: [
        `## ${sprint.name} summary`,
        sprint.goal && `**Goal:** ${sprint.goal}`,
        `**Progress:** ${stats.doneTodos}/${stats.totalTodos} todos, ${stats.donePoints}/${stats.totalPoints} points (${percent}%).`,
        "### Highlights",
        done.length
          ? done.slice(0, 10).map((todo) => `- **${todo.key}** ${todo.title}`).join("\n")
          : "No todos were finished yet.",
        "### Not finished",
        unfinished.length
          ? unfinished.map((todo) => `- **${todo.key}** ${todo.title}`).join("\n")
          : "Everything planned was finished.",
        "### Suggestions",
        "- Keep todos small (≤ 5 points) so progress is visible every day.",
      ]
        .filter(Boolean)
        .join("\n\n"),
      source: "mock",
      generatedAt: now(),
    };
    const stored = mockSprints.find((item) => item.id === sprintId)!;
    stored.summary = summary;
    stored.updatedAt = now();
    return { sprint: getSprint(sprintId)!, summary };
  },
};

function matchesFocus(todo: Todo, words: string[]) {
  const content = `${todo.title} ${todo.description} ${todo.labels.join(" ")}`.toLowerCase();
  return words.some((word) => content.includes(word));
}

function now() {
  return new Date().toISOString();
}

export function clearAiMockConversation(projectId?: string) {
  if (projectId) conversations.delete(projectId);
  else conversations.clear();
}
