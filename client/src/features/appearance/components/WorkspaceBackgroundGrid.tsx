import { Check } from 'lucide-react'
import type { Theme } from '@/app/providers/theme'
import type { BackgroundPresetId } from '@/shared/types/workspaceBackground'
import { backgroundPresets } from '../config/backgroundPresets'

interface WorkspaceBackgroundGridProps {
  selectedBackground: BackgroundPresetId | null
  theme: Theme
  onSelect: (background: BackgroundPresetId | null) => void
  className?: string
}

export function WorkspaceBackgroundGrid({
  selectedBackground,
  theme,
  onSelect,
  className = '',
}: WorkspaceBackgroundGridProps) {
  return (
    <div className={`grid gap-3 ${className}`}>
      <button
        type="button"
        aria-label="Use the default workspace background"
        aria-pressed={selectedBackground === null}
        onClick={() => onSelect(null)}
        className={`group rounded-lg border p-2 text-start outline-none transition-colors duration-150 focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-surface ${
          selectedBackground === null
            ? 'border-brand bg-brand-soft/60 shadow-card'
            : 'border-line bg-surface hover:border-brand-soft-line hover:bg-brand-soft/25'
        }`}
      >
        <span className="relative block aspect-[16/10] overflow-hidden rounded-md border border-line bg-canvas">
          <span aria-hidden="true" className="absolute inset-0 bg-canvas" />
          <span aria-hidden="true" className="absolute inset-x-3 top-3 h-2 rounded-full bg-brand/15" />
          <span aria-hidden="true" className="absolute inset-x-3 bottom-3 top-8 rounded-md border border-glass-line bg-glass shadow-sm" />
          {selectedBackground === null && <SelectedMark />}
        </span>
        <span className="mt-2 block px-1 text-center text-small font-semibold text-ink">Default</span>
      </button>

      {backgroundPresets.map((preset) => {
        const selected = selectedBackground === preset.id
        const image = theme === 'dark' ? preset.darkImage : preset.lightImage

        return (
          <button
            key={preset.id}
            type="button"
            aria-label={`Use ${preset.name} background`}
            aria-pressed={selected}
            onClick={() => onSelect(preset.id)}
            className={`group rounded-lg border p-2 text-start outline-none transition-colors duration-150 focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-surface ${
              selected
                ? 'border-brand bg-brand-soft/60 shadow-card'
                : 'border-line bg-surface hover:border-brand-soft-line hover:bg-brand-soft/25'
            }`}
          >
            <span className="relative block aspect-[16/10] overflow-hidden rounded-md border border-line bg-canvas">
              <img
                src={image}
                alt=""
                draggable={false}
                className="size-full object-cover opacity-85 transition-transform duration-300 group-hover:scale-[1.03]"
              />
              <span aria-hidden="true" className="absolute inset-0 bg-canvas/10" />
              {selected && <SelectedMark />}
            </span>
            <span className="mt-2 block px-1 text-center text-small font-semibold text-ink">{preset.name}</span>
          </button>
        )
      })}
    </div>
  )
}

function SelectedMark() {
  return (
    <span
      aria-hidden="true"
      className="absolute right-2 top-2 grid size-6 place-content-center rounded-full bg-brand text-on-brand shadow-card"
    >
      <Check className="size-3.5" />
    </span>
  )
}
