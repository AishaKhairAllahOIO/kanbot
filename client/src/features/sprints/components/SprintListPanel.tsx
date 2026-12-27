import type { CSSProperties } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import type { Sprint } from '../../../shared/types/api'
import { Button } from '../../../shared/components/Button'
import { formatSprintDates } from '../utils/sprintDates'
import { SprintStatusBadge } from './SprintStatusBadge'

interface SprintListPanelProps {
  sprints: Sprint[]
  selectedSprintId: string | null
  onSelect: (sprintId: string) => void
}

export function SprintListPanel({ sprints, selectedSprintId, onSelect }: SprintListPanelProps) {
  const selectedIndex = Math.max(0, sprints.findIndex((sprint) => sprint.id === selectedSprintId))
  const selectedSprint = sprints[selectedIndex]

  function moveSelection(direction: -1 | 1) {
    if (sprints.length < 2) return
    const nextIndex = (selectedIndex + direction + sprints.length) % sprints.length
    onSelect(sprints[nextIndex].id)
  }

  return (
    <aside className="theme-card grid min-w-0 content-start gap-3 rounded-md border border-line p-3 sm:p-4">
      <header className="flex items-center justify-between gap-3 px-1">
        <div>
          <h2 className="font-heading text-heading font-semibold text-ink">Sprints</h2>
          <p className="mt-0.5 text-caption text-muted">Sprint history and progress</p>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <span className="rounded-full bg-brand-soft px-2.5 py-1 text-caption font-medium tabular-nums text-brand-ink">
            {selectedSprint ? `${selectedIndex + 1} / ${sprints.length}` : `0 / ${sprints.length}`}
          </span>
          <div className="flex gap-2 lg:hidden">
            <SprintNavigationButton direction={-1} disabled={sprints.length < 2} onClick={() => moveSelection(-1)} />
            <SprintNavigationButton direction={1} disabled={sprints.length < 2} onClick={() => moveSelection(1)} />
          </div>
        </div>
      </header>

      {selectedSprint && (
        <div className="grid justify-items-center lg:hidden" aria-live="polite">
          <SprintSlideCard sprint={selectedSprint} onSelect={onSelect} selected className="max-w-sm" />
        </div>
      )}
      <div className="relative hidden px-12 lg:block">
        <SprintNavigationButton
          direction={-1}
          disabled={sprints.length < 2}
          onClick={() => moveSelection(-1)}
          className="absolute start-0 top-1/2 z-20 -translate-y-1/2"
        />
        <div
          role="region"
          aria-label="Sprint carousel"
          className="relative min-h-40 overflow-hidden"
        >
          {sprints.map((sprint, index) => {
            const offset = getSprintOffset(index, selectedIndex, sprints.length)
            const visible = Math.abs(offset) <= 1
            const selected = offset === 0

            return (
              <SprintSlideCard
                key={sprint.id}
                sprint={sprint}
                onSelect={onSelect}
                selected={selected}
                className="absolute top-1/2"
                style={{
                  left: `${50 + offset * 38.5}%`,
                  width: selected ? '35%' : '22%',
                  opacity: visible ? 1 : 0,
                  pointerEvents: visible ? 'auto' : 'none',
                  zIndex: selected ? 2 : 1,
                  transform: `translate(-50%, -50%) scale(${selected ? 1 : 0.9})`,
                }}
                ariaHidden={!visible}
                tabIndex={visible ? undefined : -1}
              />
            )
          })}
        </div>
        <SprintNavigationButton
          direction={1}
          disabled={sprints.length < 2}
          onClick={() => moveSelection(1)}
          className="absolute end-0 top-1/2 z-20 -translate-y-1/2"
        />
      </div>
    </aside>
  )
}

function SprintNavigationButton({
  direction,
  disabled,
  onClick,
  className = '',
}: {
  direction: -1 | 1
  disabled: boolean
  onClick: () => void
  className?: string
}) {
  const Icon = direction < 0 ? ChevronLeft : ChevronRight

  return (
    <Button
      type="button"
      variant="secondary"
      size="sm"
      className={`size-10 px-0 shadow-card ${className}`}
      aria-label={direction < 0 ? 'Previous sprint' : 'Next sprint'}
      disabled={disabled}
      onClick={onClick}
    >
      <Icon aria-hidden="true" className="size-5" />
    </Button>
  )
}

function getSprintOffset(index: number, selectedIndex: number, sprintCount: number) {
  const forwardOffset = (index - selectedIndex + sprintCount) % sprintCount
  return forwardOffset > sprintCount / 2 ? forwardOffset - sprintCount : forwardOffset
}

function SprintSlideCard({
  sprint,
  onSelect,
  selected = false,
  className = '',
  style,
  ariaHidden = false,
  tabIndex,
}: {
  sprint: Sprint
  onSelect: (sprintId: string) => void
  selected?: boolean
  className?: string
  style?: CSSProperties
  ariaHidden?: boolean
  tabIndex?: number
}) {
  const stats = sprint.completedStats ?? sprint.stats
  const completionPercent = stats.totalTodos
    ? Math.round((stats.doneTodos / stats.totalTodos) * 100)
    : 0
  const statusColor = sprint.status === 'completed'
    ? 'bg-success'
    : sprint.status === 'active'
      ? 'bg-info'
      : 'bg-brand'

  return (
    <button
      type="button"
      aria-pressed={selected}
      aria-label={selected ? `${sprint.name}, selected` : `Show ${sprint.name}`}
      aria-hidden={ariaHidden || undefined}
      tabIndex={tabIndex}
      onClick={() => onSelect(sprint.id)}
      style={style}
      className={`grid w-full min-w-0 gap-3 rounded-md border p-3.5 text-left transition-[left,width,transform,opacity,background-color,border-color,box-shadow] duration-slow motion-reduce:transition-none ${className} ${
        selected
          ? 'z-10 border-brand-soft-line bg-brand-soft/25 shadow-card'
          : 'border-glass-line bg-glass opacity-80 backdrop-blur-md hover:opacity-100'
      }`}
    >
      <span className="flex min-w-0 items-center justify-between gap-2">
        <span className="min-w-0">
          <span className="block truncate text-body font-semibold text-ink">{sprint.name}</span>
          <span className="mt-0.5 block truncate text-caption text-muted">
            {formatSprintDates(sprint.startDate, sprint.endDate)}
          </span>
        </span>
        <SprintStatusBadge status={sprint.status} />
      </span>
      <span className="grid grid-cols-3 gap-2 border-t border-line/60 pt-3">
        <SummaryMetric label="Todos" value={`${stats.doneTodos} / ${stats.totalTodos}`} />
        <SummaryMetric label="Points" value={`${stats.donePoints} / ${stats.totalPoints}`} />
        <SummaryMetric label="Complete" value={`${completionPercent}%`} align="end" />
      </span>
      <span
        role="img"
        aria-label={`${completionPercent}% complete`}
        className="h-1.5 overflow-hidden rounded-full bg-sunken"
      >
        <span
          className={`block h-full rounded-full transition-[width] ${statusColor}`}
          style={{ width: `${completionPercent}%` }}
        />
      </span>
    </button>
  )
}

function SummaryMetric({
  label,
  value,
  align = 'start',
}: {
  label: string
  value: string
  align?: 'start' | 'end'
}) {
  return (
    <div className={align === 'end' ? 'text-right' : ''}>
      <p className="text-small font-semibold tabular-nums text-ink">{value}</p>
      <p className="mt-0.5 text-caption text-muted">{label}</p>
    </div>
  )
}
