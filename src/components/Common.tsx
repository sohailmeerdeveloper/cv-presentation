/**
 * Small pieces shared by the paper slides.
 */
import type { CSSProperties, ReactNode } from 'react'
import { motion } from 'motion/react'
import Peep from '../lib/peep'
import { colors, EASE_OUT } from '../styles/theme'
import { SCENE_COUNT } from '../lib/sceneConfig'

/* ------------------------------------------------------- slide header */

export function SlideHeader({ index, presenter, topic }: { index: number; presenter?: string; topic?: string }) {
  return (
    <div className="pointer-events-none absolute inset-x-[4.2vmin] top-[3.6vmin] flex items-center justify-between" style={{ zIndex: 5 }}>
      <motion.div
        className="flex items-center gap-[1.2vmin] font-semibold uppercase text-ink-2"
        style={{ fontSize: 'max(11px, 1.45vmin)', letterSpacing: '0.18em' }}
        initial={{ opacity: 0, x: -30 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.8, delay: 1, ease: EASE_OUT }}
      >
        {presenter && (
          <span className="flex items-center gap-[0.8vmin] rounded-full border border-ink/15 bg-white/60 px-[1.4vmin] py-[0.5vmin]">
            <span className="block h-[1vmin] w-[1vmin] rounded-full" style={{ background: presenter === 'Sohail' ? colors.blue : colors.accent }} />
            {presenter}
          </span>
        )}
        {topic && <span className="text-mute">{topic}</span>}
      </motion.div>
      <motion.div
        className="font-display font-semibold text-ink-2"
        style={{ fontSize: 'max(12px, 1.8vmin)', fontVariantNumeric: 'tabular-nums' }}
        initial={{ opacity: 0, x: 30 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.8, delay: 1.1, ease: EASE_OUT }}
      >
        {String(index + 1).padStart(2, '0')}
        <span className="text-mute"> / {SCENE_COUNT}</span>
      </motion.div>
    </div>
  )
}

/* ------------------------------------------------------------ doodles */

type DoodleKind = 'squiggle' | 'star' | 'ring' | 'plus' | 'arrow' | 'dots'

const doodlePaths: Record<DoodleKind, ReactNode> = {
  squiggle: <path d="M4 30 C 14 6, 24 54, 34 30 S 54 6, 64 30" fill="none" strokeWidth="4" strokeLinecap="round" />,
  star: <path d="M34 4 L40 26 L62 30 L42 40 L46 62 L32 48 L16 60 L22 40 L4 30 L26 26 Z" fill="none" strokeWidth="3.5" strokeLinejoin="round" />,
  ring: <circle cx="34" cy="34" r="24" fill="none" strokeWidth="4" strokeDasharray="6 9" strokeLinecap="round" />,
  plus: <path d="M34 10 V58 M10 34 H58" strokeWidth="5" strokeLinecap="round" />,
  arrow: <path d="M6 50 C 20 20, 40 14, 58 18 M46 8 L58 18 L46 28" fill="none" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />,
  dots: (
    <g>
      {[10, 30, 50].map((x) => [10, 30, 50].map((y) => <circle key={`${x}${y}`} cx={x + 4} cy={y + 4} r="3.5" stroke="none" fill="currentColor" />))}
    </g>
  ),
}

export function Doodle({ kind, x, y, size = '6vmin', color = colors.line, delay = 0, spin = false }: { kind: DoodleKind; x: string; y: string; size?: string; color?: string; delay?: number; spin?: boolean }) {
  return (
    <motion.div
      aria-hidden
      className="pointer-events-none absolute"
      style={{ left: x, top: y, width: size, height: size, color }}
      initial={{ opacity: 0, scale: 0.3 }}
      animate={{ opacity: 1, scale: 1, y: [0, -12, 0], rotate: spin ? [0, 360] : [0, 8, 0] }}
      transition={{
        opacity: { duration: 0.6, delay },
        scale: { duration: 0.8, delay, ease: [0.34, 1.56, 0.64, 1] },
        y: { duration: 5 + (delay % 2), repeat: Infinity, ease: 'easeInOut' },
        rotate: spin ? { duration: 30, repeat: Infinity, ease: 'linear' } : { duration: 7, repeat: Infinity, ease: 'easeInOut' },
      }}
    >
      <svg viewBox="0 0 68 68" className="h-full w-full" stroke="currentColor">
        {doodlePaths[kind]}
      </svg>
    </motion.div>
  )
}

/* --------------------------------------------------------- the people */

type PeepProps = React.ComponentProps<typeof Peep>

/**
 * A hand-drawn person (Open Peeps, CC0) with a gentle idle "breathing"
 * sway so they never look pasted on.
 */
export function Person({
  body = 'ShirtPantsWB',
  face = 'Smile',
  hair = 'Short',
  facialHair = 'None',
  accessory = 'None',
  height = '50vh',
  bust = false,
  flip = false,
  sway = 1,
  style,
  className = '',
  fill = '#ffffff',
}: {
  body?: PeepProps['body']
  face?: PeepProps['face']
  hair?: PeepProps['hair']
  facialHair?: PeepProps['facialHair']
  accessory?: PeepProps['accessory']
  height?: string
  bust?: boolean
  flip?: boolean
  sway?: number
  style?: CSSProperties
  className?: string
  fill?: string
}) {
  const vb = bust ? { x: '0', y: '0', width: '850', height: '1200' } : { x: '-60', y: '0', width: '1400', height: '2700' }
  const aspect = Number(vb.width) / Number(vb.height)
  return (
    <motion.div
      className={`relative ${className}`}
      style={{ height, aspectRatio: String(aspect), transformOrigin: '50% 100%', scaleX: flip ? -1 : 1, ...style }}
      animate={sway ? { rotate: [0, 1.2 * sway, 0, -1.2 * sway, 0], scaleY: [1, 1.012, 1, 1.012, 1] } : undefined}
      transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
    >
      <Peep
        style={{ width: '100%', height: '100%' }}
        body={body}
        face={face}
        hair={hair}
        facialHair={facialHair}
        accessory={accessory}
        strokeColor={colors.ink}
        backgroundColor={fill}
        viewBox={vb}
      />
    </motion.div>
  )
}

