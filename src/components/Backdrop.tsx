/**
 * The backdrop behind every slide: a deep-navy night sky with slow,
 * twinkling stars, two soft light pools that drift, and the occasional
 * paper plane gliding across on a dashed trail. It never unmounts, so it
 * keeps moving while sheets fly in and out above it.
 */
import { useMemo } from 'react'
import { motion } from 'motion/react'
import { colors } from '../styles/theme'

export function PaperPlane({ size = 60, color = colors.cream, className = '' }: { size?: number | string; color?: string; className?: string }) {
  return (
    <svg viewBox="0 0 64 48" width={size} className={className} aria-hidden style={{ overflow: 'visible' }}>
      <path d="M2 22 L62 2 L30 46 L24 30 Z" fill={color} stroke={colors.ink} strokeWidth="2" strokeLinejoin="round" />
      <path d="M24 30 L62 2 L34 34" fill="none" stroke={colors.ink} strokeWidth="2" strokeLinejoin="round" />
      <path d="M24 30 L28 40 L34 34" fill={colors.paper2} stroke={colors.ink} strokeWidth="2" strokeLinejoin="round" />
    </svg>
  )
}

export function Backdrop() {
  const stars = useMemo(
    () =>
      Array.from({ length: 90 }, (_, i) => {
        const r = (n: number) => {
          const x = Math.sin(i * 12.9898 + n * 78.233) * 43758.5453
          return x - Math.floor(x)
        }
        return { x: r(1) * 100, y: r(2) * 100, s: 1 + r(3) * 2.2, d: 2 + r(4) * 4, delay: r(5) * 5, o: 0.25 + r(6) * 0.6 }
      }),
    [],
  )

  return (
    <div className="stage" aria-hidden style={{ background: `radial-gradient(ellipse at 30% 20%, ${colors.night2} 0%, ${colors.night} 60%, #090f1a 100%)` }}>
      {/* drifting light pools */}
      <motion.div
        className="absolute rounded-full"
        style={{ width: '70vmax', height: '70vmax', left: '-20vmax', top: '-25vmax', background: 'radial-gradient(circle, rgba(47,93,168,0.35), transparent 65%)' }}
        animate={{ x: ['0vw', '12vw', '0vw'], y: ['0vh', '8vh', '0vh'] }}
        transition={{ duration: 26, repeat: Infinity, ease: 'easeInOut' }}
      />
      <motion.div
        className="absolute rounded-full"
        style={{ width: '60vmax', height: '60vmax', right: '-22vmax', bottom: '-28vmax', background: 'radial-gradient(circle, rgba(232,97,60,0.2), transparent 65%)' }}
        animate={{ x: ['0vw', '-10vw', '0vw'], y: ['0vh', '-6vh', '0vh'] }}
        transition={{ duration: 31, repeat: Infinity, ease: 'easeInOut' }}
      />

      {/* stars */}
      {stars.map((s, i) => (
        <motion.span
          key={i}
          className="absolute rounded-full"
          style={{ left: `${s.x}%`, top: `${s.y}%`, width: s.s, height: s.s, background: colors.cream }}
          animate={{ opacity: [s.o * 0.3, s.o, s.o * 0.3] }}
          transition={{ duration: s.d, repeat: Infinity, delay: s.delay, ease: 'easeInOut' }}
        />
      ))}

      {/* faint dotted grid, like a cutting mat */}
      <div
        className="absolute inset-0 opacity-[0.07]"
        style={{ backgroundImage: `radial-gradient(${colors.cream} 1px, transparent 1.2px)`, backgroundSize: '4.2vmin 4.2vmin' }}
      />

      {/* paper planes crossing now and then */}
      <motion.div
        className="absolute"
        style={{ left: 0, top: 0 }}
        animate={{ x: ['-12vw', '112vw'], y: ['78vh', '12vh'], rotate: [-14, -22] }}
        transition={{ duration: 16, repeat: Infinity, repeatDelay: 9, ease: 'linear', delay: 3 }}
      >
        <PaperPlane size="4.5vmin" />
      </motion.div>
      <motion.div
        className="absolute"
        style={{ left: 0, top: 0, scaleX: -1 }}
        animate={{ x: ['110vw', '-12vw'], y: ['22vh', '58vh'], rotate: [10, 4] }}
        transition={{ duration: 21, repeat: Infinity, repeatDelay: 14, ease: 'linear', delay: 14 }}
      >
        <PaperPlane size="3vmin" color={colors.paper2} />
      </motion.div>
    </div>
  )
}
