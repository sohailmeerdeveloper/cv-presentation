/**
 * Scene 14 — Thank You (closing).
 *
 * "Thank You!" rises in, then a confident underline flourish plays the
 * line-draw motif (0.8 s). Both presenters (the same <Character />, two
 * outfits) wave goodbye on a loop, a little confetti drifts down, and the
 * ambient glow from the title keeps drifting — this is the resting scene
 * for Q&A. Next is a graceful no-op here; Back still works.
 */
import { useMemo } from 'react'
import { motion } from 'motion/react'
import { Character } from '../components/Character'
import { Glow } from '../components/Ambient'
import { Sparkle } from '../components/illustrations/Icons'
import { colors, fadeRise } from '../styles/theme'

function Confetti() {
  const bits = useMemo(
    () =>
      Array.from({ length: 22 }, (_, i) => ({
        id: i,
        left: (i * 37) % 100,
        size: 6 + ((i * 7) % 8),
        delay: (i * 0.53) % 6,
        dur: 7 + ((i * 3) % 5),
        color: i % 3 === 0 ? colors.accent : i % 3 === 1 ? colors.mute : '#F5B83D',
        round: i % 2 === 0,
      })),
    [],
  )
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
      {bits.map((b) => (
        <motion.span
          key={b.id}
          className="absolute block"
          style={{
            left: `${b.left}%`,
            top: -20,
            width: b.size,
            height: b.round ? b.size : b.size * 0.45,
            borderRadius: b.round ? '50%' : 2,
            background: b.color,
            opacity: 0.55,
          }}
          animate={{ y: ['0vh', '110vh'], rotate: [0, 360], x: [0, 20, -10, 0] }}
          transition={{ duration: b.dur, repeat: Infinity, delay: b.delay, ease: 'linear' }}
        />
      ))}
    </div>
  )
}

export function Scene14ThankYou() {
  return (
    <div className="stage">
      <Glow />
      <Confetti />

      <div className="absolute inset-0 flex flex-col items-center justify-center pb-[18vh]">
        <div className="relative">
          <motion.h1 variants={fadeRise} initial="hidden" animate="show" exit="exit" className="heading text-display text-ink">
            Thank You!
          </motion.h1>
          {/* underline flourish — the line-draw motif, 0.8 s */}
          <svg viewBox="0 0 600 60" className="absolute left-[2%] w-[96%] overflow-visible" style={{ top: '100%', marginTop: '0.4vh' }} aria-hidden>
            <motion.path
              d="M 10 38 C 150 12, 330 14, 470 26 S 580 40, 590 22"
              fill="none"
              stroke={colors.accent}
              strokeWidth="7"
              strokeLinecap="round"
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.8, ease: 'easeInOut', delay: 0.55 }}
            />
          </svg>
          {[
            { x: '-6%', y: '-10%', d: 1.4, s: 26 },
            { x: '100%', y: '-4%', d: 1.6, s: 20 },
            { x: '94%', y: '78%', d: 1.8, s: 16 },
          ].map((sp, i) => (
            <motion.div
              key={i}
              className="absolute"
              style={{ left: sp.x, top: sp.y }}
              initial={{ scale: 0, rotate: -30 }}
              animate={{ scale: [0, 1.2, 1, 0.8, 1], rotate: [0, 90, 180] }}
              transition={{ delay: sp.d, duration: 3, repeat: Infinity, repeatDelay: 1 }}
            >
              <Sparkle size={sp.s} color={i === 1 ? '#F5B83D' : colors.accent} />
            </motion.div>
          ))}
        </div>
        <motion.p variants={fadeRise} custom={1.2} initial="hidden" animate="show" exit="exit" className="mt-[5vh] font-semibold text-subtitle text-mute">
          Questions?
        </motion.p>
      </div>

      {/* the two presenters say goodbye */}
      {[
        { side: 'left', outfit: colors.ink, hair: colors.hair, style: 'crop' as const, every: 5.2, delay: 1.2, name: 'Sohail' },
        { side: 'right', outfit: colors.accent, hair: '#4B3426', style: 'swoop' as const, every: 6.1, delay: 2.0, name: 'Asim' },
      ].map((p, i) => (
        <motion.div
          key={p.name}
          className="absolute bottom-[-2vh]"
          style={{ height: '34vh', aspectRatio: '340 / 400', [p.side]: '7vw' }}
          variants={fadeRise}
          custom={0.9 + i * 0.15}
          initial="hidden"
          animate="show"
          exit="exit"
        >
          <Character
            outfit={p.outfit}
            hair={p.hair}
            hairStyle={p.style}
            waveKey={1}
            waveDelay={p.delay}
            waveEvery={p.every}
            className="h-full w-full"
            title={`${p.name} waving goodbye`}
          />
        </motion.div>
      ))}
    </div>
  )
}
