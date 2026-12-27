import { Topbar } from '@/app/layouts/AppLayout/topbar/Topbar'
import { Skeleton } from './Skeleton'

export type RouteLoadingKind = 'profile' | 'projects' | 'backlog' | 'board' | 'sprints'

export function RouteLoadingSkeleton({
  kind,
  title,
}: {
  kind: RouteLoadingKind
  title: string
}) {
  return (
    <>
      <Topbar title={title} />
      <main className="pb-10" role="status" aria-label={`Loading ${title}`}>
        {kind === 'projects' ? <ProjectsSkeleton /> : null}
        {kind === 'backlog' ? <BacklogSkeleton /> : null}
        {kind === 'board' ? <BoardSkeleton /> : null}
        {kind === 'sprints' ? <SprintsSkeleton /> : null}
        {kind === 'profile' ? <ProfileSkeleton /> : null}
      </main>
    </>
  )
}

function ProjectsSkeleton() {
  return (
    <div className="grid gap-5">
      <div className="flex items-center justify-between">
        <Skeleton className="h-8 w-40" />
        <Skeleton className="h-10 w-56" />
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }, (_, index) => (
          <div key={index} className="theme-card grid min-h-[15.5rem] content-between gap-4 p-5">
            <div className="flex items-start gap-3">
              <Skeleton className="size-10 shrink-0" />
              <div className="grid flex-1 gap-2">
                <Skeleton className="h-4 w-3/4" />
                <Skeleton className="h-4 w-12" />
              </div>
              <div className="flex gap-1">
                <Skeleton className="size-8" />
                <Skeleton className="size-8" />
              </div>
            </div>
            <div className="grid gap-2">
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-9 w-full" />
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

function BacklogSkeleton() {
  return (
    <div className="grid gap-5">
      <div className="flex h-10 items-center gap-3">
        <Skeleton className="h-10 w-64" />
        <Skeleton className="h-10 w-24" />
        <Skeleton className="ml-auto h-10 w-32" />
        <Skeleton className="h-10 w-28" />
      </div>
      {Array.from({ length: 3 }, (_, index) => (
        <div key={index} className="theme-card overflow-hidden">
          <div className="flex h-12 items-center gap-3 border-b border-line px-3">
            <Skeleton className="size-6" />
            <Skeleton className="h-4 w-32" />
            <Skeleton className="h-5 w-16 rounded-full" />
            <Skeleton className="ml-auto h-5 w-20" />
          </div>
          <div className="grid gap-1 py-2">
            {Array.from({ length: 4 }, (_, row) => (
              <div key={row} className="flex h-11 items-center gap-3 px-3">
                <Skeleton className="size-4" />
                <Skeleton className="h-3 w-12" />
                <Skeleton className="h-4 flex-1" />
                <Skeleton className="h-6 w-16 rounded-full" />
                <Skeleton className="h-6 w-20 rounded-full" />
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  )
}

function BoardSkeleton() {
  return (
    <div className="grid gap-5">
      <div className="theme-card grid gap-3 p-4">
        <Skeleton className="h-6 w-48" />
        <Skeleton className="h-4 w-72 max-w-full" />
        <Skeleton className="h-9 w-36" />
        <Skeleton className="h-2 w-full rounded-full" />
      </div>
      <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }, (_, column) => (
          <div key={column} className="theme-card grid content-start gap-2 p-2">
            <div className="flex h-10 items-center gap-2 px-1">
              <Skeleton className="size-2 rounded-full" />
              <Skeleton className="h-4 w-24" />
              <Skeleton className="ml-auto size-5 rounded-full" />
            </div>
            {Array.from({ length: column === 0 ? 4 : 3 }, (_, card) => (
              <div key={card} className="theme-card grid gap-3 p-3">
                <Skeleton className="h-4 w-1/2" />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-5 w-20 rounded-full" />
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  )
}

function SprintsSkeleton() {
  return (
    <div className="grid gap-5 lg:grid-cols-[1fr_1.5fr]">
      <div className="grid content-start gap-3">
        {Array.from({ length: 4 }, (_, index) => (
          <div key={index} className="theme-card grid gap-3 p-4">
            <div className="flex items-center justify-between">
              <Skeleton className="h-4 w-28" />
              <Skeleton className="h-5 w-16 rounded-full" />
            </div>
            <Skeleton className="h-3 w-24" />
            <Skeleton className="h-1 w-full rounded-full" />
          </div>
        ))}
      </div>
      <div className="theme-card grid gap-5 p-5">
        <div className="grid gap-2">
          <Skeleton className="h-7 w-48" />
          <Skeleton className="h-4 w-64 max-w-full" />
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {Array.from({ length: 4 }, (_, index) => (
            <Skeleton key={index} className="h-20 w-full" />
          ))}
        </div>
        <Skeleton className="h-40 w-full" />
      </div>
    </div>
  )
}

function ProfileSkeleton() {
  return (
    <div className="mx-auto grid w-full max-w-4xl gap-6">
      <div className="theme-card flex items-center gap-6 p-6">
        <Skeleton className="size-28 shrink-0 rounded-full sm:size-36" />
        <div className="grid flex-1 gap-3">
          <Skeleton className="h-3 w-28" />
          <Skeleton className="h-7 w-64 max-w-full" />
          <Skeleton className="h-4 w-48 max-w-full" />
          <Skeleton className="h-10 w-36" />
        </div>
      </div>
      <div className="theme-card grid gap-4 p-6">
        <Skeleton className="h-5 w-40" />
        <div className="grid grid-cols-7 gap-3">
          {Array.from({ length: 7 }, (_, index) => (
            <Skeleton key={index} className="aspect-square w-full" />
          ))}
        </div>
      </div>
    </div>
  )
}
