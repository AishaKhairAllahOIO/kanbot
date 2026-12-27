import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'
import type { BackgroundPresetId } from '@/shared/types/workspaceBackground'

interface UiPreferencesState {
  collapsedSections: Record<string, boolean>
  workspaceBackground: BackgroundPresetId | null
  toggleCollapsed: (key: string, defaultCollapsed?: boolean) => void
  setCollapsed: (key: string, collapsed: boolean) => void
  setWorkspaceBackground: (background: BackgroundPresetId | null) => void
}

export const useUiPreferencesStore = create<UiPreferencesState>()(
  persist(
    (set) => ({
      collapsedSections: {},
      workspaceBackground: null,
      toggleCollapsed: (key, defaultCollapsed = false) =>
        set((state) => ({
          collapsedSections: {
            ...state.collapsedSections,
            [key]: !(state.collapsedSections[key] ?? defaultCollapsed),
          },
        })),
      setCollapsed: (key, collapsed) =>
        set((state) => ({
          collapsedSections: {
            ...state.collapsedSections,
            [key]: collapsed,
          },
        })),
      setWorkspaceBackground: (workspaceBackground) => set({ workspaceBackground }),
    }),
    {
      name: 'kanbot:ui-preferences',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        collapsedSections: state.collapsedSections,
        workspaceBackground: state.workspaceBackground,
      }),
    },
  ),
)
