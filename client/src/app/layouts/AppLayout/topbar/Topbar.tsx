
import type { ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { Bot, ChevronRight, CircleHelp, Palette, Search } from 'lucide-react'
import { useParams } from 'react-router'
import { useLayoutStore } from '@/app/layouts/AppLayout/shared/store/layoutStore'
import { useCurrentProject } from '@/app/layouts/AppLayout/shared/hooks/useCurrentProject'
import { Button } from '@/shared/components/Button'
import { ThemeToggle } from '@/shared/components/ThemeToggle'
import { useTopbarHost } from './hooks/useTopbarHost'
import { Breadcrumbs } from './components/Breadcrumbs'
import { UserMenu } from './components/UserMenu'
import { Tooltip } from '@/shared/components/Tooltip'
import { NotificationCenter } from '@/features/notifications/components/NotificationCenter'

interface TopbarProps {
  title: string
  meta?: ReactNode
}

const topbarControlClass =
  'topbar-action grid size-10 shrink-0 place-content-center rounded-md border border-glass-line bg-glass text-muted shadow-sm transition-colors duration-200 hover:bg-glass-hover hover:text-brand-ink'

export function Topbar({ title }: TopbarProps) {
  const { projectId } = useParams()

  const {
    project,
    projectsLoading,
    projectsError,
    retryProjects,
  } = useCurrentProject()

  const topbarHost = useTopbarHost()

  const setAiPlanningTab = useLayoutStore(
    (state) => state.setAiPlanningTab,
  )
  const aiPlanningTab = useLayoutStore((state) => state.aiPlanningTab)

  const setPaletteOpen = useLayoutStore(
    (state) => state.setPaletteOpen,
  )

  const setShortcutsOpen = useLayoutStore(
    (state) => state.setShortcutsOpen,
  )
  const setBackgroundPickerOpen = useLayoutStore(
    (state) => state.setBackgroundPickerOpen,
  )
  const paletteKeys =
    typeof navigator !== 'undefined' &&
    /Mac|iPhone|iPad/.test(navigator.platform)
      ? '⌘ K'
      : 'Ctrl K'

  if (!topbarHost) return null

  return createPortal(
    <header className="app-topbar app-glass-surface flex h-14 min-w-0 items-center justify-between gap-4 rounded-lg px-4 sm:px-5">

      {/* Breadcrumb */}
      <div className="flex h-full min-w-0 flex-1 items-center">
        <Breadcrumbs
          title={title}
          projectId={projectId}
          project={project}
          projectLoading={projectsLoading}
          projectError={projectsError}
          onRetryProject={retryProjects}
        />
      </div>

      {/* Actions */}
      <div className="flex h-full shrink-0 items-center gap-2">

        {/* Ask AI */}
        <Tooltip
          content={
            projectId
              ? 'Ask AI about this project'
              : 'Ask AI is available inside a project'
          }
        >
          <Button
            size="sm"
            variant="ghost"
            className="topbar-pill inline-flex h-10 min-h-10 items-center justify-center gap-2 rounded-md border border-glass-line bg-glass px-3 text-muted shadow-sm transition-colors duration-200 hover:bg-glass-hover hover:text-brand-ink"
            data-ai-planning-trigger
            leadingIcon={
              <Bot
                aria-hidden="true"
                className="size-[1.05rem]"
              />
            }
            onClick={() => {
              if (!aiPlanningTab) setAiPlanningTab('chat')
            }}
            disabled={!projectId}
          >
            <span className="hidden sm:inline">Ask AI</span>
            <ChevronRight
              aria-hidden="true"
              className="hidden size-3.5 sm:inline"
            />
          </Button>
        </Tooltip>

        {/* Theme */}
        <Tooltip content="Change appearance">
          <div className="flex size-10 shrink-0 items-center justify-center">
            <ThemeToggle />
          </div>
        </Tooltip>

        <Tooltip content="Customize workspace background">
          <button
            type="button"
            aria-label="Customize workspace background"
            onClick={() => setBackgroundPickerOpen(true)}
            className={topbarControlClass}
          >
            <Palette aria-hidden="true" className="size-4" />
          </button>
        </Tooltip>

        {/* Help */}
        <Tooltip content="Help and keyboard shortcuts">
          <button
            type="button"
            aria-label="Help and keyboard shortcuts"
            onClick={() => setShortcutsOpen(true)}
            className={topbarControlClass}
          >
            <CircleHelp
              aria-hidden="true"
              className="size-4"
            />
          </button>
        </Tooltip>

        {/* Search */}
        <Tooltip content={`Open search (${paletteKeys})`}>
          <button
            type="button"
            aria-label={`Open search (${paletteKeys})`}
            onClick={() => setPaletteOpen(true)}
            className="topbar-action hidden h-10 w-40 shrink-0 items-center gap-2 rounded-md border border-glass-line bg-glass px-3 text-muted shadow-sm transition-colors duration-200 hover:bg-glass-hover hover:text-brand-ink lg:flex xl:w-44"
          >
            <Search
              aria-hidden="true"
              className="size-4 shrink-0"
            />

            <span className="min-w-0 flex-1 truncate text-start text-small">
              Search projects...
            </span>

            <kbd
              dir="ltr"
              className="rounded-md border border-line/70 bg-surface/70 px-1.5 py-0.5 font-mono text-caption"
            >
              {paletteKeys}
            </kbd>
          </button>
        </Tooltip>

        {/* Notifications */}
        <NotificationCenter />

        {/* User */}
        <UserMenu />

      </div>
    </header>,
    topbarHost,
  )
}