/* ------------------------------------------------------ speech bubble */

export function Bubble({ children, delay = 0, tail = 'left', style, className = '', tone = 'white' }: { children: ReactNode; delay?: number; tail?: 'left' | 'right'; style?: CSSProperties; className?: string; tone?: 'white' | 'accent' | 'marker' }) {
  const bg = tone === 'accent' ? colors.accent : tone === 'marker' ? colors.marker : '#fff'
  const fg = tone === 'accent' ? '#fff' : colors.ink
  return (
    <motion.div
      className={`absolute ${className}`}
      style={{ transformOrigin: tail === 'left' ? '12% 110%' : '88% 110%', ...style }}
      initial={{ scale: 0, opacity: 0, rotate: tail === 'left' ? -12 : 12 }}
      animate={{ scale: 1, opacity: 1, rotate: 0 }}
      transition={{ delay, type: 'spring', stiffness: 220, damping: 13 }}
    >
      <motion.div animate={{ y: [0, -6, 0] }} transition={{ duration: 3.4, repeat: Infinity, ease: 'easeInOut', delay: delay + 0.6 }}>
        <div
          className="relative whitespace-nowrap rounded-[2.4vmin] border-[0.4vmin] border-ink px-[2.6vmin] py-[1.4vmin] font-hand font-bold"
          style={{ background: bg, color: fg, fontSize: 'min(5.4vw, 7vh)', lineHeight: 1.05, boxShadow: `0.7vmin 0.7vmin 0 ${colors.ink}` }}
        >
          {children}
          <svg viewBox="0 0 40 30" className="absolute" style={{ [tail]: '14%', bottom: '-2.6vmin', width: '3.6vmin', transform: tail === 'right' ? 'scaleX(-1)' : undefined }} aria-hidden>
            <path d="M2 0 L10 27 L28 0" fill={bg} stroke={colors.ink} strokeWidth="3.4" strokeLinejoin="round" />
            <rect x="0" y="-5" width="34" height="6.4" fill={bg} />
          </svg>
        </div>
      </motion.div>
    </motion.div>
  )
}

/* ----------------------------------------------------------- hand note */

/** A hand-written aside with a drawn arrow, like a teacher's margin note. */
export function HandNote({ children, delay = 0, arrow = 'left', color = colors.accent, style, className = '' }: { children: ReactNode; delay?: number; arrow?: 'left' | 'right' | 'down' | 'none'; color?: string; style?: CSSProperties; className?: string }) {
  const arrowPath =
    arrow === 'left' ? 'M60 10 C 40 4, 20 12, 6 30 M6 30 L8 16 M6 30 L20 28' : arrow === 'right' ? 'M4 10 C 24 4, 44 12, 58 30 M58 30 L56 16 M58 30 L44 28' : 'M30 2 C 22 18, 36 30, 30 52 M30 52 L22 42 M30 52 L38 42'
  return (
    <motion.div
      className={`flex items-center gap-[1vmin] font-hand font-semibold ${className}`}
      style={{ color, fontSize: 'min(3.6vw, 4.6vh)', lineHeight: 1.05, ...style }}
      initial={{ opacity: 0, rotate: -8, y: 20 }}
      animate={{ opacity: 1, rotate: -2, y: 0 }}
      transition={{ duration: 0.8, delay, ease: EASE_OUT }}
    >
      {arrow === 'left' && <ArrowSvg d={arrowPath} delay={delay + 0.3} color={color} />}
      <span>{children}</span>
      {arrow === 'right' && <ArrowSvg d={arrowPath} delay={delay + 0.3} color={color} />}
    </motion.div>
  )
}

function ArrowSvg({ d, delay, color }: { d: string; delay: number; color: string }) {
  return (
    <svg viewBox="0 0 64 56" style={{ width: '6vmin', flex: 'none', overflow: 'visible' }} aria-hidden>
      <motion.path d={d} fill="none" stroke={color} strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.8, delay, ease: 'easeInOut' }} />
    </svg>
  )
}

/* -------------------------------------------------- icon in a circle */

export function IconBadge({ children, color = colors.accent, soft = colors.accentSoft, size = '9vmin', delay = 0 }: { children: ReactNode; color?: string; soft?: string; size?: string; delay?: number }) {
  return (
    <motion.div
      className="flex flex-none items-center justify-center rounded-full border-[0.35vmin]"
      style={{ width: size, height: size, background: soft, borderColor: color, color, boxShadow: `0.5vmin 0.5vmin 0 ${color}` }}
      initial={{ scale: 0, rotate: -40 }}
      animate={{ scale: 1, rotate: 0 }}
      transition={{ delay, type: 'spring', stiffness: 240, damping: 14 }}
    >
      {children}
    </motion.div>
  )
}
