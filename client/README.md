# Kanbot client

Kanbot is a personal sprint board with a backlog, a four-column board, sprint history, and an AI teammate. The client uses React 19, TypeScript, Vite, React Router, TanStack Query, and Axios to communicate with the API in `../server`.

## Run locally

Start the backend in a separate terminal:

```powershell
cd ..\server
npm install
Copy-Item .env.example .env
npm run seed
npm run dev
```

Then start the client:

```powershell
cd ..\client
npm install
npm run dev
```

## Validation

```powershell
npm run lint
npm run build
```

The client runs at `http://localhost:5173`. The seeded demo account is `aishakhairallah3@gmail.com` / `123456789`.

Set `VITE_API_URL` in `client/.env` to override the API base URL. Set `VITE_USE_MOCK=true` to run entirely from the client-side seed mocks, or `VITE_USE_MOCK=false` to use the API server; the API URL remains configured in either mode. Mock-mode sign-in is prefilled with the seeded demo credentials, and starred projects start with Kanbot Web App and Recipe Book App. Mock data and favorites are in-memory for the session. AI keys belong in the backend environment when using the real API.

## Feature inventory

The client includes the core project and sprint workflow as well as the additional navigation, productivity, profile, and AI enhancements below.

### Accounts and projects

- Register and sign in with email and password; authenticated pages are protected and guest-only pages redirect signed-in users.
- View, search, create, edit, and delete projects. Project cards show project keys, descriptions, backlog counts, and active sprint information.
- Edit project name, key, and description inline on project cards.
- Open each project's backlog, active sprint board, and sprint history.

### Backlog and todos

- Create, view, edit, move, and delete todos in the project backlog or a sprint.
- Todos have a stable project key, title, description, type (task, story, or bug), priority (low, medium, high, or urgent), optional Fibonacci story points, labels, and due date.
- Search todos and filter by status, priority, type, or label; manage label colors.
- Reorder and move todos between backlog, sprint, and board status columns using drag and drop.
- Select multiple todos to change their sprint or priority, or delete them.
- Create todos quickly, including saving multiple AI-generated todo drafts.
- Undo todo deletion and movement.
- Show overdue and due-today indicators.

### Sprint planning and execution

- Create, edit, and delete planned sprints; set a goal and dates, and choose backlog todos to include.
- Start a planned sprint, track its progress on the active board, and complete it when work is finished.
- The board has four status columns: To do, In progress, In review, and Done. Columns can be collapsed, and the board supports mobile navigation and swipe gestures.
- View sprint history, sprint goals and dates, todo status breakdowns, story point totals, completion percentage, and carried-over work.
- Complete a sprint by moving unfinished todos back to the backlog or to another planned sprint.
- View an active sprint burndown chart based on todo completion dates.
- Export backlog and sprint summaries to Markdown or CSV; create sprint templates with configurable default length and capacity.

### AI assistant

- Chat with the project assistant, generate draft todos from a prompt, plan a sprint from backlog items and capacity, and generate summaries for active or completed sprints.
- Review generated todos and sprint plans before saving or applying them.
- In client mock mode, the assistant uses project, sprint, and todo seed data, maintains conversation context, and returns the same response shape as the API.
- The client displays whether the backend is using its mock AI mode or a configured AI model when connected to the real API. AI credentials are configured on the backend, not in the client.

### Profile and activity

- View account details, copy the account name or email, upload or remove a profile photo stored in this browser, and set a customizable status with an optional expiration.
- “My Week” shows daily completed-todo counts and the todos completed on each day.
- Configure reminder settings and view the current browser notification permission state.

### Navigation and personalization

- Dark mode with a theme toggle; the selected theme is remembered in `localStorage`.
- Choose a workspace background from the appearance picker. The selected preset follows the active light or dark theme and is applied to authenticated and authentication layouts.
- Keyboard shortcuts:
  - `Ctrl/Cmd + K` opens the command palette.
  - `Shift + ?` opens keyboard shortcut help.
  - `c` creates a todo in the current project.
  - `/` focuses the current page's search field, when available.
  - `g` then `b` opens the current project's board.
  - `g` then `l` opens the current project's backlog.
  - `g` then `s` opens the current project's sprint history.
- Command palette (`Ctrl/Cmd + K`) supports searching and jumping to:
  - **Projects:** any project in the account; selecting one opens that project.
  - **Todos:** todos by key or title.
  - **Pages:** Projects, and the current project's backlog, board, or sprint history.
  - **Actions:** create a todo or sprint, start/complete a sprint when available, and toggle the theme.
  - **AI:** open chat, generate todos, plan a sprint, or summarize the active sprint when available.
  - Recent selections are remembered locally. Use `Arrow Up` / `Arrow Down` to select a result and `Enter` to run it; type to filter by command, project name/key, or todo key/title.
