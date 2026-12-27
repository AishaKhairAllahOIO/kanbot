import { useEffect, useId, useRef } from 'react'
import type { CSSProperties } from 'react'

interface KanbotLogoProps {
  size?: number
  cropRight?: boolean
  robotOnly?: boolean
  className?: string
  style?: CSSProperties
}

export function KanbotLogo({ size = 160, cropRight = false, robotOnly = false, className = '', style }: KanbotLogoProps) {
  const uid = useId().replace(/:/g, '')
  const svgRef = useRef<SVGSVGElement>(null)
  const vbX = robotOnly ? 76  : 0
  const vbY = robotOnly ? 16  : 0
  const vbW = robotOnly ? 188 : cropRight ? 192 : 340
  const vbH = robotOnly ? 165 : 228
  const height = Math.round((size / vbW) * vbH)

  useEffect(() => {
    const svg = svgRef.current
    if (!svg) return

    const orbitEl       = svg.querySelector<SVGPathElement>(`#${uid}-orbit`)
    const backEl        = svg.querySelector<SVGGElement>(`#${uid}-back-items`)
    const frontEl       = svg.querySelector<SVGGElement>(`#${uid}-front-items`)
    const cutoutLayerEl = svg.querySelector<SVGGElement>(`#${uid}-cutout-layer`)
    if (!orbitEl || !backEl || !frontEl || !cutoutLayerEl) return

    const reduced     = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const totalLength = orbitEl.getTotalLength()
    const startTime   = performance.now()
    const duration    = 6400
    const NS          = 'http://www.w3.org/2000/svg'

    const specs = [
      { href: `#${uid}-folder`,     offset: 0.48, scale: 0.96, radius: 34 },
      { href: `#${uid}-star`,       offset: 0.88, scale: 0.95, radius: 22 },
      { href: `#${uid}-todo`,       offset: 0.04, scale: 0.96, radius: 34 },
      { href: `#${uid}-star-small`, offset: 0.24, scale: 0.92, radius: 18 },
    ]

    type State = (typeof specs)[number] & {
      element: SVGUseElement
      cutout: SVGCircleElement
      wasBehind: boolean | null
    }

    const items: State[] = specs.map((spec) => {
      const element = document.createElementNS(NS, 'use') as SVGUseElement
      element.setAttribute('href', spec.href)
      backEl.appendChild(element)

      const cutout = document.createElementNS(NS, 'circle') as SVGCircleElement
      cutout.setAttribute('r', String(spec.radius))
      cutout.setAttribute('fill', '#000')
      cutoutLayerEl.appendChild(cutout)

      return { ...spec, element, cutout, wasBehind: null }
    })

    let rafId: number
    let alive = true

    function placeItems(now: number) {
      if (!alive || !orbitEl || !backEl || !frontEl) return
      const progress = reduced ? 0 : ((now - startTime) % duration) / duration
      for (const item of items) {
        const t     = (progress + item.offset) % 1
        const point = orbitEl.getPointAtLength(t * totalLength)
        const x     = point.x.toFixed(2)
        const y     = point.y.toFixed(2)
        item.element.setAttribute('transform', `translate(${x},${y}) scale(${item.scale})`)
        item.cutout.setAttribute('cx', x)
        item.cutout.setAttribute('cy', y)
        const isBehind =
          item.wasBehind === null
            ? point.y < 124
            : item.wasBehind ? point.y < 130 : point.y < 118
        if (isBehind !== item.wasBehind) {
          const targetLayer = isBehind ? backEl : frontEl
          targetLayer.appendChild(item.element)
          item.wasBehind = isBehind
        }
        item.element.style.opacity = isBehind ? '0.96' : '1'
      }
      if (!reduced) rafId = requestAnimationFrame(placeItems)
    }

    if (reduced) placeItems(performance.now())
    else rafId = requestAnimationFrame(placeItems)

    return () => {
      alive = false
      cancelAnimationFrame(rafId)
      for (const item of items) {
        item.element.remove()
        item.cutout.remove()
      }
    }
  }, [uid])

  const $ = (name: string) => `${uid}-${name}`

  return (
    <svg
      id={uid}
      ref={svgRef}
      width={size}
      height={height}
      viewBox={`${vbX} ${vbY} ${vbW} ${vbH}`}
      xmlns="http://www.w3.org/2000/svg"
      aria-label="Kanbot"
      role="img"
      className={className}
      style={{ flexShrink: 0, overflow: robotOnly ? 'hidden' : 'visible', ...style }}
    >
      <style>{`
        #${uid} {
          --kb-brand:       var(--brand);
          --kb-ink:         color-mix(in oklab, var(--brand) 32%, #171129);
          --kb-light:       color-mix(in oklab, var(--brand) 68%, #ffffff);
          --kb-mid:         color-mix(in oklab, var(--brand) 84%, #ffffff);
          --kb-hover:       color-mix(in oklab, var(--brand) 88%, #000000);
          --kb-active:      color-mix(in oklab, var(--brand) 78%, #000000);
          --kb-soft:        color-mix(in oklab, var(--brand) 14%, var(--surface));
          --kb-soft-border: color-mix(in oklab, var(--brand) 44%, var(--surface));
          --kb-signal:      #22c55e;
          --kb-gold:        #f5b942;
          --kb-gold-light:  #ffe08a;
        }
        :root[data-theme='dark'] #${uid} {
          --kb-ink:         #19152e;
          --kb-light:       color-mix(in oklab, var(--brand) 74%, #ffffff);
          --kb-mid:         color-mix(in oklab, var(--brand) 88%, #ffffff);
          --kb-hover:       color-mix(in oklab, var(--brand) 88%, #ffffff);
          --kb-active:      color-mix(in oklab, var(--brand) 76%, #ffffff);
          --kb-soft:        color-mix(in oklab, var(--brand) 20%, var(--surface));
          --kb-signal:      #4ade80;
          --kb-gold:        #ffd166;
          --kb-gold-light:  #fff0b8;
        }
        @keyframes kb-ping {
          0%,62%,100% { transform: scale(1); }
          76%          { transform: scale(1.28); }
        }
        @keyframes kb-eyes {
          0%,62%,72%,100% { transform: scaleY(1); }
          66%              { transform: scaleY(0.1); }
          78%,90%          { transform: scaleY(1.12); }
        }
        @keyframes kb-smile {
          0%,58%,100% { transform: scaleX(.94) translateY(0); }
          72%,86%     { transform: scaleX(1.24) translateY(-1px); }
        }
        @keyframes kb-badge {
          0%   { opacity:0; transform:scale(.35); }
          100% { opacity:1; transform:scale(1); }
        }
        @media (prefers-reduced-motion: reduce) {
          #${uid} * { animation: none !important; }
        }
      `}</style>

      <defs>
        <linearGradient id={$('shell')} x1="0" y1="0" x2=".8" y2="1">
          <stop offset="0"   stopColor="var(--kb-light)" />
          <stop offset=".55" stopColor="var(--kb-brand)" />
          <stop offset="1"   stopColor="var(--kb-active)" />
        </linearGradient>

        <linearGradient id={$('visor')} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="color-mix(in oklab, var(--kb-ink) 78%, #ffffff)" />
          <stop offset="1" stopColor="var(--kb-ink)" />
        </linearGradient>

        <linearGradient id={$('gold')} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="var(--kb-gold-light)" />
          <stop offset="1" stopColor="var(--kb-gold)" />
        </linearGradient>

        <filter id={$('glow')} x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation="2.4" result="blur" />
          <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
        </filter>

        <clipPath id={$('back')}>  <rect x="-80" y="-80"  width="520" height="204" /></clipPath>
        <clipPath id={$('front')}> <rect x="-80" y="124"  width="520" height="220" /></clipPath>

        <path id={$('orbit')} d="M170 124m-142 0a142 48-18 1 0 284 0a142 48-18 1 0-284 0" />

        {/* ── Folder ── */}
        <g id={$('folder')}>
          <g transform="translate(-26,-20)">
            <path d="M4 10C4 6.5 6.8 4 10.2 4H21L26 10H43c3.2 0 5.5 2.2 5.5 5.2V34H4Z"
              fill="var(--kb-hover)" stroke="var(--kb-ink)" strokeWidth="2.6" />
            <rect x="10" y="13" width="26" height="14" rx="3"
              fill="var(--surface)" stroke="var(--kb-ink)" strokeWidth="2" />
            <path d="M2 21l42-3 7 21c.6 2.2-.999 4.5-3.4 4.5H7.5C5 43.5 3.2 41.4 3.6 39Z"
              fill="var(--kb-light)" stroke="var(--kb-ink)" strokeWidth="2.6" />
          </g>
        </g>

        {/* ── Todo ── */}
        <g id={$('todo')}>
          <g transform="translate(-22,-26)">
            <rect width="44" height="52" rx="9"
              fill="var(--kb-soft)" stroke="var(--kb-ink)" strokeWidth="2.6" />
            <circle cx="11" cy="13" r="2.3" fill="var(--kb-brand)" />
            <rect x="17" y="11.2" width="19" height="3.6" rx="1.8" fill="var(--kb-brand)" />
            <circle cx="11" cy="22" r="2.3" fill="var(--kb-brand)" />
            <rect x="17" y="20.2" width="19" height="3.6" rx="1.8" fill="var(--kb-brand)" />
            <circle cx="11" cy="31" r="2.3" fill="var(--kb-brand)" />
            <rect x="17" y="29.2" width="16" height="3.6" rx="1.8" fill="var(--kb-brand)" />
            <circle cx="11" cy="40" r="2.3" fill="var(--kb-brand)" />
            <rect x="17" y="38.2" width="13" height="3.6" rx="1.8" fill="var(--kb-brand)" />
            <g style={{ transformBox:'fill-box', transformOrigin:'center',
                        animation:'kb-badge .5s cubic-bezier(.34,1.56,.64,1) .7s both' }}>
              <circle cx="44.5" cy="47.5" r="11.5"
                fill="var(--kb-signal)" stroke="var(--kb-ink)" strokeWidth="2.2" />
              <path d="M39.8 47.8l3.2 3.2 6.6-6.8"
                fill="none" stroke="#ffffff" strokeWidth="2.8" strokeLinecap="round" />
            </g>
          </g>
        </g>

        {/* ── Stars ── */}
        <g id={$('star')}>
          <path d="M0-15C2.5-4.5 4.5-2.5 15 0 4.5 2.5 2.5 4.5 0 15-2.5 4.5-4.5 2.5-15 0-4.5-2.5-2.5-4.5 0-15Z"
            fill={`url(#${$('gold')})`} stroke="var(--kb-ink)" strokeWidth="2.2" />
        </g>
        <g id={$('star-small')}>
          <path d="M0-10.5C1.8-3.2 3.2-1.8 10.5 0C3.2 1.8 1.8 3.2 0 10.5C-1.8 3.2-3.2 1.8-10.5 0C-3.2-1.8-1.8-3.2 0-10.5Z"
            fill={`url(#${$('gold')})`} stroke="var(--kb-ink)" strokeWidth="2" />
        </g>

        {/* ── Cutout mask (circles injected by JS) ── */}
        <mask id={$('cutouts')} maskUnits="userSpaceOnUse" maskContentUnits="userSpaceOnUse">
          <rect x="-120" y="-120" width="600" height="500" fill="#ffffff" />
          <g id={$('cutout-layer')} />
        </mask>
      </defs>

      {/* Back orbit arc */}
      <use href={`#${$('orbit')}`} clipPath={`url(#${$('back')})`} mask={`url(#${$('cutouts')})`}
        fill="none" stroke="var(--kb-soft-border)" strokeWidth="5.5" strokeLinecap="round" />

      <g id={$('back-items')} />

      {/* ── Robot ── */}
      <g>
        {/* neck cap */}
        <path d="M152 67c1-11 35-11 36 0Z"
          fill="var(--kb-hover)" stroke="var(--kb-ink)" strokeWidth="3.2" />
        {/* antenna stem */}
        <line x1="170" y1="58" x2="170" y2="42"
          stroke="var(--kb-hover)" strokeWidth="5.5" strokeLinecap="round" />
        {/* antenna ball */}
        <circle cx="170" cy="34" r="10.5"
          fill={`url(#${$('shell')})`} stroke="var(--kb-ink)" strokeWidth="3.2"
          style={{ transformBox:'fill-box', transformOrigin:'center',
                   animation:'kb-ping 3.6s ease-in-out infinite' }} />
        <ellipse cx="167" cy="31" rx="3.2" ry="2"
          transform="rotate(-25 167 31)" fill="#ffffff" opacity=".65" />
        {/* arms */}
        <rect x="84"  y="99" width="20" height="44" rx="10"
          fill="var(--kb-hover)" stroke="var(--kb-ink)" strokeWidth="3.4" />
        <rect x="236" y="99" width="20" height="44" rx="10"
          fill="var(--kb-hover)" stroke="var(--kb-ink)" strokeWidth="3.4" />
        {/* body */}
        <path d="M100 122c0-42 26-57 70-57s70 15 70 57c0 38-28 51-70 51s-70-13-70-51Z"
          fill={`url(#${$('shell')})`} stroke="var(--kb-ink)" strokeWidth="3.8" />
        <path d="M122 87c9-8 19-10 28-10"
          fill="none" stroke="#ffffff" strokeWidth="6.5" strokeLinecap="round" opacity=".38" />
        {/* visor */}
        <rect x="115" y="87" width="110" height="68" rx="25"
          fill={`url(#${$('visor')})`} stroke="var(--kb-ink)" strokeWidth="3.4" />
        <path d="M190 90L219 90C222 103 211 118 190 124Z" fill="#ffffff" opacity=".06" />
        {/* eyes */}
        <g filter={`url(#${$('glow')})`}
          fill="none"
          stroke="color-mix(in oklab, var(--kb-light) 78%, #ffffff)"
          strokeWidth="5.6" strokeLinecap="round"
          style={{ transformBox:'fill-box', transformOrigin:'center',
                   animation:'kb-eyes 3.6s ease-in-out infinite' }}>
          <path d="M130 118c4-12 21-12 25 0" />
          <path d="M185 118c4-12 21-12 25 0" />
        </g>
        {/* smile */}
        <path d="M152 130c7 18 29 18 36 0-11 4-25 4-36 0Z"
          filter={`url(#${$('glow')})`}
          fill="color-mix(in oklab, var(--kb-light) 72%, #ffffff)"
          style={{ transformBox:'fill-box', transformOrigin:'center',
                   animation:'kb-smile 3.6s cubic-bezier(.34,1.56,.64,1) infinite' }} />
      </g>

      {/* Front orbit arc */}
      <use href={`#${$('orbit')}`} clipPath={`url(#${$('front')})`} mask={`url(#${$('cutouts')})`}
        fill="none" stroke="var(--kb-soft-border)" strokeWidth="5.5" strokeLinecap="round" />

      <g id={$('front-items')} />
    </svg>
  )
}