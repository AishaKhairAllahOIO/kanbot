import { useState } from 'react'
import { ArrowRight, CalendarDays, Check, ChevronDown, Download, ListTodo, Star, Timer } from 'lucide-react'
import * as DropdownMenu from '@radix-ui/react-dropdown-menu'
import { SprintSummaryPanel } from '../../ai/components/SprintSummaryPanel'
import { TODO_STATUSES, type Sprint } from '../../../shared/types/api'
import { formatSprintDates } from '../utils/sprintDates'
import { SprintStatusBadge } from './SprintStatusBadge'
import { exportSprintSummaryToCsv, exportSprintSummaryToMarkdown } from '../utils/exportSprint'
import { Button } from '../../../shared/components/Button'
import { EmptyState } from '../../../shared/components/EmptyState'
import { Spinner } from '../../../shared/components/Spinner'
import { statusBadge, statusDot, statusNames } from '../../todos/config/statusConfig'
import { useSprintBoard } from '../hooks/useSprintBoard'
import { getErrorMessage } from '../../../shared/api/errors'
import { useFocusTimer } from '@/app/layouts/AppLayout/focus/state/FocusTimerContext'
import { format, parseISO } from 'date-fns'

interface SprintOverviewPanelProps {
  sprint: Sprint
}

export function SprintOverviewPanel({ sprint }: SprintOverviewPanelProps) {
  const [todosExpanded, setTodosExpanded] = useState(false)
  const boardQuery = useSprintBoard(sprint.id)
  const { timer } = useFocusTimer()
  const stats = sprint.completedStats ?? sprint.stats
  const completionPercent = stats.totalTodos
    ? Math.round((stats.doneTodos / stats.totalTodos) * 100)
    : 0
  const carriedOver = sprint.completedStats?.carriedOver ?? 0
  const focusSessions = sprint.status === 'completed'
    ? timer.sessions.filter((session) => session.sprintId === sprint.id)
    : []
  const focusMinutes = focusSessions.reduce(
    (total, session) => total + session.durationMinutes,
    0,
  )
  const focusTime = focusMinutes >= 60
    ? `${Math.floor(focusMinutes / 60)}h ${focusMinutes % 60}m`
    : `${focusMinutes}m`
  const sprintTodoCount = boardQuery.data
    ? TODO_STATUSES.reduce((count, status) => count + boardQuery.data.columns[status].length, 0)
    : 0
  const remainingTodos = Math.max(0, stats.totalTodos - stats.doneTodos)
  const circleCircumference = 2 * Math.PI * 42

  return (
    <section className="theme-card grid min-w-0 content-start gap-4 overflow-hidden rounded-md border border-line p-4 sm:p-5">
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex min-w-0 items-start gap-3">
          <span className="grid size-11 shrink-0 place-content-center rounded-lg bg-brand-soft text-brand-ink">
            <CalendarDays aria-hidden="true" className="size-5" />
          </span>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-3">
              <h2 className="font-heading text-title font-semibold text-ink">{sprint.name}</h2>
              <SprintStatusBadge status={sprint.status} />
            </div>
            <p className="mt-1 text-small text-muted">
              {formatSprintDates(sprint.startDate, sprint.endDate)}
            </p>
            {sprint.goal && <p className="mt-1 max-w-prose text-caption text-muted">Goal: {sprint.goal}</p>}
          </div>
        </div>
      </header>

      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        <SprintStatTile
          label="Completed todos"
          value={`${stats.doneTodos} / ${stats.totalTodos}`}
          tone="success"
        />
        <SprintStatTile
          label="Points done"
          value={`${stats.donePoints} / ${stats.totalPoints}`}
          tone="info"
        />
        <SprintStatTile
          label="Progress"
          value={`${completionPercent}%`}
          tone={completionPercent >= 80 ? 'success' : completionPercent >= 50 ? 'warning' : 'info'}
        />
        <SprintStatTile
          label="Focus time"
          value={focusTime}
          tone="info"
        />
      </div>

      <div className="grid gap-3 md:grid-cols-2">
        <section className="grid content-start gap-4 rounded-md border border-glass-line bg-glass p-4 backdrop-blur-md">
          <header>
            <h3 className="font-heading text-body font-semibold text-ink">Progress overview</h3>
            <p className="mt-0.5 text-caption text-muted">Completed work compared with the sprint total</p>
          </header>
          <div className="flex items-center justify-center gap-5">
            <div
              role="img"
              aria-label={`${completionPercent}% complete`}
              className="relative size-32 shrink-0"
            >
              <svg viewBox="0 0 100 100" className="size-full -rotate-90">
                <circle cx="50" cy="50" r="42" fill="none" stroke="currentColor" strokeWidth="10" className="text-sunken" />
                <circle
                  cx="50"
                  cy="50"
                  r="42"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="10"
                  strokeLinecap="round"
                  strokeDasharray={circleCircumference}
                  strokeDashoffset={circleCircumference * (1 - completionPercent / 100)}
                  className="text-success transition-[stroke-dashoffset]"
                />
              </svg>
              <span className="absolute inset-0 grid place-content-center text-center">
                <span className="font-heading text-title font-semibold tabular-nums text-ink">{completionPercent}%</span>
                <span className="text-caption text-muted">complete</span>
              </span>
            </div>
            <div className="grid gap-3 text-small">
              <ProgressLegend color="bg-success" label="Completed" value={stats.doneTodos} />
              <ProgressLegend color="bg-sunken" label="Remaining" value={remainingTodos} />
            </div>
          </div>
        </section>

        <section className="grid content-start gap-4 rounded-md border border-glass-line bg-glass p-4 backdrop-blur-md">
          <header>
            <h3 className="font-heading text-body font-semibold text-ink">Todo status</h3>
            <p className="mt-0.5 text-caption text-muted">Distribution across the sprint workflow</p>
          </header>
          <div className="grid gap-3">
            {TODO_STATUSES.map((status) => {
              const count = stats.byStatus[status]
              const width = stats.totalTodos ? (count / stats.totalTodos) * 100 : 0

              return (
                <div key={status} className="grid gap-1.5">
                  <div className="flex items-center justify-between gap-3 text-small">
                    <span className="flex min-w-0 items-center gap-2 text-muted">
                      <span aria-hidden="true" className={`size-2 shrink-0 rounded-full ${statusDot[status]}`} />
                      <span className="truncate">{statusNames[status]}</span>
                    </span>
                    <span className="shrink-0 font-medium tabular-nums text-ink">{count}</span>
                  </div>
                  <div
                    role="img"
                    aria-label={`${statusNames[status]}: ${count} of ${stats.totalTodos}`}
                    className="h-1.5 overflow-hidden rounded-full bg-sunken"
                  >
                    <span className={`block h-full rounded-full ${statusDot[status]}`} style={{ width: `${width}%` }} />
                  </div>
                </div>
              )
            })}
          </div>
        </section>
      </div>

      <div className="grid gap-3 md:grid-cols-2">
        <section className="grid content-start gap-4 rounded-md border border-glass-line bg-glass p-4 backdrop-blur-md">
          <h3 className="flex items-center gap-2 font-heading text-body font-semibold text-ink">
            <CalendarDays aria-hidden="true" className="size-4 text-brand-ink" />
            Sprint timeline
          </h3>
          <div className="grid grid-cols-[auto_1fr_auto] items-center gap-3">
            <span aria-hidden="true" className="size-3 rounded-full bg-brand ring-4 ring-brand/15" />
            <span aria-hidden="true" className="h-1 rounded-full bg-brand/35" />
            <span aria-hidden="true" className="size-3 rounded-full bg-success ring-4 ring-success/15" />
          </div>
          <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-3">
            <TimelineDate label="Start" date={sprint.startDate} />
            <span aria-hidden="true" className="w-8 sm:w-12" />
            <TimelineDate label="End" date={sprint.endDate} align="end" />
          </div>
        </section>

        <section className="grid content-start gap-3 rounded-md border border-glass-line bg-glass p-4 backdrop-blur-md">
          <h3 className="flex items-center gap-2 font-heading text-body font-semibold text-ink">
            <ListTodo aria-hidden="true" className="size-4 text-brand-ink" />
            Quick stats
          </h3>
          <QuickStat icon={<Check aria-hidden="true" className="size-4" />} label="Completed todos" value={String(stats.doneTodos)} />
          <QuickStat icon={<Star aria-hidden="true" className="size-4" />} label="Points completed" value={String(stats.donePoints)} />
          <QuickStat icon={<Timer aria-hidden="true" className="size-4" />} label="Focus sessions" value={String(focusSessions.length)} />
          {sprint.completedStats && (
            <QuickStat icon={<ArrowRight aria-hidden="true" className="size-4" />} label="Carried over" value={String(carriedOver)} />
          )}
        </section>
      </div>

      <section className="grid content-start gap-3 rounded-md border border-glass-line bg-glass p-4 backdrop-blur-md">
        <button
          type="button"
          aria-expanded={todosExpanded}
          aria-controls={`sprint-todos-${sprint.id}`}
          onClick={() => setTodosExpanded((expanded) => !expanded)}
          className="flex min-h-8 w-full items-center justify-between gap-3 text-start"
        >
          <span>
            <span className="block font-heading text-body font-semibold text-ink">Sprint todos</span>
            <span className="mt-0.5 block text-caption text-muted">Review the items currently available in this sprint</span>
          </span>
          <span className="flex shrink-0 items-center gap-2">
            {boardQuery.data && (
              <span className="rounded-full bg-sunken px-2 py-0.5 text-caption tabular-nums text-muted">
                {sprintTodoCount} {sprintTodoCount === 1 ? 'todo' : 'todos'}
              </span>
            )}
            <ChevronDown
              aria-hidden="true"
              className={`size-4 text-muted transition-transform ${todosExpanded ? 'rotate-180' : ''}`}
            />
          </span>
        </button>
        {todosExpanded && (
          <div id={`sprint-todos-${sprint.id}`} className="grid gap-3">
            {boardQuery.isLoading ? (
              <div className="flex justify-center py-4">
                <Spinner label="Loading sprint todos" />
              </div>
            ) : boardQuery.isError ? (
              <EmptyState
                title="Sprint todos could not be loaded"
                description={getErrorMessage(boardQuery.error)}
                error
                action={<Button onClick={() => void boardQuery.refetch()}>Try again</Button>}
              />
            ) : (
              <>
                {TODO_STATUSES.map((status) => {
                  const todos = boardQuery.data?.columns[status] ?? []
                  if (!todos.length) return null

                  return (
                    <section key={status} aria-label={`${statusNames[status]} todos`}>
                      <h4 className="mb-1.5 flex items-center gap-2 text-small font-semibold text-ink">
                        <span aria-hidden="true" className={`size-2 rounded-full ${statusDot[status]}`} />
                        {statusNames[status]}
                        <span className={`rounded-full border px-1.5 py-0.5 text-caption font-medium tabular-nums ${statusBadge[status]}`}>
                          {todos.length}
                        </span>
                      </h4>
                      <ul className="divide-y divide-line rounded-sm border border-line">
                        {todos.map((todo) => (
                          <li
                            key={todo.id}
                            className="flex min-w-0 items-center gap-3 px-3 py-2 text-small"
                          >
                            <span className="shrink-0 font-mono text-key text-muted">{todo.key}</span>
                            <span className="min-w-0 flex-1 truncate text-ink">{todo.title}</span>
                            <span className="shrink-0 text-caption tabular-nums text-muted">
                              {todo.storyPoints ?? 0} pts
                            </span>
                          </li>
                        ))}
                      </ul>
                    </section>
                  )
                })}
                {sprintTodoCount === 0 && (
                  <p className="py-3 text-center text-small text-muted">No todos in this sprint yet.</p>
                )}
              </>
            )}
          </div>
        )}
      </section>

      <div id="sprint-ai-summary" className="scroll-mt-4">
        <SprintSummaryPanel
          sprintId={sprint.id}
          summary={sprint.summary}
          disabled={sprint.status === 'planned'}
          className="border border-line bg-brand-soft/20"
          headerActions={
            <DropdownMenu.Root>
              <DropdownMenu.Trigger asChild>
                <Button
                  size="sm"
                  variant="secondary"
                  className="group hover:text-brand-ink"
                  leadingIcon={<Download aria-hidden="true" className="size-3.5 text-brand-ink transition-transform duration-fast group-hover:scale-[1.06] motion-reduce:transition-none motion-reduce:group-hover:scale-100" />}
                >
                  Export summary
                  <ChevronDown aria-hidden="true" className="ml-1 size-3 text-brand-ink transition-transform duration-fast group-hover:scale-[1.06] motion-reduce:transition-none motion-reduce:group-hover:scale-100" />
                </Button>
              </DropdownMenu.Trigger>
              <DropdownMenu.Portal>
                <DropdownMenu.Content
                  align="end"
                  sideOffset={4}
                  className="z-popover rounded-md border border-line bg-raised p-1 shadow-pop"
                >
                  <DropdownMenu.Item
                    className="menu-item"
                    onSelect={() => exportSprintSummaryToMarkdown(sprint)}
                  >
                    Export as Markdown
                  </DropdownMenu.Item>
                  <DropdownMenu.Item
                    className="menu-item"
                    onSelect={() => exportSprintSummaryToCsv(sprint)}
                  >
                    Export as CSV
                  </DropdownMenu.Item>
                </DropdownMenu.Content>
              </DropdownMenu.Portal>
            </DropdownMenu.Root>
          }
        />
      </div>
    </section>
  )
}

