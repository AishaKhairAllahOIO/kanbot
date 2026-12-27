import { Bot, TrendingDown } from 'lucide-react'
import { Button } from '@/shared/components/Button'
import { Tooltip } from '@/shared/components/Tooltip'
import type { Sprint } from '@/shared/types/api'
import { formatSprintDates, getSprintTimeRemaining } from '@/features/sprints/utils/sprintDates'

interface BoardSprintHeaderProps {
  sprint: Sprint
  showBurndown?: boolean
  onToggleBurndown?: () => void
  onPrefetchBurndown?: () => void
  onSummarize: () => void
  onComplete: () => void
}

export function BoardSprintHeader({
  sprint,
  showBurndown = false,
  onToggleBurndown,
  onPrefetchBurndown,
  onSummarize,
  onComplete,
}: BoardSprintHeaderProps) {
  const timeRemaining = getSprintTimeRemaining(sprint.endDate)

  return (
    <header className="flex flex-col items-stretch justify-between gap-3 sm:flex-row sm:items-start">
      <div className="grid gap-2">
        <div className="flex flex-wrap items-baseline gap-2">
          <h2 className="font-heading text-heading font-semibold text-ink">{sprint.name}</h2>
          <span className="text-small text-muted">{formatSprintDates(sprint.startDate, sprint.endDate)}</span>
          {timeRemaining && (
            <span className={`text-small ${timeRemaining.days < 0 ? 'text-danger' : 'text-success'}`}>
              {timeRemaining.label}
            </span>
          )}
        </div>
        {sprint.goal && <p className="text-small text-muted">Goal: {sprint.goal}</p>}
      </div>
      <div className="grid w-full grid-cols-2 gap-2 sm:flex sm:w-auto sm:shrink-0 sm:items-center">
        <Tooltip content="Summarize the active sprint">
          <Button
            size="md"
            variant="secondary"
            aria-label="Summarize sprint"
            leadingIcon={<Bot aria-hidden="true" className="size-4 text-brand-ink" />}
            className="app-glass-control group w-full sm:w-40"
            onClick={onSummarize}
          >
            Summary
          </Button>
        </Tooltip>
        {onToggleBurndown && (
          <Button
            size="md"
            variant={showBurndown ? 'primary' : 'secondary'}
            leadingIcon={<TrendingDown aria-hidden="true" className={`size-4 ${showBurndown ? 'text-on-brand' : 'text-brand-ink'}`} />}
            className={`${showBurndown ? '' : 'app-glass-control'} w-full sm:w-40`}
            onClick={onToggleBurndown}
            onPointerEnter={onPrefetchBurndown}
            onFocus={onPrefetchBurndown}
          >
            {showBurndown ? 'Hide burndown' : 'Burndown chart'}
          </Button>
        )}
        <Button size="md" variant="primary" className="col-span-2 w-full sm:col-span-1 sm:w-40" onClick={onComplete}>
          Complete sprint
        </Button>
      </div>
    </header>
  )
}
