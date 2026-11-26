/**
 * Small flat icons, all hand-built inline SVG in the shared style:
 * 2.5–3px strokes, round caps, ink/mute linework, the single accent used
 * for the one detail that matters. Several have a tiny built-in idle motion
 * so the screen never sits completely still.
 */
import { motion } from 'motion/react'
import { colors } from '../../styles/theme'

type IconProps = { size?: number | string; className?: string; animated?: boolean }

const base = (size: number | string = 48) => ({
  width: size,
  height: size,
  fill: 'none',
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
})

/** ✓ — draws itself in. */
export function CheckIcon({ size, className }: IconProps) {
  return (
    <svg viewBox="0 0 48 48" {...base(size)} className={className} aria-hidden>
      <circle cx="24" cy="24" r="21" fill={colors.accentSoft} />
      <motion.path
        d="M14 25 L21 32 L35 17"
        stroke={colors.accent}
        strokeWidth="4"
        initial={{ pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: 0.6, delay: 0.35, ease: 'easeInOut' }}
      />
    </svg>
  )
}

/** → — nudges forward on a loop. */
export function ArrowIcon({ size, className }: IconProps) {
  return (
    <svg viewBox="0 0 48 48" {...base(size)} className={className} aria-hidden>
      <circle cx="24" cy="24" r="21" fill={colors.soft} />
      <motion.g animate={{ x: [0, 3, 0] }} transition={{ duration: 1.6, repeat: Infinity, ease: 'easeInOut' }}>
        <path d="M13 24 H34 M26 16 L34 24 L26 32" stroke={colors.mute} strokeWidth="4" />
      </motion.g>
    </svg>
  )
}

export function BriefcaseIcon({ size, className }: IconProps) {
  return (
    <svg viewBox="0 0 64 64" {...base(size)} className={className} aria-hidden>
      <rect x="8" y="20" width="48" height="34" rx="7" fill={colors.ink} />
      <path d="M24 20 V14 Q24 10 28 10 H36 Q40 10 40 14 V20" stroke={colors.ink} strokeWidth="4" />
      <rect x="8" y="32" width="48" height="4" fill={colors.mute} />
      <rect x="28" y="29" width="8" height="10" rx="2" fill={colors.accent} />
    </svg>
  )
}

/** A single page with text lines — the universal "document" glyph. */
export function DocumentIcon({ size, className, accent = false }: IconProps & { accent?: boolean }) {
  return (
    <svg viewBox="0 0 64 80" {...base(size)} className={className} aria-hidden>
      <path d="M8 6 H42 L56 20 V74 H8 Z" fill="#fff" stroke={colors.ink} strokeWidth="3" />
      <path d="M42 6 V20 H56" stroke={colors.ink} strokeWidth="3" />
      <circle cx="20" cy="22" r="6" fill={accent ? colors.accent : colors.line} />
      <path d="M16 38 H48 M16 48 H44 M16 58 H38" stroke={colors.line} strokeWidth="4" />
    </svg>
  )
}

/** Academia — a mortarboard. */
export function AcademiaIcon({ size, className }: IconProps) {
  return (
    <svg viewBox="0 0 64 64" {...base(size)} className={className} aria-hidden>
      <path d="M18 30 V42 Q32 50 46 42 V30" fill={colors.ink} />
      <path d="M4 24 L32 12 L60 24 L32 36 Z" fill={colors.accent} />
      <motion.g
        animate={{ rotate: [0, 8, 0] }}
        transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
        style={{ transformBox: 'view-box', originX: '32px', originY: '24px' }}
      >
        <path d="M32 24 L52 30 V44" stroke={colors.ink} strokeWidth="2.5" />
        <rect x="49" y="43" width="6" height="8" rx="2" fill="#F5B83D" />
      </motion.g>
    </svg>
  )
}