function ProgressLegend({ color, label, value }: { color: string; label: string; value: number }) {
  return (
    <div className="flex items-center gap-2">
      <span aria-hidden="true" className={`size-2.5 shrink-0 rounded-full ${color}`} />
      <span className="text-muted">{label}</span>
      <span className="font-semibold tabular-nums text-ink">{value}</span>
    </div>
  )
}

function TimelineDate({
  label,
  date,
  align = 'start',
}: {
  label: string
  date: string | null
  align?: 'start' | 'end'
}) {
  return (
    <div className={align === 'end' ? 'text-right' : ''}>
      <p className="text-small font-semibold text-ink">
        {date ? format(parseISO(date), 'MMM d, yyyy') : 'Not set'}
      </p>
      <p className="mt-0.5 text-caption text-muted">{label}</p>
    </div>
  )
}

function QuickStat({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode
  label: string
  value: string
}) {
  return (
    <div className="flex items-center justify-between gap-3 text-small">
      <span className="flex min-w-0 items-center gap-2 text-muted">
        <span className="shrink-0 text-brand-ink">{icon}</span>
        <span className="truncate">{label}</span>
      </span>
      <span className="shrink-0 font-semibold tabular-nums text-ink">{value}</span>
    </div>
  )
}

function SprintStatTile({
  label,
  value,
  tone,
}: {
  label: string
  value: string
  tone: 'success' | 'info' | 'warning' | 'danger'
}) {
  const toneClasses = {
    success: 'border-success/30 bg-success/10 hover:bg-success/15',
    info: 'border-info/30 bg-info/10 hover:bg-info/15',
    warning: 'border-warning/40 bg-warning/10 hover:bg-warning/15',
    danger: 'border-danger/30 bg-danger/10 hover:bg-danger/15',
  } satisfies Record<typeof tone, string>

  return (
    <article className={`min-w-0 rounded-md border px-3 py-3 transition-colors duration-150 ${toneClasses[tone]}`}>
      <p className="truncate text-caption text-muted">{label}</p>
      <p className="mt-1 truncate font-heading text-title font-semibold tabular-nums text-ink">
        {value}
      </p>
    </article>
  )
}
