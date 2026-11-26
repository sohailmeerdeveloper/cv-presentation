/**
 * The "world" the camera dives into through the letter O:
 *   Starfield  — generated white dots on near-black, twinkling
 *   Landscape  — rolling hills, drifting clouds, a sun, a few birds
 *   Signpost   — the big board that reads "CV (Curriculum Vitae)"
 *
 * All flat inline SVG. Layers expose a `drift` flag for the slow idle
 * parallax used once the camera has landed (Scene 2).
 */
import { useMemo } from 'react'
import { motion, AnimatePresence } from 'motion/react'
import { colors, fadeRise } from '../../styles/theme'

/* ----------------------------------------------------------- Starfield */

/** Deterministic pseudo-random so stars don't jump between renders. */
const seeded = (seed: number) => () => {
  seed = (seed * 16807) % 2147483647
  return (seed - 1) / 2147483646
}

export function Starfield() {
  const stars = useMemo(() => {
    const rnd = seeded(7)
    return Array.from({ length: 220 }, (_, i) => ({
      id: i,
      x: rnd() * 1600,
      y: rnd() * 900,
      r: rnd() < 0.08 ? 2.2 : 0.6 + rnd() * 1.1,
      twinkle: rnd() < 0.3,
      delay: rnd() * 4,
    }))
  }, [])
  return (
    <svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 h-full w-full" aria-hidden>
      <rect width="1600" height="900" fill={colors.space} />
      {stars.map((s) =>
        s.twinkle ? (
          <motion.circle
            key={s.id}
            cx={s.x}
            cy={s.y}
            r={s.r}
            fill="#fff"
            animate={{ opacity: [0.25, 1, 0.25] }}
            transition={{ duration: 2.4, repeat: Infinity, delay: s.delay }}
          />
        ) : (
          <circle key={s.id} cx={s.x} cy={s.y} r={s.r} fill="#fff" opacity={0.7} />
        ),
      )}
    </svg>
  )
}

/* ---------------------------------------------------------- Landscape */

function Cloud({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path
        d="M0 40 Q0 18 24 18 Q32 0 56 4 Q76 -4 88 16 Q112 14 114 34 Q118 46 100 46 L10 46 Q0 46 0 40 Z"
        fill="#fff"
        opacity="0.95"
      />
    </g>
  )
}

function Bird({ delay, y, dur }: { delay: number; y: number; dur: number }) {
  return (
    <motion.g
      initial={{ x: -80 }}
      animate={{ x: 1700 }}
      transition={{ duration: dur, repeat: Infinity, delay, ease: 'linear' }}
    >
      <motion.path
        d={`M0 ${y} q8 -8 16 0 q8 -8 16 0`}
        fill="none"
        stroke={colors.ink}
        strokeWidth="2.5"
        strokeLinecap="round"
        animate={{ scaleY: [1, -0.6, 1] }}
        transition={{ duration: 0.5, repeat: Infinity, ease: 'easeInOut' }}
        style={{ transformBox: 'fill-box', transformOrigin: 'center' }}
      />
    </motion.g>
  )
}

/**
 * Hills + sky dressing. `drift` turns on the slow idle parallax: far layers
 * move less than near ones, each on its own long loop.
 */
