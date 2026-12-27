
import type { ReactNode } from 'react'
import { createPortal } from 'react-dom'
import * as DropdownMenu from '@radix-ui/react-dropdown-menu'
import { Bot, ChevronRight, CircleHelp, MoreHorizontal, Moon, Palette, Search, Sun } from 'lucide-react'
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
import { useTheme } from '@/app/providers/theme'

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
  const { theme, setTheme } = useTheme()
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
            className="topbar-pill hidden h-10 min-h-10 items-center justify-center gap-2 rounded-md border border-glass-line bg-glass px-3 text-muted shadow-sm transition-colors duration-200 hover:bg-glass-hover hover:text-brand-ink sm:inline-flex"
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
          <div className="hidden size-10 shrink-0 items-center justify-center md:flex">
            <ThemeToggle />
          </div>
        </Tooltip>

        <Tooltip content="Customize workspace background">
          <button
            type="button"
            aria-label="Customize workspace background"
            onClick={() => setBackgroundPickerOpen(true)}
            className={`hidden ${topbarControlClass} sm:grid`}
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
            className={`hidden ${topbarControlClass} md:grid`}
          >
            <CircleHelp
              aria-hidden="true"
              className="size-4"
            />
          </button>
        </Tooltip>

        <DropdownMenu.Root>
          <DropdownMenu.Trigger asChild>
            <button
              type="button"
              aria-label="Open topbar menu"
              className={`lg:hidden ${topbarControlClass}`}
            >
              <MoreHorizontal aria-hidden="true" className="size-4" />
            </button>
          </DropdownMenu.Trigger>
          <DropdownMenu.Portal>
            <DropdownMenu.Content
              align="end"
              sideOffset={8}
              className="z-popover min-w-56 rounded-md border border-line bg-surface p-1 shadow-pop"
            >
              <DropdownMenu.Item
                onSelect={() => setPaletteOpen(true)}
                className="flex min-h-10 cursor-pointer items-center gap-2 rounded-sm px-3 text-small text-ink outline-none hover:bg-sunken focus:bg-sunken"
              >
                <Search aria-hidden="true" className="size-4" />
                Search
                <kbd dir="ltr" className="ms-auto text-caption text-muted">
                  {paletteKeys}
                </kbd>
              </DropdownMenu.Item>
              <DropdownMenu.Item
                onSelect={() =>
                  setTheme(theme === 'dark' ? 'light' : 'dark')
                }
                className="flex min-h-10 cursor-pointer items-center gap-2 rounded-sm px-3 text-small text-ink outline-none hover:bg-sunken focus:bg-sunken"
              >
                {theme === 'dark' ? (
                  <Sun aria-hidden="true" className="size-4" />
                ) : (
                  <Moon aria-hidden="true" className="size-4" />
                )}
                Switch to {theme === 'dark' ? 'light' : 'dark'} mode
              </DropdownMenu.Item>
              <DropdownMenu.Item
                onSelect={() => setBackgroundPickerOpen(true)}
                className="flex min-h-10 cursor-pointer items-center gap-2 rounded-sm px-3 text-small text-ink outline-none hover:bg-sunken focus:bg-sunken"
              >
                <Palette aria-hidden="true" className="size-4" />
                Workspace background
              </DropdownMenu.Item>
              <DropdownMenu.Item
                onSelect={() => setShortcutsOpen(true)}
                className="flex min-h-10 cursor-pointer items-center gap-2 rounded-sm px-3 text-small text-ink outline-none hover:bg-sunken focus:bg-sunken"
              >
                <CircleHelp aria-hidden="true" className="size-4" />
                Keyboard shortcuts
              </DropdownMenu.Item>
            </DropdownMenu.Content>
          </DropdownMenu.Portal>
        </DropdownMenu.Root>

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