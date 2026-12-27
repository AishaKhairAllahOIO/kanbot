import { useMemo, useState } from 'react'
import { getErrorMessage } from '../../../shared/api/errors'
import type { ProjectWithStats } from '../../../shared/types/api'
import { Button } from '../../../shared/components/Button'
import { EmptyState } from '../../../shared/components/EmptyState'
import { Skeleton } from '../../../shared/components/Skeleton'
import { useDocumentTitle } from '../../../shared/hooks/useDocumentTitle'
import { useDebouncedValue } from '../../../shared/hooks/useDebouncedValue'
import { Topbar } from '@/app/layouts'
import { useProjects } from '../hooks/useProjects'
import { useProjectActions } from '../hooks/useProjectActions'
import { ProjectCard } from '../components/ProjectCard'
import { ProjectsEmptyState } from '../components/ProjectsEmptyState'
import { ProjectsToolbar } from '../components/ProjectsToolbar'

const emptyProjects: ProjectWithStats[] = []

export function ProjectsPage() {
  useDocumentTitle('Projects')
  const projectsQuery = useProjects()
  const projectActions = useProjectActions()
  const [search, setSearch] = useState('')
  const debouncedSearch = useDebouncedValue(search)
  const projects = projectsQuery.data?.projects ?? emptyProjects
  const filteredProjects = useMemo(() => {
    const query = debouncedSearch.trim().toLocaleLowerCase()
    if (!query) return projects
    return projects.filter((project) =>
      [project.name, project.key, project.description].some((value) => value.toLocaleLowerCase().includes(query)),
    )
  }, [projects, debouncedSearch])

  return (
    <section>
      <Topbar title="Projects" />

      <div className="projects-page-content grid gap-5 pb-8">
        <ProjectsToolbar search={search} onSearchChange={setSearch} onCreate={projectActions.openCreate} />

        {projectsQuery.isLoading ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3" role="status" aria-label="Loading projects">
            {Array.from({ length: 3 }, (_, index) => (
              <article key={index} className="project-card theme-card flex min-h-[15.5rem] flex-col p-4 sm:p-5">
                <div className="flex items-start gap-3">
                  <Skeleton className="size-11 shrink-0 rounded-full" />
                  <div className="grid min-w-0 flex-1 gap-2">
                    <Skeleton className="h-4 w-3/4" />
                    <Skeleton className="h-4 w-12" />
                  </div>
                  <div className="flex shrink-0 gap-1">
                    <Skeleton className="size-8" />
                    <Skeleton className="size-8" />
                    <Skeleton className="size-8" />
                  </div>
                </div>
                <div className="mt-3 grid min-h-10 content-start gap-1">
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-4 w-2/3" />
                </div>
                <div className="mt-auto grid gap-2 pt-3">
                  <div className="flex items-center justify-between gap-2">
                    <Skeleton className="h-3 w-20" />
                    <Skeleton className="h-3 w-24" />
                  </div>
                  <Skeleton className="h-9 w-full" />
                </div>
              </article>
            ))}
          </div>
        ) : projectsQuery.isError ? (
          <EmptyState
            title="Projects could not be loaded"
            description={getErrorMessage(projectsQuery.error)}
            error
            action={<Button onClick={() => void projectsQuery.refetch()}>Try again</Button>}
          />
        ) : projects.length === 0 ? (
          <ProjectsEmptyState onCreate={projectActions.openCreate} />
        ) : filteredProjects.length === 0 ? (
          <EmptyState
            title="No matching projects"
            description="Try another name, key, or description."
          />
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {filteredProjects.map((project) => (
              <ProjectCard
                key={project.id}
                project={project}
                onUpdate={(body) => projectActions.mutations.update.mutateAsync({ projectId: project.id, body })}
                onEdit={() => projectActions.openEdit(project)}
                onDelete={() => projectActions.openDelete(project)}
                onPrefetchEditor={projectActions.prefetchProjectEditorDialog}
              />
            ))}
            <button
              type="button"
              onClick={projectActions.openCreate}
              onPointerEnter={projectActions.prefetchProjectEditorDialog}
              onFocus={projectActions.prefetchProjectEditorDialog}
              className="new-project-card app-glass-control flex min-h-[15.5rem] flex-col items-center justify-center gap-2 rounded-lg border border-dashed border-brand-soft-line text-body font-medium text-muted transition-[color,background-color,border-color,box-shadow,transform] duration-base hover:border-brand hover:text-brand-ink"
            >
              <span aria-hidden="true" className="grid size-14 place-content-center rounded-full bg-brand-soft text-3xl font-light text-brand-ink">+</span>
              <span className="font-heading text-body font-semibold text-ink">New project</span>
              <span className="max-w-44 text-center text-small font-normal text-muted">Start a new project and bring your ideas to life!</span>
            </button>
          </div>
        )}
      </div>

      {projectActions.dialogs}
    </section>
  )
}
