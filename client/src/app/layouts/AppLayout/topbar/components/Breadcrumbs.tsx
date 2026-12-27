
import { AlertCircle, ChevronRight, House } from 'lucide-react'
import { Link, useLocation } from 'react-router'
import { paths } from '@/shared/config/paths'
import type { ProjectWithStats } from '@/shared/types/api'
import { Skeleton } from '@/shared/components/Skeleton'
import { prefetchRoute } from '@/app/providers/router/routeModules'

interface BreadcrumbsProps {
  title: string
  projectId?: string
  project?: ProjectWithStats
  projectLoading?: boolean
  projectError?: boolean
  onRetryProject?: () => void
}

function Separator() {
  return (
    <ChevronRight
      aria-hidden="true"
      className="size-3.5 shrink-0 text-subtle"
    />
  )
}

export function Breadcrumbs({
  title,
  projectId,
  project,
  projectLoading = false,
  projectError = false,
  onRetryProject,
}: BreadcrumbsProps) {
  const { pathname } = useLocation()
  const routeLeaf = pathname.split('/').filter(Boolean).at(-1)

  const currentLabel = projectId
    ? routeLeaf === 'board'
      ? 'Board'
      : routeLeaf === 'sprints'
        ? 'Sprints History'
        : title
    : title

  const linkClass =
    'topbar-action inline-flex h-10 items-center rounded-md px-2 text-muted transition-colors hover:text-brand-ink'

  return (
    <nav aria-label="Breadcrumb" className="flex min-w-0 items-center">
      <ol className="flex min-w-0 items-center gap-1.5 text-small">

        {/* Home */}
        <li className="hidden h-10 shrink-0 items-center sm:flex">
          <Link
            to={paths.projects}
            aria-label="Home"
            className={`${linkClass} gap-2`}
          >
            <House
              aria-hidden="true"
              className="size-4 shrink-0"
            />
            <span>Home</span>
          </Link>
        </li>

        <li className="hidden h-10 shrink-0 items-center sm:flex">
          <Separator />
        </li>

        {/* Projects */}
        {projectId && (
          <>
            <li className="hidden h-10 shrink-0 items-center sm:flex">
              <Link
                to={paths.projects}
                className={linkClass}
              >
                Projects
              </Link>
            </li>

            <li className="hidden h-10 shrink-0 items-center sm:flex">
              <Separator />
            </li>

            {/* Project name */}
            <li className="flex h-10 min-w-0 shrink items-center">
              {projectLoading ? (
                <>
                  <Skeleton className="h-4 w-12 sm:hidden" />
                  <Skeleton className="hidden h-4 w-24 sm:block" />
                </>
              ) : projectError || !project ? (
                <span
                  role="alert"
                  className="inline-flex h-10 items-center gap-1 text-danger"
                >
                  <AlertCircle
                    aria-hidden="true"
                    className="size-3.5 shrink-0"
                  />

                  <span className="sr-only">
                    Project is unavailable.
                  </span>

                  <button
                    type="button"
                    className={`${linkClass} text-danger hover:text-danger`}
                    onClick={onRetryProject}
                    aria-label="Project is unavailable. Try again."
                  >
                    Retry
                  </button>
                </span>
              ) : (
                <Link
                  to={paths.backlog(projectId)}
                  onPointerEnter={() =>
                    prefetchRoute(`/projects/${projectId}/backlog`)
                  }
                  onFocus={() =>
                    prefetchRoute(`/projects/${projectId}/backlog`)
                  }
                  className={`${linkClass} min-w-0`}
                >
                  <span className="truncate sm:hidden">
                    {project.key}
                  </span>
                  <span className="hidden truncate sm:inline">
                    {project.name}
                  </span>
                </Link>
              )}
            </li>

            <li className="hidden h-10 shrink-0 items-center sm:flex">
              <Separator />
            </li>
          </>
        )}

        {/* Current page */}
        <li className="flex h-10 min-w-0 items-center">
          <h1
            aria-current="page"
            className="truncate px-2 font-heading text-body font-semibold text-ink"
          >
            {currentLabel}
          </h1>
        </li>

      </ol>
    </nav>
  )
}