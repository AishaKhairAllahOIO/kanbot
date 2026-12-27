import lavenderLight    from '@/assets/background/lavender-mist-light.webp'
import lavenderDark     from '@/assets/background/soft-midnight-dark.webp'
import botanicalLight   from '@/assets/background/botanical-lilac-light.webp'
import botanicalDark    from '@/assets/background/dark-botanical-dark.webp'
import auroraLight      from '@/assets/background/purple-aurora-light.webp'
import auroraDark       from '@/assets/background/deep-aurora-dark.webp'
import geometricLight   from '@/assets/background/geometric-violet-light.webp'
import geometricDark    from '@/assets/background/dark-geometric-dark.webp'
import softLight        from '@/assets/background/soft-lavender-light.webp'
import softDark         from '@/assets/background/midnight-mist-dark.webp'

import type { BackgroundPresetId } from '@/shared/types/workspaceBackground'

export interface BackgroundPreset {
  id: BackgroundPresetId
  name: string
  lightImage: string
  darkImage: string
}

export const backgroundPresets: BackgroundPreset[] = [
  { id: 'lavender',   name: 'Lavender Mist',      lightImage: lavenderLight,  darkImage: lavenderDark  },
  { id: 'botanical',  name: 'Botanical Lilac',     lightImage: botanicalLight, darkImage: botanicalDark },
  { id: 'aurora',     name: 'Aurora',              lightImage: auroraLight,    darkImage: auroraDark    },
  { id: 'warm-sand',  name: 'Geometric Violet',    lightImage: geometricLight, darkImage: geometricDark },
  { id: 'midnight',   name: 'Soft Lavender / Midnight', lightImage: softLight, darkImage: softDark     },
]
