/**
 * Ambient motion pieces reused across scenes so the screen is never fully
 * still: the drifting accent glow, slowly floating outline shapes, a dotted
 * grid that breathes, and the line-draw motif.
 */
import { useMemo, useRef } from 'react'
import { motion, useAnimationFrame } from 'motion/react'
import { colors, motionTokens } from '../styles/theme'

/* ---------------------------------------------------------------- Glow */

/** A soft radial accent glow drifting very slowly (8–12 s loops). */
export function Glow({ className = '', size = '70vmin', opacity = 0.16 }: { className?: string; size?: string; opacity?: number }) {
  return (
    <motion.div
      aria-hidden
      className={`pointer-events-none absolute left-1/2 top-1/2 rounded-full ${className}`}
      style={{
        width: size,
        height: size,
        marginLeft: `calc(${size} / -2)`,
        marginTop: `calc(${size} / -2)`,
        background: `radial-gradient(circle, ${colors.accent} 0%, transparent 65%)`,
        opacity,
        filter: 'blur(20px)',
      }}
      animate={{ x: ['-6vw', '5vw', '-2vw', '-6vw'], y: ['-4vh', '3vh', '6vh', '-4vh'] }}
      transition={{ duration: 11, repeat: Infinity, ease: 'easeInOut' }}
    />
  )
}

/* ------------------------------------------------------ FloatingShapes */

type Shape = 'circle' | 'plus' | 'square' | 'ring' | 'dot'

interface FloatSpec {
  shape: Shape
  /** position in % of the stage */
  x: number
  y: number
  size: number
  color?: string
}

const DEFAULT_SHAPES: FloatSpec[] = [
  { shape: 'ring', x: 8, y: 18, size: 34 },
  { shape: 'plus', x: 90, y: 14, size: 22 },
  { shape: 'dot', x: 84, y: 78, size: 12, color: colors.accent },
  { shape: 'square', x: 6, y: 82, size: 20 },
  { shape: 'circle', x: 94, y: 48, size: 10 },
  { shape: 'plus', x: 18, y: 54, size: 16 },
]

function ShapeGlyph({ shape, size, color }: { shape: Shape; size: number; color: string }) {
  const s = size
  switch (shape) {
    case 'ring':
      return <circle cx={s / 2} cy={s / 2} r={s / 2 - 2} fill="none" stroke={color} strokeWidth="2.5" />
    case 'circle':
    case 'dot':
      return <circle cx={s / 2} cy={s / 2} r={s / 2} fill={color} />
    case 'square':
      return <rect x="2" y="2" width={s - 4} height={s - 4} rx="4" fill="none" stroke={color} strokeWidth="2.5" />
    case 'plus':
      return <path d={`M${s / 2} 2 V${s - 2} M2 ${s / 2} H${s - 2}`} stroke={color} strokeWidth="2.5" strokeLinecap="round" />
  }
}

/**
 * Decorative outline shapes that bob and rotate on slow, de-synchronised
 * loops. Muted, low opacity: present but never competing with content.
 */
export function FloatingShapes({ shapes = DEFAULT_SHAPES, opacity = 0.5 }: { shapes?: FloatSpec[]; opacity?: number }) {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0" style={{ opacity }}>
      {shapes.map((sp, i) => (
        <motion.svg
          key={i}
          width={sp.size}
          height={sp.size}
          viewBox={`0 0 ${sp.size} ${sp.size}`}
          className="absolute"
          style={{ left: `${sp.x}%`, top: `${sp.y}%` }}
          initial={{ opacity: 0, scale: 0.4 }}
          animate={{
            opacity: 1,
            scale: 1,
            y: [0, -14, 0],
            rotate: sp.shape === 'plus' || sp.shape === 'square' ? [0, 90, 0] : 0,
          }}
          transition={{
            opacity: { duration: 0.8, delay: 0.3 + i * 0.08 },
            scale: { duration: 0.8, delay: 0.3 + i * 0.08 },
            y: { duration: 5 + (i % 3) * 1.3, repeat: Infinity, ease: 'easeInOut', delay: i * 0.4 },
            rotate: { duration: 12 + i * 2, repeat: Infinity, ease: 'easeInOut' },
          }}
        >
          <ShapeGlyph shape={sp.shape} size={sp.size} color={sp.color ?? colors.mute} />
        </motion.svg>
      ))}
    </div>
  )
}

/* ------------------------------------------------------------ DotGrid */

/** A faint dotted grid whose dots ripple in brightness, like a quiet pulse. */
export function DotGrid({ className = '', cols = 7, rows = 5, gap = 22 }: { className?: string; cols?: number; rows?: number; gap?: number }) {
  const dots = useMemo(
    () => Array.from({ length: cols * rows }, (_, i) => ({ c: i % cols, r: Math.floor(i / cols) })),
    [cols, rows],
  )
  return (
    <svg
      aria-hidden
      className={`pointer-events-none absolute ${className}`}
      width={cols * gap}
      height={rows * gap}
      viewBox={`0 0 ${cols * gap} ${rows * gap}`}
    >
      {dots.map(({ c, r }) => (
        <motion.circle
          key={`${c}-${r}`}
          cx={c * gap + gap / 2}
          cy={r * gap + gap / 2}
          r="2.2"
          fill={colors.mute}
          animate={{ opacity: [0.15, 0.6, 0.15] }}
          transition={{ duration: 3, repeat: Infinity, delay: (c + r) * 0.18, ease: 'easeInOut' }}
        />
      ))}
    </svg>
  )
}

/* ------------------------------------------------------------ DrawLine */

