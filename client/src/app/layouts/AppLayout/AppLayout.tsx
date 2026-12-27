import type { CSSProperties } from 'react'
import { Outlet } from 'react-router'
import { useAuth } from '@/app/hooks/useAuth'
import { ProfilePhotoProvider } from '@/features/profile/hooks/ProfilePhotoProvider'
import { useLayoutStore } from './shared/store/layoutStore'
import { TopbarHost } from './topbar/components/TopbarHost'
import { AppOverlays } from './overlays/AppOverlays'
import { Sidebar, TabletSidebar } from './sidebar/Sidebar'
import { BottomNav } from './bottom-nav/BottomNav'
import { FocusTimer } from './focus/FocusTimer'
import { FocusTimerProvider } from './focus/state/FocusTimerProvider'
import { ProfileStatusProvider } from '@/features/profile/hooks/ProfileStatusProvider'
import { useDueReminders } from '@/features/notifications/hooks/useDueReminders'
import { useTheme } from '@/app/providers/theme'
import { backgroundPresets } from '@/features/appearance/config/backgroundPresets'
import { useUiPreferencesStore } from '@/app/stores/uiPreferencesStore'

export function AppLayout() {
  useDueReminders()

  const { user } = useAuth()
  const { theme } = useTheme()

  const isSidebarCollapsed = useLayoutStore(
    (state) => state.isSidebarCollapsed,
  )
  const aiPlanningTab = useLayoutStore((state) => state.aiPlanningTab)

  const selectedBackground = useUiPreferencesStore(
    (state) => state.workspaceBackground,
  )

  const backgroundPreset = backgroundPresets.find(
    (preset) => preset.id === selectedBackground,
  )

  const backgroundImage = backgroundPreset
    ? theme === 'dark'
      ? backgroundPreset.darkImage
      : backgroundPreset.lightImage
    : 'none'

  const layoutStyle = {
    '--sidebar-current': isSidebarCollapsed
      ? '0px'
      : 'var(--sidebar-width)',

    '--workspace-background-image':
      backgroundImage === 'none'
        ? 'none'
        : `url("${backgroundImage}")`,

    '--focus-timer-panel-offset': aiPlanningTab
      ? 'calc(25rem + var(--layout-shell-gap))'
      : '0px',

    // Align the timer with the actual right edge of the content area.
    '--focus-timer-right':
      'calc(var(--layout-shell-frame-inset) + var(--focus-timer-panel-offset))',
  } as CSSProperties

  return (
    <FocusTimerProvider
      key={user?.id ?? 'anonymous'}
      userId={user?.id ?? null}
    >
      <ProfilePhotoProvider
        key={user?.id ?? 'anonymous'}
        userId={user?.id ?? null}
      >
        <ProfileStatusProvider
          key={user?.id ?? 'anonymous'}
          userId={user?.id ?? null}
        >
          <div
            style={layoutStyle}
            className="app-shell-background flex h-dvh min-h-0 flex-col overflow-hidden p-[var(--layout-shell-frame-inset)]"
          >
            <div className="relative flex min-h-0 min-w-0 flex-1 gap-[var(--layout-shell-gap)]">
              <Sidebar collapsed={isSidebarCollapsed} />
              <TabletSidebar />

              <div className="flex min-h-0 min-w-0 flex-1 flex-col gap-[var(--layout-shell-gap)]">
                <TopbarHost />

                <main
                  className={`app-layout-main me-[-var(--layout-shell-frame-inset)] w-[calc(100%+var(--layout-shell-frame-inset))] pe-[calc(var(--layout-shell-frame-inset)-var(--scrollbar-gutter-width))] min-h-0 min-w-0 flex-1 overflow-x-hidden overflow-y-scroll [scrollbar-gutter:stable] overscroll-y-contain pb-[calc(var(--bottom-nav-height)+env(safe-area-inset-bottom))] md:pb-0${
                    aiPlanningTab
                      ? ' lg:pe-[calc(25rem+var(--layout-shell-frame-inset)+var(--layout-shell-gap)-var(--scrollbar-gutter-width))]'
                      : ''
                  }`}
                >
                  <Outlet />
                </main>
              </div>
            </div>

            <BottomNav />
            <AppOverlays />
            <FocusTimer />
          </div>
        </ProfileStatusProvider>
      </ProfilePhotoProvider>
    </FocusTimerProvider>
  )
}