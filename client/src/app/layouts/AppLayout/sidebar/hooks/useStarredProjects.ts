import { useCallback, useMemo, useSyncExternalStore } from 'react'
import { favoritesMock } from '@/features/projects/api/favorites.mock'
import { isMockMode } from '@/shared/api/mockMode'

const STORAGE_KEY = 'kanbot:starred-projects'
const listeners = new Set<() => void>()

function load(): string {
  try {
    return localStorage.getItem(STORAGE_KEY) ?? '[]'
  } catch {
    return '[]'
  }
}

let raw = load()

function parse(value: string): string[] {
  try {
    const data: unknown = JSON.parse(value)
    return Array.isArray(data) ? data.filter((item): item is string => typeof item === 'string') : []
  } catch {
    return []
  }
}

function subscribeStorage(listener: () => void) {
  const onStorage = (event: StorageEvent) => {
    if (event.key === STORAGE_KEY || event.key === null) {
      raw = load()
      listener()
    }
  }
  window.addEventListener('storage', onStorage)
  listeners.add(listener)
  return () => {
    window.removeEventListener('storage', onStorage)
    listeners.delete(listener)
  }
}

function getStorageSnapshot() {
  return raw
}

function write(ids: string[]) {
  raw = JSON.stringify(ids)
  try {
    localStorage.setItem(STORAGE_KEY, raw)
  } catch {
    // Storage unavailable: keep the value in memory for this session.
  }
  listeners.forEach((listener) => listener())
}

export function useStarredProjects() {
  const mockSnapshot = useSyncExternalStore(
    favoritesMock.subscribe,
    favoritesMock.getSnapshot,
    favoritesMock.getSnapshot,
  )
  const storageSnapshot = useSyncExternalStore(
    subscribeStorage,
    getStorageSnapshot,
    () => '[]',
  )
  const snapshot = isMockMode ? mockSnapshot : storageSnapshot
  const starredIds = useMemo(() => parse(snapshot), [snapshot])

  const isStarred = useCallback((projectId: string) => starredIds.includes(projectId), [starredIds])
  const toggleStar = useCallback((projectId: string) => {
    if (isMockMode) {
      favoritesMock.toggle(projectId)
      return
    }
    const current = parse(raw)
    write(current.includes(projectId) ? current.filter((id) => id !== projectId) : [...current, projectId])
  }, [])

  return { starredIds, isStarred, toggleStar }
}
