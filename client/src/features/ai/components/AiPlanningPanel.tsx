
import { useRef, useState } from 'react'
import * as Dialog from '@radix-ui/react-dialog'
import {
  Bot,
  CalendarDays,
  FileText,
  ListPlus,
  MessageCircle,
  Plus,
  X,
} from 'lucide-react'
import type { AiPlanningTab } from '@/app/layouts/AppLayout/shared/store/layoutStore'
import { EmptyState } from '@/shared/components/EmptyState'
import { Field, SelectInput } from '@/shared/components/Field'
import type { Sprint } from '@/shared/types/api'
import { getErrorMessage } from '@/shared/api/errors'
import { useAiStatus } from '../hooks/useAiStatus'
import { AssistantChatContent } from './AssistantChatContent'
import { AiErrorState } from './AiErrorState'
import { GenerateTodosContent } from './GenerateTodosContent'
import { PlanSprintContent } from './PlanSprintContent'
import { SprintSummaryPanel } from './SprintSummaryPanel'

interface AiPlanningPanelProps {
  open: boolean
  projectId: string
  pageContext: 'backlog' | 'board' | 'other'
  pendingPrompt: {
    id: number
    projectId: string
    content: string
    todoReference?: { todoId: string; key: string }
  } | null
  sprints: Sprint[]
  summarySprint: Sprint | null
  tab: AiPlanningTab
  onTabChange: (tab: AiPlanningTab) => void
  onOpenChange: (open: boolean) => void
  onPromptSent: (id: number) => void
  onOpenTodo: (todoId: string) => void
  onViewBacklog: (todoIds?: string[], sprintId?: string) => void
  onViewSprint: (sprintId: string) => void
}

