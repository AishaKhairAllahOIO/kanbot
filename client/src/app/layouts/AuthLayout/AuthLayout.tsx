
import type { CSSProperties } from 'react'
import { AuthFlipCard } from '@/features/auth/components/AuthFlipCard'
import { KanbotLogo } from '@/shared/components/KanbotLogo'
import { useTheme } from '@/app/providers/theme'
import { backgroundPresets } from '@/features/appearance/config/backgroundPresets'
import { useUiPreferencesStore } from '@/app/stores/uiPreferencesStore'

export function AuthLayout() {
  const { theme } = useTheme()
  const selectedBackground = useUiPreferencesStore(
    (state) => state.workspaceBackground,
  )

  const presetId = selectedBackground ?? 'lavender'
  const preset = backgroundPresets.find((p) => p.id === presetId)

  const backgroundImage = preset
    ? theme === 'dark'
      ? preset.darkImage
      : preset.lightImage
    : 'none'

  const layoutStyle = {
    '--workspace-background-image':
      backgroundImage === 'none' ? 'none' : `url("${backgroundImage}")`,
  } as CSSProperties

  return (
    <main
      style={layoutStyle}
      className="app-shell-background flex h-full min-h-0 flex-col items-center justify-center overflow-y-auto px-4 py-8"
    >
      <div className="flex w-full max-w-md flex-col items-center gap-5">
        <header className="flex w-full items-center justify-center gap-3">
          <KanbotLogo size={145} className="shrink-0" />

          <div className="flex min-w-0 flex-col items-start gap-1">
            <h1
              className="font-heading text-[2rem] font-extrabold leading-none tracking-tight"
              style={{
                background:
                  'linear-gradient(115deg, var(--brand) 0%, var(--brand-mid) 52%, var(--brand-active) 100%)',
                WebkitBackgroundClip: 'text',
                backgroundClip: 'text',
                color: 'transparent',
              }}
            >
              Kanbot
            </h1>

            <p className="text-small font-semibold tracking-wide text-brand">
              Plan · Track · Achieve
            </p>
          </div>
        </header>

        <div className="auth-flip-scene w-full">
          <AuthFlipCard />
        </div>
      </div>
    </main>
  )
}