export function Landscape({ drift = false }: { drift?: boolean }) {
  const loop = (dx: number, dur: number) =>
    drift
      ? { animate: { x: [0, dx, 0] }, transition: { duration: dur, repeat: Infinity, ease: 'easeInOut' as const } }
      : {}
  return (
    <svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMax slice" className="absolute inset-0 h-full w-full" aria-hidden>
      {/* sun with a breathing halo */}
      <motion.circle
        cx="1240"
        cy="250"
        r="120"
        fill="#FFE7C2"
        animate={{ r: [110, 130, 110], opacity: [0.5, 0.8, 0.5] }}
        transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
      />
      <circle cx="1240" cy="250" r="64" fill="#FFD08A" />

      {/* clouds drift across on very long loops */}
      <motion.g animate={{ x: [0, 120, 0] }} transition={{ duration: 40, repeat: Infinity, ease: 'easeInOut' }}>
        <Cloud x={180} y={150} s={1.2} />
        <Cloud x={980} y={110} s={0.8} />
      </motion.g>
      <motion.g animate={{ x: [0, -90, 0] }} transition={{ duration: 52, repeat: Infinity, ease: 'easeInOut' }}>
        <Cloud x={620} y={220} s={0.7} />
        <Cloud x={1380} y={330} s={0.9} />
      </motion.g>

      <Bird delay={1} y={200} dur={26} />
      <Bird delay={9} y={260} dur={32} />
      <Bird delay={4} y={170} dur={38} />

      {/* far hills */}
      <motion.path {...loop(-14, 18)} d="M-60 640 Q200 520 480 600 T1000 580 T1700 560 V900 H-60 Z" fill="#CFD8F5" />
      {/* middle hills */}
      <motion.path {...loop(22, 14)} d="M-60 700 Q260 600 560 690 T1120 660 T1700 690 V900 H-60 Z" fill="#AEBDF0" />
      {/* near hill */}
      <motion.path {...loop(-30, 11)} d="M-80 790 Q380 690 820 770 T1700 760 V900 H-80 Z" fill="#7F96EA" />
      {/* tiny trees on the middle ridge */}
      {[260, 330, 1180, 1250, 1300].map((x, i) => (
        <motion.g
          key={x}
          animate={{ rotate: [0, 2, 0, -2, 0] }}
          transition={{ duration: 5 + i, repeat: Infinity, ease: 'easeInOut' }}
          style={{ transformBox: 'fill-box', originX: 0.5, originY: 1 }}
        >
          <rect x={x - 3} y={650 + (i % 2) * 14} width="6" height="22" fill={colors.pants} />
          <circle cx={x} cy={640 + (i % 2) * 14} r={18 - (i % 2) * 4} fill="#5D78E3" />
        </motion.g>
      ))}
    </svg>
  )
}

/* ------------------------------------------------------------ Signpost */

/**
 * The CV sign. The board itself is always drawn; the lettering appears via
 * the standard entrance once `showText` is true (after the zoom settles).
 */
export function Signpost({ showText }: { showText: boolean }) {
  return (
    <div className="relative flex flex-col items-center" style={{ width: 'min(46vw, 64vh)' }}>
      {/* board */}
      <div className="relative w-full" style={{ aspectRatio: '1.6 / 1' }}>
        <svg viewBox="0 0 400 250" className="absolute inset-0 h-full w-full" aria-hidden>
          <rect x="10" y="14" width="380" height="226" rx="22" fill={colors.ink} opacity="0.18" />
          <rect x="0" y="0" width="380" height="226" rx="22" fill="#fff" stroke={colors.ink} strokeWidth="6" />
          {/* nails */}
          {[
            [22, 22],
            [358, 22],
            [22, 204],
            [358, 204],
          ].map(([x, y]) => (
            <circle key={`${x}-${y}`} cx={x} cy={y} r="5" fill={colors.mute} />
          ))}
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center" style={{ paddingRight: '5%', paddingBottom: '5%' }}>
          <AnimatePresence>
            {showText && (
              <motion.div key="sign-text" className="flex flex-col items-center" initial="hidden" animate="show" exit="exit">
                <motion.span
                  variants={fadeRise}
                  className="heading leading-none tracking-[-0.05em] text-ink"
                  style={{ fontSize: 'min(13vw, 17vh)' }}
                >
                  C<span className="text-accent">V</span>
                </motion.span>
                <motion.span
                  variants={fadeRise}
                  custom={0.12}
                  className="font-semibold text-mute"
                  style={{ fontSize: 'min(2.6vw, 3.6vh)', letterSpacing: '-0.01em' }}
                >
                  (Curriculum Vitae)
                </motion.span>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
      {/* post */}
      <svg viewBox="0 0 400 160" className="w-full" aria-hidden style={{ marginTop: '-1px' }}>
        <rect x="174" y="0" width="32" height="160" fill={colors.ink} />
        <rect x="174" y="0" width="10" height="160" fill="#fff" opacity="0.15" />
      </svg>
    </div>
  )
}