export function AiPlanningPanel({
  open,
  projectId,
  pageContext,
  pendingPrompt,
  sprints,
  summarySprint,
  tab,
  onTabChange,
  onOpenChange,
  onPromptSent,
  onOpenTodo,
  onViewBacklog,
  onViewSprint,
}: AiPlanningPanelProps) {
  const activeTab = tab
  const showTools =
    activeTab === 'generate' ||
    activeTab === 'plan' ||
    activeTab === 'summarize'

  const [toolsTab, setToolsTab] = useState<'generate' | 'plan' | 'summarize'>(
    showTools ? activeTab : 'generate',
  )

  const effectiveToolsTab = showTools ? activeTab : toolsTab

  const [visitedTabs, setVisitedTabs] = useState<Set<AiPlanningTab>>(
    () => new Set([activeTab]),
  )

  const [summarySelection, setSummarySelection] = useState(() => {
    const sprintId = summarySprint?.id ?? ''
    return { sourceSprintId: sprintId, selectedSprintId: sprintId }
  })

  const summarySprintId =
    summarySelection.sourceSprintId === (summarySprint?.id ?? '')
      ? summarySelection.selectedSprintId
      : summarySprint?.id ?? ''

  const newChatActionRef = useRef<(() => void) | null>(null)

  const statusQuery = useAiStatus()

  const availableSummarySprints = sprints.filter(
    (sprint) => sprint.status !== 'planned',
  )

  const hasActiveSprint = sprints.some(
    (sprint) => sprint.status === 'active',
  )

  const selectedSummarySprint = hasActiveSprint
    ? summarySprint
    : summarySprintId
      ? availableSummarySprints.find(
          (sprint) => sprint.id === summarySprintId,
        ) ?? null
      : null

  const handleTabChange = (nextTab: AiPlanningTab) => {
    if (nextTab !== 'chat') setToolsTab(nextTab)

    setVisitedTabs((visited) =>
      visited.has(nextTab) ? visited : new Set(visited).add(nextTab),
    )

    onTabChange(nextTab)
  }

  return (
    <Dialog.Root modal={false} open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="pointer-events-none fixed inset-0 z-drawer bg-overlay/20 lg:hidden" />

        <Dialog.Content
          data-ai-planning-panel
          onEscapeKeyDown={(event) => event.preventDefault()}
          onInteractOutside={(event) => event.preventDefault()}
          className="app-glass-surface @container fixed inset-x-2 bottom-[var(--layout-shell-frame-inset)] top-[calc(var(--layout-shell-frame-inset)+var(--topbar-height)+var(--layout-shell-gap))] z-drawer flex min-h-0 min-w-0 flex-col overflow-hidden rounded-xl border border-glass-line shadow-modal sm:inset-x-auto sm:right-[var(--layout-shell-frame-inset)] sm:w-[min(25rem,calc(100vw-3rem))]"
        >
          {/* Fixed header */}
          <header className="flex min-h-16 shrink-0 items-center justify-between gap-3 px-4 py-3">
            <div className="flex min-w-0 items-center gap-2">
              <span className="grid size-10 shrink-0 place-content-center rounded-lg border border-brand-soft-line bg-brand-soft text-brand-ink shadow-sm">
                <Bot aria-hidden="true" className="size-5" />
              </span>

              <div className="min-w-0 space-y-0.5">
                <div className="flex flex-wrap items-center gap-2">
                  <Dialog.Title className="font-heading text-subheading font-semibold leading-5 text-ink">
                    AI assistant
                  </Dialog.Title>

                  {statusQuery.data?.mode === 'mock' && (
                    <span className="rounded-xs border border-brand-soft-line bg-brand-soft px-1.5 py-0.5 text-caption text-brand-ink">
                      Mock AI
                    </span>
                  )}

                  {statusQuery.data?.mode === 'ai' &&
                    statusQuery.data.model && (
                      <span
                        title={`AI model: ${statusQuery.data.model}`}
                        aria-label={`AI model: ${statusQuery.data.model}`}
                        className="max-w-48 truncate rounded-xs border border-brand-soft-line bg-brand-soft px-1.5 py-0.5 text-caption text-brand-ink"
                      >
                        {statusQuery.data.model}
                      </span>
                    )}
                </div>

                <div className="flex items-center gap-2">
                  {statusQuery.isPending && (
                    <span className="text-caption text-muted">
                      Checking AI status…
                    </span>
                  )}
                </div>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-1">
              {activeTab === 'chat' && (
                <button
                  type="button"
                  onClick={() => newChatActionRef.current?.()}
                  className="app-glass-control inline-flex min-h-9 items-center gap-1.5 rounded-md px-2.5 text-small font-medium leading-none text-ink"
                >
                  <Plus aria-hidden="true" className="size-4" />
                  <span className="hidden sm:inline">New chat</span>
                </button>
              )}

              <Dialog.Close asChild>
                <button
                  type="button"
                  aria-label="Close AI planning"
                  className="app-glass-control grid size-9 shrink-0 place-content-center rounded-md text-muted"
                >
                  <X aria-hidden="true" className="size-4" />
                </button>
              </Dialog.Close>
            </div>
          </header>

          {/* Fixed main tabs */}
          <div className="shrink-0 px-3 pt-1">
            <div
              role="tablist"
              aria-label="AI assistant tools"
              className="grid grid-cols-2 gap-1 rounded-lg border border-glass-line bg-glass p-1"
            >
              <button
                type="button"
                role="tab"
                aria-selected={!showTools}
                onClick={() => handleTabChange('chat')}
                className={`flex min-h-10 items-center justify-center gap-2 rounded-md text-small transition-colors ${
                  !showTools
                    ? 'bg-brand text-on-brand shadow-sm'
                    : 'text-muted hover:bg-glass-hover hover:text-ink'
                }`}
              >
                <MessageCircle aria-hidden="true" className="size-4" />
                Chat
              </button>

              <button
                type="button"
                role="tab"
                aria-selected={showTools}
                onClick={() => handleTabChange(effectiveToolsTab)}
                className={`flex min-h-10 items-center justify-center gap-2 rounded-md text-small transition-colors ${
                  showTools
                    ? 'bg-brand text-on-brand shadow-sm'
                    : 'text-muted hover:bg-glass-hover hover:text-ink'
                }`}
              >
                <ListPlus aria-hidden="true" className="size-4" />
                Tools
              </button>
            </div>
          </div>

          {/* Fixed status error */}
          {statusQuery.isError && (
            <div className="shrink-0 border-b border-line px-4 py-2">
              <AiErrorState
                message={getErrorMessage(statusQuery.error)}
                onRetry={() => void statusQuery.refetch()}
              />
            </div>
          )}

          {/* Fixed tools navigation */}
          {showTools && (
            <div className="grid shrink-0 grid-cols-3 gap-1.5 px-3 py-2">
              <button
                type="button"
                onClick={() => handleTabChange('generate')}
                className={`flex min-h-16 flex-col items-center justify-center gap-1.5 rounded-lg border px-1 text-caption font-medium transition-colors ${
                  activeTab === 'generate'
                    ? 'border-brand bg-brand text-on-brand shadow-sm'
                    : 'border-glass-line bg-glass text-muted hover:bg-glass-hover hover:text-ink'
                }`}
              >
                <ListPlus aria-hidden="true" className="size-5" />
                <span>Create todos</span>
              </button>

              <button
                type="button"
                onClick={() => handleTabChange('plan')}
                className={`flex min-h-16 flex-col items-center justify-center gap-1.5 rounded-lg border px-1 text-caption font-medium transition-colors ${
                  activeTab === 'plan'
                    ? 'border-brand bg-brand text-on-brand shadow-sm'
                    : 'border-glass-line bg-glass text-muted hover:bg-glass-hover hover:text-ink'
                }`}
              >
                <CalendarDays aria-hidden="true" className="size-5" />
                <span>Plan sprint</span>
              </button>

              <button
                type="button"
                onClick={() => handleTabChange('summarize')}
                className={`flex min-h-16 flex-col items-center justify-center gap-1.5 rounded-lg border px-1 text-caption font-medium transition-colors ${
                  activeTab === 'summarize'
                    ? 'border-brand bg-brand text-on-brand shadow-sm'
                    : 'border-glass-line bg-glass text-muted hover:bg-glass-hover hover:text-ink'
                }`}
              >
                <FileText aria-hidden="true" className="size-5" />
                <span>Summarize</span>
              </button>
            </div>
          )}

          {/* Chat keeps its own available height */}
          <div
            id="ai-planning-chat-panel"
            role="tabpanel"
            aria-labelledby="ai-planning-chat-tab"
            className={
              activeTab === 'chat'
                ? 'flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden'
                : 'hidden'
            }
            hidden={activeTab !== 'chat'}
          >
            {(visitedTabs.has('chat') || activeTab === 'chat') && (
              <AssistantChatContent
                active={open && activeTab === 'chat'}
                projectId={projectId}
                pageContext={pageContext}
                pendingPrompt={pendingPrompt}
                onPromptSent={onPromptSent}
                newChatActionRef={newChatActionRef}
                onOpenTodo={onOpenTodo}
              />
            )}
          </div>

          {/* Generate: only this content area scrolls */}
          <div
            id="ai-planning-generate-panel"
            role="tabpanel"
            aria-labelledby="ai-planning-generate-tab"
            className={
              activeTab === 'generate'
                ? 'min-h-0 min-w-0 flex-1 overflow-y-auto overscroll-contain'
                : 'hidden'
            }
            hidden={activeTab !== 'generate'}
          >
            {(visitedTabs.has('generate') || activeTab === 'generate') && (
              <GenerateTodosContent
                projectId={projectId}
                onViewBacklog={onViewBacklog}
              />
            )}
          </div>

          {/* Plan: only this content area scrolls */}
          <div
            id="ai-planning-plan-panel"
            role="tabpanel"
            aria-labelledby="ai-planning-plan-tab"
            className={
              activeTab === 'plan'
                ? 'min-h-0 min-w-0 flex-1 overflow-y-auto overscroll-contain'
                : 'hidden'
            }
            hidden={activeTab !== 'plan'}
          >
            {(visitedTabs.has('plan') || activeTab === 'plan') && (
              <PlanSprintContent
                projectId={projectId}
                onViewBacklog={(sprintId) =>
                  onViewBacklog(undefined, sprintId)
                }
              />
            )}
          </div>

          {/* Summarize */}
          <div
            id="ai-planning-summarize-panel"
            role="tabpanel"
            aria-labelledby="ai-planning-summarize-tab"
            className={
              activeTab === 'summarize'
                ? 'min-h-0 flex-1 overflow-y-auto overscroll-contain p-4'
                : 'hidden'
            }
            hidden={activeTab !== 'summarize'}
          >
            {(visitedTabs.has('summarize') ||
              activeTab === 'summarize') && (
              <div className="grid content-start gap-3">
                {!hasActiveSprint &&
                  availableSummarySprints.length > 0 && (
                    <Field
                      id="ai-summary-sprint"
                      label="Sprint to summarize"
                    >
                      <SelectInput
                        id="ai-summary-sprint"
                        value={
                          selectedSummarySprint?.id ?? summarySprintId
                        }
                        onChange={(event) => {
                          setSummarySelection({
                            sourceSprintId: summarySprint?.id ?? '',
                            selectedSprintId: event.target.value,
                          })
                          onTabChange('summarize')
                        }}
                      >
                        <option value="">Choose a sprint</option>
                        {availableSummarySprints.map((sprint) => (
                          <option key={sprint.id} value={sprint.id}>
                            {sprint.name}
                          </option>
                        ))}
                      </SelectInput>
                    </Field>
                  )}

                {selectedSummarySprint ? (
                  <SprintSummaryPanel
                    sprintId={selectedSummarySprint.id}
                    summary={selectedSummarySprint.summary}
                    className="min-h-full content-start"
                    onViewSprint={() =>
                      onViewSprint(selectedSummarySprint.id)
                    }
                  />
                ) : (
                  <EmptyState
                    title="No sprint to summarize"
                    description={
                      availableSummarySprints.length
                        ? 'Choose a completed sprint above to generate or view its summary.'
                        : 'Start a sprint before generating an AI summary.'
                    }
                  />
                )}
              </div>
            )}
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
