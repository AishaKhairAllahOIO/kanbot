import { FolderPlus, Search } from 'lucide-react'
import { Button } from '../../../shared/components/Button'

interface ProjectsToolbarProps {
  search: string
  onSearchChange: (value: string) => void
  onCreate: () => void
}

export function ProjectsToolbar({ search, onSearchChange, onCreate }: ProjectsToolbarProps) {
  return (
    <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0">
        <h2 className="ms-2 font-heading text-[2rem] leading-tight font-semibold tracking-tight text-ink">Your projects</h2>
      </div>
      <div className="flex min-w-0 flex-col gap-2 sm:flex-row sm:items-center">
        <label className="group relative mx-1 block min-w-0 sm:w-64 lg:w-64">
          <Search aria-hidden="true" className="pointer-events-none absolute start-3 top-1/2 z-10 size-4 -translate-y-1/2 text-brand-ink transition-transform duration-fast group-hover:scale-[1.06] motion-reduce:transition-none motion-reduce:group-hover:scale-100" />
          <input
            data-shortcut-search
            type="search"
            value={search}
            onChange={(event) => onSearchChange(event.currentTarget.value)}
            placeholder="Search in projects..."
            aria-label="Search projects"
            className="app-glass-control h-10 w-full rounded-md ps-9 pe-9 text-body text-ink placeholder:text-muted"
          />
          <kbd dir="ltr" className="pointer-events-none absolute end-2 top-1/2 -translate-y-1/2 rounded-md border border-line/70 bg-surface/70 px-1.5 py-0.5 font-mono text-caption text-muted">/</kbd>
        </label>
        <Button
          variant="primary"
          size="sm"
          className="min-h-10 shrink-0 rounded-md px-4 shadow-sm"
          leadingIcon={<FolderPlus aria-hidden="true" className="size-4" />}
          onClick={onCreate}
        >
          New project
        </Button>
      </div>
    </div>
  )
}