- Responsive navigation with a collapsible sidebar, mobile bottom navigation, and swipeable board columns.
- Sidebar layout preferences, including collapsed sidebar and project groups, are persisted with Zustand. Collapsed backlog and sprint sections are also remembered.
- Board columns can be collapsed individually; their expanded/collapsed state is remembered locally.
- Starred projects are saved in `localStorage`.
- Daily Focus displays a quote from a built-in local list, selected by day; its refresh button shows the next quote for the current session. It does not fetch quotes from a service or persist the refreshed selection.

### Productivity and reminders

- Optional browser reminders for enabled projects. Configure the reminder time and whether to remind on the due day or one day earlier from the profile page. Reminders run while the app is open in a browser tab.
- An in-app notification center stores reminders locally, shows unread counts, supports marking one or all as read and clearing notifications, and links to the related project board.
- A Pomodoro-style focus timer with focus, short-break, and long-break sessions. Timer state is saved locally, and plant/coffee illustrations reflect the session.
- Sprint summaries show focus sessions and focus time recorded for completed sprints.

### AI assistant enhancements

- “Improve this todo” and “Estimate” actions that prepare contextual prompts for the AI chat.
- Suggested chat prompts based on the current page.
- Chat history saved locally per project.
- Simulated typewriter effect for assistant replies.

### Local browser state

- Browser-only preferences and personal UI state are stored locally. In real API mode, project and todo data come from the API; mock mode keeps them in memory for the session.
- This includes theme, starred projects, navigation preferences, focus timer state, chat history, reminders, notifications, profile photo, and profile status.
- Daily Focus quote refreshes advance only for the current session and are not persisted.

## Technology and implementation

### Application stack

- **React 19** and **TypeScript** power the component UI and typed client/API contracts.
- **Vite 8** provides the development server and production build; `@vitejs/plugin-react` integrates React and `@tailwindcss/vite` integrates Tailwind CSS.
- **React Router** handles client-side routes, protected/guest route boundaries, lazy-loaded pages, and route prefetching.
- **TanStack Query** manages server state, API caching, and query invalidation.
- **Axios** provides the API client, bearer-token authorization, and normalized API errors.
- **Zustand** manages local UI and feature state, with browser storage persistence where applicable.
- **React Hook Form** and **Zod** power form handling and schema validation.
- **@dnd-kit** powers sortable todo and board drag-and-drop interactions.
- **date-fns** supports date formatting and date calculations.

### UI, styling, and content

- **Tailwind CSS 4** is used for responsive utility styling. Shared design tokens, theme colors, typography, motion, and reusable utilities are defined in `src/app/styles/`; focused CSS Modules are used for custom illustrations.
- **Radix UI** provides accessible dialog, dropdown-menu, popover, and tooltip primitives.
- **Lucide React** supplies interface icons.
- **Fonts:** Bricolage Grotesque for headings, Instrument Sans for interface text, and JetBrains Mono for todo keys and code-like values.
- **React Markdown** renders AI responses as Markdown without enabling raw HTML.

### Client structure

- `src/app/` contains app providers, routing, layouts, navigation, shortcuts, and shared UI state.
- `src/features/` organizes authentication, projects, todos, backlog, board, sprints, AI, notifications, and profile by feature.
- `src/shared/` contains the API client and errors, shared API types, reusable components, and shared hooks.
- `src/assets/` contains the client brand assets.

### Developer tooling

- **ESLint** and `typescript-eslint` are used for linting; **TypeScript** checks the application during the production build.
- **rollup-plugin-visualizer** can generate a bundle treemap with `npm run analyze`.
- Available client scripts: `npm run dev`, `npm run build`, `npm run lint`, `npm run preview`, and `npm run analyze`.

## Configuration and API behavior

- Set `VITE_API_URL` in `client/.env` to override the API base URL. It defaults to `http://localhost:4000/api`.
- Set `VITE_USE_MOCK=true` to enable client mocks; `false` (or any other value) uses the real API. The `.env` file keeps the API base URL available in both modes.
- Set `VITE_BASE` to change the Vite deployment base path; it defaults to `/`.
- The API client sends the stored bearer token with authenticated requests. When an authenticated request expires with a 401 response, the client expires the session and clears cached server data.
- Browser notifications require the user's browser permission and are evaluated while the app is open in a browser tab.
- AI keys belong in the backend environment; the client reads the AI mode and model from the backend AI status endpoint.

## Requirements status and known issues

- The core v1 requirements and the enhancements listed above are implemented in the client.
