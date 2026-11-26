/**
 * Mark — hand-drawn annotations around inline text, drawn in with a pen:
 *
 *   highlight  a felt-tip marker swipe behind the words
 *   underline  a wobbly double-pass underline
 *   circle     a loose loop around the words
 *   box        a scratchy rectangle
 *   strike     a quick cross-out
 *
 * The SVG is sized in real pixels (ResizeObserver reads layout size, which
 * ignores the sheet's 3D transforms), so strokes stay crisp at any scale.
 */
import { useLayoutEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { motion } from 'motion/react'
import { colors } from '../styles/theme'

type MarkType = 'highlight' | 'underline' | 'circle' | 'box' | 'strike'

/** Deterministic jitter so a mark looks the same on every render. */
const rng = (seed: number) => () => {
  seed = (seed * 16807) % 2147483647
  return (seed / 2147483647) * 2 - 1
}

function roughPaths(type: MarkType, w: number, h: number, seed: number): string[] {
  const r = rng(seed + Math.round(w) * 7 + Math.round(h))
  const j = (a: number) => r() * a
  switch (type) {
    case 'underline': {
      const y = h + h * 0.08
      return [
        `M ${-w * 0.02} ${y + j(2)} C ${w * 0.3} ${y + j(4)}, ${w * 0.6} ${y + 3 + j(3)}, ${w * 1.02} ${y - 2 + j(3)}`,
        `M ${w * 0.04} ${y + 6 + j(2)} C ${w * 0.35} ${y + 3 + j(3)}, ${w * 0.7} ${y + 8 + j(3)}, ${w * 0.96} ${y + 4 + j(2)}`,
      ]
    }
    case 'strike': {
      const y = h * 0.55
      return [`M ${-w * 0.03} ${y + j(3)} Q ${w * 0.5} ${y - 4 + j(3)} ${w * 1.03} ${y + j(3)}`]
    }
    case 'circle': {
      const cx = w / 2
      const cy = h / 2
      const rx = w / 2 + Math.max(14, w * 0.08)
      const ry = h / 2 + Math.max(10, h * 0.25)
      const pts: string[] = []
      const steps = 28
      const start = -2.2
      for (let k = 0; k <= steps + 3; k++) {
        const a = start + (k / steps) * Math.PI * 2
        const wob = 1 + j(0.035) + (k / steps) * 0.05
        pts.push(`${(cx + Math.cos(a) * rx * wob).toFixed(1)} ${(cy + Math.sin(a) * ry * wob).toFixed(1)}`)
      }
      return [`M ${pts[0]} ` + pts.slice(1).map((p) => `L ${p}`).join(' ')]
    }
    case 'box': {
      const p = 8
      return [
        `M ${-p + j(3)} ${-p + j(3)} L ${w + p + j(3)} ${-p + j(3)} L ${w + p + j(3)} ${h + p + j(3)} L ${-p + j(3)} ${h + p + j(3)} Z`,
        `M ${-p + 2 + j(3)} ${-p + 3 + j(3)} L ${w + p - 2 + j(3)} ${-p + 1 + j(3)} L ${w + p - 1 + j(3)} ${h + p - 2 + j(3)} L ${-p + 1 + j(3)} ${h + p - 1 + j(3)} Z`,
      ]
    }
    default:
      return []
  }
}

export function Mark({
  children,
  type = 'highlight',
  color,
  delay = 0,
  duration = 0.7,
  strokeWidth = 4,
  seed = 3,
  className = '',
}: {
  children: ReactNode
  type?: MarkType
  color?: string
  delay?: number
  duration?: number
  strokeWidth?: number
  seed?: number
  className?: string
}) {
  const ref = useRef<HTMLSpanElement>(null)
  const [size, setSize] = useState<{ w: number; h: number } | null>(null)

  useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    const ro = new ResizeObserver(() => setSize({ w: el.offsetWidth, h: el.offsetHeight }))
    ro.observe(el)
    setSize({ w: el.offsetWidth, h: el.offsetHeight })
    return () => ro.disconnect()
  }, [])

  const paths = useMemo(() => (size ? roughPaths(type, size.w, size.h, seed) : []), [type, size, seed])
  const tone = color ?? (type === 'highlight' ? colors.marker : colors.accent)

  if (type === 'highlight') {
    return (
      <span ref={ref} className={`relative inline-block ${className}`} style={{ isolation: 'isolate' }}>
        <motion.span
          aria-hidden
          className="absolute"
          style={{
            left: '-0.12em',
            right: '-0.12em',
            top: '0.12em',
            bottom: '0.02em',
            background: tone,
            opacity: 0.85,
            borderRadius: '0.25em 0.6em 0.3em 0.7em / 0.6em 0.3em 0.7em 0.35em',
            transformOrigin: 'left center',
            zIndex: -1,
            rotate: -1.2,
          }}
          initial={{ scaleX: 0 }}
          animate={{ scaleX: 1 }}
          transition={{ duration, delay, ease: [0.6, 0, 0.3, 1] }}
        />
        {children}
      </span>
    )
  }

  return (
    <span ref={ref} className={`relative inline-block ${className}`}>
      {children}
      {size && (
        <svg
          aria-hidden
          className="pointer-events-none absolute left-0 top-0 overflow-visible"
          width={size.w}
          height={size.h}
          viewBox={`0 0 ${size.w} ${size.h}`}
        >
          {paths.map((d, i) => (
            <motion.path
              key={i}
              d={d}
              fill="none"
              stroke={tone}
              strokeWidth={i === 0 ? strokeWidth : strokeWidth * 0.6}
              strokeLinecap="round"
              strokeLinejoin="round"
              initial={{ pathLength: 0, opacity: 0 }}
              animate={{ pathLength: 1, opacity: 1 }}
              transition={{
                pathLength: { duration: duration * (i === 0 ? 1 : 0.7), delay: delay + i * duration * 0.8, ease: 'easeInOut' },
                opacity: { duration: 0.01, delay: delay + i * duration * 0.8 },
              }}
            />
          ))}
        </svg>
      )}
    </span>
  )
}