interface DrawLineProps {
  /** SVG path in a 0–1000 × 0–1000 box (stretched to the parent). */
  d: string
  delay?: number
  duration?: number
  className?: string
  strokeWidth?: number
  onDone?: () => void
  preserve?: 'none' | 'xMidYMid meet'
}

/**
 * The line-draw motif: an accent stroke animating pathLength 0 → 1 over
 * 1.1 s easeInOut, then holding. Pair it with <PulseDot /> so the line
 * visibly "stops somewhere" on purpose.
 */
export function DrawLine({
  d,
  delay = 0,
  duration = motionTokens.lineDraw.duration,
  className = 'absolute inset-0 h-full w-full',
  strokeWidth = 4,
  onDone,
  preserve = 'none',
}: DrawLineProps) {
  return (
    <svg aria-hidden viewBox="0 0 1000 1000" preserveAspectRatio={preserve} className={`pointer-events-none ${className}`}>
      <motion.path
        d={d}
        fill="none"
        stroke={colors.accent}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        initial={{ pathLength: 0, opacity: 1 }}
        animate={{ pathLength: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration, ease: motionTokens.lineDraw.ease, delay }}
        onAnimationComplete={onDone}
      />
    </svg>
  )
}

/**
 * A softly pulsing halo around a point — used for the line's end-dot so
 * the "stop" keeps breathing. Positioned in % of the parent.
 */
export function PulseDot({ x, y, delay = 0 }: { x: string; y: string; delay?: number }) {
  return (
    <div aria-hidden className="pointer-events-none absolute" style={{ left: x, top: y }}>
      <motion.span
        className="absolute block rounded-full bg-accent"
        style={{ width: 12, height: 12, marginLeft: -6, marginTop: -6 }}
        initial={{ scale: 0 }}
        animate={{ scale: [0, 1.3, 1] }}
        transition={{ duration: 0.4, delay }}
      />
      <motion.span
        className="absolute block rounded-full border-2 border-accent"
        style={{ width: 12, height: 12, marginLeft: -6, marginTop: -6 }}
        initial={{ scale: 1, opacity: 0 }}
        animate={{ scale: [1, 3.2], opacity: [0.6, 0] }}
        transition={{ duration: 1.8, repeat: Infinity, delay: delay + 0.3, ease: 'easeOut' }}
      />
    </div>
  )
}

/* -------------------------------------------------------- PathTraveler */

/**
 * Draws a path (pathLength 0 → 1) and moves a marker along its tip, then
 * keeps a small "traveller" dot looping along the finished path forever.
 * Coordinates are the SVG's own viewBox (keep aspect with `meet`).
 */
export function PathTraveler({
  d,
  viewBox,
  delay = 0,
  duration = motionTokens.lineDraw.duration,
  strokeWidth = 3,
  dashed = false,
  loop = true,
  loopDuration = 6,
  tip,
  className = '',
  children,
}: {
  d: string
  viewBox: string
  delay?: number
  duration?: number
  strokeWidth?: number
  dashed?: boolean
  loop?: boolean
  loopDuration?: number
  /** Element drawn at the moving tip while drawing (e.g. a pencil), in viewBox units around (0,0). */
  tip?: React.ReactNode
  className?: string
  children?: React.ReactNode
}) {
  const pathRef = useRef<SVGPathElement>(null)
  const tipRef = useRef<SVGGElement>(null)
  const travRef = useRef<SVGCircleElement>(null)
  const start = useRef<number | null>(null)

  useAnimationFrame((t) => {
    const path = pathRef.current
    if (!path) return
    if (start.current === null) start.current = t
    const elapsed = (t - start.current) / 1000 - delay
    const len = path.getTotalLength()
    // Tip follows the drawing progress with the same easeInOut curve.
    const raw = Math.min(1, Math.max(0, elapsed / duration))
    const eased = raw < 0.5 ? 2 * raw * raw : 1 - Math.pow(-2 * raw + 2, 2) / 2
    if (tipRef.current) {
      const pt = path.getPointAtLength(eased * len)
      tipRef.current.setAttribute('transform', `translate(${pt.x} ${pt.y})`)
      tipRef.current.style.opacity = elapsed < 0 ? '0' : raw >= 1 ? String(Math.max(0, 1 - (elapsed - duration) * 2.5)) : '1'
    }
    if (travRef.current) {
      const after = elapsed - duration - 0.4
      if (!loop || after < 0) {
        travRef.current.style.opacity = '0'
      } else {
        const f = (after % loopDuration) / loopDuration
        const pt = path.getPointAtLength(f * len)
        travRef.current.setAttribute('cx', String(pt.x))
        travRef.current.setAttribute('cy', String(pt.y))
        travRef.current.style.opacity = String(Math.sin(f * Math.PI))
      }
    }
  })

  return (
    <svg aria-hidden viewBox={viewBox} className={`pointer-events-none overflow-visible ${className}`}>
      {dashed && <path d={d} fill="none" stroke={colors.line} strokeWidth={strokeWidth} strokeDasharray="2 10" strokeLinecap="round" />}
      <motion.path
        ref={pathRef}
        d={d}
        fill="none"
        stroke={colors.accent}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        initial={{ pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration, ease: 'easeInOut', delay }}
      />
      {children}
      <circle ref={travRef} r={strokeWidth * 2.2} fill={colors.accent} style={{ opacity: 0 }} />
      {tip && (
        <g ref={tipRef} style={{ opacity: 0 }}>
          {tip}
        </g>
      )}
    </svg>
  )
}
