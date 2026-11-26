/**
 * DrawText — a heading that draws itself.
 *
 * Each letter's outline is traced with a pen stroke (stroke-dashoffset),
 * letter after letter, then the ink floods in. Rendered as SVG <text> so it
 * works with any font; the viewBox is measured from the real glyphs once
 * the web fonts are ready, so sizing is exact.
 *
 *   size   CSS length for 1em (e.g. "14vmin"). Few words → big size.
 *   lines  one string per line, centred (or left-aligned with align="start").
 */
import { useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'

export interface DrawTextProps {
  lines: string | string[]
  size: string
  delay?: number
  /** seconds per letter stroke */
  duration?: number
  /** seconds between letters */
  stagger?: number
  color?: string
  stroke?: string
  strokeWidth?: number
  font?: 'display' | 'hand' | 'sans'
  weight?: number
  align?: 'middle' | 'start'
  lineHeight?: number
  className?: string
  style?: CSSProperties
  /** per-line colour overrides */
  lineColors?: (string | undefined)[]
  /** optional SVG drawn on top, in the same coordinate space */
  children?: ReactNode
  label?: string
}

const FONTS = {
  display: "'Fraunces Variable', Georgia, serif",
  hand: "'Caveat Variable', cursive",
  sans: "'Plus Jakarta Sans Variable', sans-serif",
}

export function DrawText({
  lines,
  size,
  delay = 0,
  duration = 1.1,
  stagger = 0.07,
  color = 'currentColor',
  stroke,
  strokeWidth = 1.6,
  font = 'display',
  weight = 700,
  align = 'middle',
  lineHeight = 1.08,
  className = '',
  style,
  lineColors,
  label,
}: DrawTextProps) {
  const list = Array.isArray(lines) ? lines : [lines]
  const svgRef = useRef<SVGSVGElement>(null)
  const [box, setBox] = useState<{ x: number; y: number; w: number; h: number } | null>(null)

  useLayoutEffect(() => {
    let alive = true
    const measure = () => {
      const svg = svgRef.current
      if (!svg || !alive) return
      try {
        const b = svg.getBBox()
        if (b.width > 0) {
          const pad = 6
          setBox({ x: b.x - pad, y: b.y - pad, w: b.width + pad * 2, h: b.height + pad * 2 })
        }
      } catch {
        /* not rendered yet */
      }
    }
    measure()
    document.fonts?.ready.then(measure).catch(() => {})
    const onLoad = () => measure()
    document.fonts?.addEventListener?.('loadingdone', onLoad)
    return () => {
      alive = false
      document.fonts?.removeEventListener?.('loadingdone', onLoad)
    }
  }, [list.join('\n'), font, weight])

  let i = 0
  const text = list.join(' ')

  return (
    <svg
      ref={svgRef}
      role="img"
      aria-label={label ?? text}
      className={`draw-text overflow-visible ${box ? 'ready' : ''} ${className}`}
      viewBox={box ? `${box.x} ${box.y} ${box.w} ${box.h}` : '0 0 100 100'}
      style={{
        height: box ? `calc(${size} * ${(box.h / 100).toFixed(4)})` : size,
        width: box ? `calc(${size} * ${(box.w / 100).toFixed(4)})` : 'auto',
        maxWidth: '100%',
        visibility: box ? 'visible' : 'hidden',
        display: 'block',
        ...style,
      }}
    >
      {list.map((line, li) => (
        <text
          key={li}
          x={0}
          y={li * 100 * lineHeight}
          textAnchor={align}
          fontFamily={FONTS[font]}
          fontWeight={weight}
          fontSize={100}
          fill={lineColors?.[li] ?? color}
          stroke={stroke ?? lineColors?.[li] ?? color}
          strokeWidth={strokeWidth}
          strokeLinejoin="round"
          style={{ whiteSpace: 'pre', fontVariationSettings: font === 'display' ? "'SOFT' 100, 'WONK' 1" : undefined }}
          aria-hidden
        >
          {Array.from(line).map((ch, ci) => {
            const d = delay + i * stagger
            i += ch === ' ' ? 0 : 1
            return (
              <tspan
                key={ci}
                style={
                  {
                    '--d': `${d}s`,
                    '--fd': `${d + duration * 0.75}s`,
                    '--dur': `${duration}s`,
                  } as CSSProperties
                }
              >
                {ch}
              </tspan>
            )
          })}
        </text>
      ))}
    </svg>
  )
}
