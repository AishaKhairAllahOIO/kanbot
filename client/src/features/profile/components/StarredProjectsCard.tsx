
import { FolderKanban, Star } from 'lucide-react'
import { NavLink } from 'react-router'
import { useCurrentProject } from '@/app/layouts/AppLayout/shared/hooks/useCurrentProject'
import { useStarredProjects } from '@/app/layouts/AppLayout/sidebar/hooks/useStarredProjects'
import { prefetchRoute } from '@/app/providers/router/routeModules'

export function StarredProjectsCard() {
  const { projects } = useCurrentProject()
  const { starredIds } = useStarredProjects()

  const starredProjects = projects.filter((project) =>
    starredIds.includes(project.id),
  )

  return (
    <section
      aria-labelledby="starred-projects-heading"
      className="theme-card grid content-start gap-4 rounded-lg border border-line p-5 sm:p-6"
    >
      <header className="grid gap-1">
        <div className="flex items-center gap-1.5 text-caption font-semibold uppercase tracking-wide text-brand-ink">
          <Star
            aria-hidden="true"
            className="size-4 fill-star text-star"
          />
          Your workspace
        </div>

        <div className="flex items-center justify-between gap-3">
          <h2
            id="starred-projects-heading"
            className="font-heading text-heading font-semibold text-ink"
          >
            Starred projects
          </h2>

          <span className="rounded-full bg-brand-soft px-2.5 py-1 text-caption font-semibold tabular-nums text-brand-ink">
            {starredProjects.length}
          </span>
        </div>

        <p className="text-small text-muted">
          Your favorite projects, ready to pick up where you left off.
        </p>
      </header>

      {starredProjects.length === 0 ? (
        <div className="grid min-h-32 place-content-center justify-items-center gap-2 rounded-md border border-dashed border-line bg-sunken/30 p-4 text-center">
          <span className="grid size-10 place-content-center rounded-full bg-brand-soft text-brand-ink">
            <Star aria-hidden="true" className="size-5" />
          </span>

          <p className="text-small font-medium text-ink">
            No starred projects yet
          </p>

          <p className="max-w-xs text-caption text-muted">
            Star a project to keep it easily accessible here.
          </p>
        </div>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2">
          {starredProjects.map((project) => {
            const path = `/projects/${project.id}/backlog`

            return (
              <NavLink
                key={project.id}
                to={path}
                onPointerEnter={() => prefetchRoute(path)}
                onFocus={() => prefetchRoute(path)}
                className="group flex min-w-0 items-center gap-3 rounded-md border border-line bg-sunken/30 p-3 transition-colors hover:border-brand/40 hover:bg-brand-soft/30 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
              >
                <span className="grid size-10 shrink-0 place-content-center rounded-md bg-brand-soft text-brand-ink transition-colors group-hover:bg-brand/10">
                  <FolderKanban
                    aria-hidden="true"
                    className="size-5"
                  />
                </span>

                <span className="min-w-0 flex-1">
                  <span className="block truncate text-small font-semibold text-ink">
                    {project.name}
                  </span>

                  <span className="mt-0.5 block text-caption text-muted">
                    Open project
                  </span>
                </span>

                <Star
                  aria-hidden="true"
                  className="size-4 shrink-0 fill-star text-star"
                />
              </NavLink>
            )
          })}
        </div>
      )}
    </section>
  )
}
