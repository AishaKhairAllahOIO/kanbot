
import { Folder, Layers, Pencil, Play, Trash2 } from 'lucide-react'
import { Link } from 'react-router'
import { prefetchRoute } from '@/app/providers/router/routeModules'
import type { ProjectWithStats, UpdateProjectRequest } from '../../../shared/types/api'
import { useStarredProjects } from '@/app/layouts'
import { InlineProjectField } from './InlineProjectField'
import { ProjectReminderToggle } from '@/features/notifications/components/ProjectReminderToggle'
import { StarToggleButton } from '@/shared/components/StarToggleButton'

interface ProjectCardProps {
  project: ProjectWithStats
  onUpdate: (body: UpdateProjectRequest) => Promise<unknown>
  onEdit: () => void
  onDelete: () => void
  onPrefetchEditor: () => void
}

export function ProjectCard({
  project,
  onUpdate,
  onEdit,
  onDelete,
  onPrefetchEditor,
}: ProjectCardProps) {
  const activeSprint = project.stats.activeSprint
  const { isStarred, toggleStar } = useStarredProjects()
  const starred = isStarred(project.id)

  function saveField(
    field: keyof Pick<UpdateProjectRequest, 'name' | 'key' | 'description'>,
    value: string,
  ) {
    if (field === 'name') return onUpdate({ name: value })
    if (field === 'key') return onUpdate({ key: value })
    return onUpdate({ description: value })
  }

  return (
    <article className="project-card theme-card theme-card-interactive group flex min-h-[15.5rem] flex-col p-4 transition-transform duration-200 hover:-translate-y-0.5 sm:p-5">
      <div className="flex items-start gap-3">
        <span className="grid size-11 shrink-0 place-content-center rounded-xl bg-brand-soft text-brand-ink transition-transform duration-200 group-hover:scale-105">
          <Folder aria-hidden="true" className="size-5" />
        </span>

        <div className="min-w-0 flex-1">
          <h3 className="min-w-0 truncate font-heading text-body font-semibold text-ink">
            <InlineProjectField
              projectId={project.id}
              projectName={project.name}
              field="name"
              label="Project name"
              value={project.name}
              displayClassName="truncate font-heading text-body font-semibold text-ink"
              onSave={(value) => saveField('name', value)}
            />
          </h3>

          <div className="mt-1.5">
            <InlineProjectField
              projectId={project.id}
              projectName={project.name}
              field="key"
              label="Project key"
              value={project.key}
              displayClassName="rounded-full bg-brand-soft px-2.5 py-1 font-mono text-key font-medium text-brand-ink"
              onSave={(value) => saveField('key', value)}
            />
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-0.5">
          <StarToggleButton
            isStarred={starred}
            onToggle={() => toggleStar(project.id)}
            itemName={project.name}
          />

          <ProjectReminderToggle
            projectId={project.id}
            projectName={project.name}
          />

          <button
            type="button"
            aria-label={`Edit ${project.name}`}
            onClick={onEdit}
            onPointerEnter={onPrefetchEditor}
            onFocus={onPrefetchEditor}
            className="grid size-9 place-content-center rounded-md text-muted transition-colors hover:bg-sunken hover:text-brand-ink"
          >
            <Pencil aria-hidden="true" className="size-4" />
          </button>

          <button
            type="button"
            aria-label={`Delete ${project.name}`}
            onClick={onDelete}
            className="grid size-9 place-content-center rounded-md text-muted transition-colors hover:bg-danger/10 hover:text-danger"
          >
            <Trash2 aria-hidden="true" className="size-4" />
          </button>
        </div>
      </div>

      <div className="mt-4 min-h-10 text-small text-muted">
        <InlineProjectField
          projectId={project.id}
          projectName={project.name}
          field="description"
          label="Project description"
          value={project.description}
          emptyText="No description"
          displayClassName="line-clamp-2 w-full text-small leading-relaxed text-muted"
          multiline
          onSave={(value) => saveField('description', value)}
        />
      </div>

      <div className="mt-auto pt-3">
        <div className="flex min-w-0 items-center justify-between gap-2 text-caption text-muted">
          <span className="inline-flex items-center gap-1.5">
            <Layers
              aria-hidden="true"
              className="size-4 text-brand-ink"
            />
            {project.stats.backlogCount} backlog
          </span>

          {activeSprint ? (
            <Link
              to={`/projects/${project.id}/board`}
              onPointerEnter={() =>
                prefetchRoute(`/projects/${project.id}/board`)
              }
              onFocus={() =>
                prefetchRoute(`/projects/${project.id}/board`)
              }
              className="inline-flex min-w-0 max-w-[60%] items-center gap-1.5 text-ink transition-colors hover:text-brand-ink"
            >
              <span className="size-2 shrink-0 rounded-full bg-signal" />
              <span className="truncate">{activeSprint.name} active</span>
            </Link>
          ) : (
            <span className="inline-flex min-w-0 items-center gap-1.5 truncate">
              <span className="size-2 shrink-0 rounded-full bg-subtle/50" />
              <span className="truncate">No active sprint</span>
            </span>
          )}
        </div>

        <Link
          to={`/projects/${project.id}/backlog`}
          onPointerEnter={() =>
            prefetchRoute(`/projects/${project.id}/backlog`)
          }
          onFocus={() =>
            prefetchRoute(`/projects/${project.id}/backlog`)
          }
          className="mt-3 flex min-h-10 items-center justify-center gap-2 rounded-md border border-glass-line bg-glass text-small font-semibold text-brand-ink shadow-sm backdrop-blur-xl transition-all duration-200 hover:border-brand/40 hover:bg-glass-hover hover:shadow-md"
        >
          <Play
            aria-hidden="true"
            className="size-3.5 fill-current"
          />
          Open project
        </Link>
      </div>
    </article>
  )
}