/** Research — a flask with rising bubbles. */
export function ResearchIcon({ size, className }: IconProps) {
  return (
    <svg viewBox="0 0 64 64" {...base(size)} className={className} aria-hidden>
      <path d="M24 6 H40 M27 6 V24 L12 52 Q10 58 16 58 H48 Q54 58 52 52 L37 24 V6" stroke={colors.ink} strokeWidth="3.5" fill="#fff" />
      <path d="M17 46 H47 L51 53 Q52 56 48 56 H16 Q12 56 13 53 Z" fill={colors.accent} />
      {[0, 1, 2].map((i) => (
        <motion.circle
          key={i}
          cx={26 + i * 6}
          cy="44"
          r={2 + (i % 2)}
          fill={colors.accent}
          animate={{ cy: [44, 26], opacity: [0, 1, 0] }}
          transition={{ duration: 1.8, repeat: Infinity, delay: i * 0.55, ease: 'easeOut' }}
        />
      ))}
    </svg>
  )
}

/** Medicine — a heart with a pulse line. */
export function MedicineIcon({ size, className }: IconProps) {
  return (
    <svg viewBox="0 0 64 64" {...base(size)} className={className} aria-hidden>
      <motion.path
        d="M32 54 C10 40 6 28 10 20 C14 11 26 10 32 20 C38 10 50 11 54 20 C58 28 54 40 32 54 Z"
        fill={colors.accentSoft}
        stroke={colors.ink}
        strokeWidth="3"
        animate={{ scale: [1, 1.06, 1, 1.04, 1] }}
        transition={{ duration: 1.4, repeat: Infinity, ease: 'easeInOut' }}
        style={{ transformBox: 'fill-box', transformOrigin: 'center' }}
      />
      <motion.path
        d="M12 32 H22 L26 24 L32 40 L36 30 H52"
        stroke={colors.accent}
        strokeWidth="3.5"
        initial={{ pathLength: 0 }}
        animate={{ pathLength: [0, 1, 1], opacity: [1, 1, 0] }}
        transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
      />
    </svg>
  )
}

/** "Many countries" — a slowly turning globe (meridians slide). */
export function GlobeIcon({ size, className }: IconProps) {
  return (
    <svg viewBox="0 0 64 64" {...base(size)} className={className} aria-hidden>
      <defs>
        <clipPath id="globe-clip">
          <circle cx="32" cy="32" r="24" />
        </clipPath>
      </defs>
      <circle cx="32" cy="32" r="24" fill="#fff" />
      <g clipPath="url(#globe-clip)">
        <motion.g animate={{ x: [0, 24] }} transition={{ duration: 6, repeat: Infinity, ease: 'linear' }}>
          {[-40, -28, -16, -4, 8, 20, 32, 44, 56].map((x) => (
            <ellipse key={x} cx={x} cy="32" rx="6" ry="24" stroke={colors.line} strokeWidth="2.5" />
          ))}
          {/* continents drift with the meridians */}
          <path d="M-6 22 q8 -6 14 0 q4 6 -2 12 q-6 4 -12 -2 z M18 38 q8 -2 10 6 q-4 8 -10 4 z" fill={colors.accent} opacity="0.85" />
          <path d="M18 22 q8 -6 14 0 q4 6 -2 12 q-6 4 -12 -2 z M42 38 q8 -2 10 6 q-4 8 -10 4 z" fill={colors.accent} opacity="0.85" />
        </motion.g>
        <path d="M8 24 H56 M8 40 H56" stroke={colors.line} strokeWidth="2.5" />
      </g>
      <circle cx="32" cy="32" r="24" stroke={colors.ink} strokeWidth="3" />
    </svg>
  )
}

/** Sparkle star used for small celebratory accents. */
export function Sparkle({ size = 20, className, color = colors.accent }: IconProps & { color?: string }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} className={className} aria-hidden>
      <path d="M12 1 C13 8 16 11 23 12 C16 13 13 16 12 23 C11 16 8 13 1 12 C8 11 11 8 12 1 Z" fill={color} />
    </svg>
  )
}
