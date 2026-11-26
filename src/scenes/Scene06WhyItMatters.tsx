/**
 * Scene 6 — "Why does it matter?"
 *
 * The heading stays pinned while three beats replace one another (never
 * stacked). This scene consumes three Next presses: the `beat` prop comes
 * from the global position, so Back steps backward through the beats before
 * leaving the scene. Each beat has its own small looping illustration.
 */
import { AnimatePresence, motion } from 'motion/react'
import { FloatingShapes } from '../components/Ambient'
import { PresenterLabel } from '../components/Typography'
import { colors, EASE_OUT_EXPO, fadeRise } from '../styles/theme'

const BEATS = [
  { text: 'It’s often the first impression an employer has of you.', art: FirstImpressionArt },
  { text: 'It decides whether you get the interview.', art: InterviewArt },
  { text: 'It keeps your whole story organized in one place.', art: OrganizedArt },
]

/* ----------------------------------------------------- beat 1: a glance */
function FirstImpressionArt() {
  return (
    <svg viewBox="0 0 320 220" className="h-full w-full" aria-hidden>
      {/* the CV under inspection */}
      <rect x="100" y="20" width="130" height="176" rx="10" fill="#fff" stroke={colors.ink} strokeWidth="4" />
      <circle cx="128" cy="52" r="14" fill={colors.accent} />
      <rect x="150" y="44" width="62" height="7" rx="3.5" fill={colors.line} />
      <rect x="150" y="57" width="40" height="6" rx="3" fill={colors.line} />
      {[86, 104, 122, 140, 158].map((y, i) => (
        <rect key={y} x="118" y={y} width={92 - (i % 2) * 26} height="7" rx="3.5" fill={colors.line} />
      ))}
      {/* the "6 seconds" stopwatch */}
      <g>
        <circle cx="52" cy="150" r="30" fill={colors.accentSoft} stroke={colors.ink} strokeWidth="4" />
        <rect x="46" y="108" width="12" height="8" rx="2" fill={colors.ink} />
        <motion.line
          x1="52"
          y1="150"
          x2="52"
          y2="130"
          stroke={colors.accent}
          strokeWidth="4"
          strokeLinecap="round"
          animate={{ rotate: 360 }}
          transition={{ duration: 6, repeat: Infinity, ease: 'linear' }}
          style={{ transformBox: 'view-box', originX: '52px', originY: '150px' }}
        />
        <circle cx="52" cy="150" r="4" fill={colors.ink} />
      </g>
      {/* magnifier sweeping the page */}
      <motion.g
        animate={{ x: [0, 50, 10, 60, 0], y: [0, 30, 80, 110, 0] }}
        transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
      >
        <circle cx="150" cy="70" r="26" fill="#fff" fillOpacity="0.35" stroke={colors.ink} strokeWidth="5" />
        <line x1="169" y1="89" x2="196" y2="116" stroke={colors.ink} strokeWidth="9" strokeLinecap="round" />
      </motion.g>
    </svg>
  )
}

/* ------------------------------------------------- beat 2: the invite */
function InterviewArt() {
  return (
    <svg viewBox="0 0 320 220" className="h-full w-full" aria-hidden>
      {/* calendar */}
      <rect x="60" y="30" width="200" height="170" rx="16" fill="#fff" stroke={colors.ink} strokeWidth="4" />
      <path d="M60 46 Q60 30 76 30 H244 Q260 30 260 46 V72 H60 Z" fill={colors.ink} />
      {[100, 220].map((x) => (
        <rect key={x} x={x - 5} y="18" width="10" height="26" rx="5" fill={colors.mute} />
      ))}
      {Array.from({ length: 12 }).map((_, i) => {
        const x = 92 + (i % 4) * 46
        const y = 98 + Math.floor(i / 4) * 34
        return <circle key={i} cx={x} cy={y} r="6" fill={i === 6 ? colors.accent : colors.line} />
      })}
      {/* hand-drawn circle around the interview day */}
      <motion.path
        d="M 190 108 C 214 104, 216 140, 188 138 C 164 136, 160 110, 186 104"
        fill="none"
        stroke={colors.accent}
        strokeWidth="4"
        strokeLinecap="round"
        initial={{ pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: 0.9, delay: 0.6, ease: 'easeInOut' }}
      />
      {/* "Interview!" tag */}
      <motion.g
        initial={{ scale: 0, opacity: 0 }}
        animate={{ scale: [0, 1.1, 1], opacity: 1, y: [0, -4, 0] }}
        transition={{
          scale: { delay: 1.4, duration: 0.4 },
          opacity: { delay: 1.4, duration: 0.2 },
          y: { delay: 2, duration: 2.4, repeat: Infinity, ease: 'easeInOut' },
        }}
        style={{ transformBox: 'fill-box', originX: 0, originY: 1 }}
      >
        <rect x="214" y="4" width="104" height="36" rx="18" fill={colors.accent} />
        <text x="266" y="28" textAnchor="middle" fontSize="16" fontWeight="700" fill="#fff" fontFamily="Geist Variable, sans-serif">
          Interview!
        </text>
      </motion.g>
    </svg>
  )
}

/* -------------------------------------------- beat 3: one tidy folder */
function OrganizedArt() {
  const cards = [
    { label: 'Education', color: colors.accent },
    { label: 'Experience', color: colors.ink },
    { label: 'Skills', color: colors.mute },
  ]
  return (
    <svg viewBox="0 0 320 220" className="h-full w-full" aria-hidden>
      {/* folder back */}
      <path d="M50 70 Q50 56 64 56 H120 L136 72 H256 Q270 72 270 86 V196 Q270 206 260 206 H60 Q50 206 50 196 Z" fill="#C9CDD6" />
      {/* cards slide in, then breathe */}
      {cards.map((c, i) => (
        <motion.g
          key={c.label}
          initial={{ y: -150, opacity: 0 }}
          animate={{ y: [-150, 0], opacity: 1 }}
          transition={{ delay: 0.4 + i * 0.35, duration: 0.6, ease: EASE_OUT_EXPO }}
        >
          <motion.g animate={{ y: [0, -6, 0] }} transition={{ duration: 3, repeat: Infinity, delay: 1.6 + i * 0.4, ease: 'easeInOut' }}>
            <rect x={70 + i * 12} y={20 + i * 32} width="170" height="64" rx="8" fill="#fff" stroke={colors.ink} strokeWidth="3" />
            <rect x={84 + i * 12} y={32 + i * 32} width="11" height="11" rx="5.5" fill={c.color} />
            <text x={102 + i * 12} y={42 + i * 32} fontSize="15" fontWeight="700" fill={colors.ink} fontFamily="Geist Variable, sans-serif">
              {c.label}
            </text>
          </motion.g>
        </motion.g>
      ))}
      {/* folder front */}
      <path d="M44 134 Q42 124 54 124 H266 Q278 124 276 134 L266 198 Q264 206 256 206 H64 Q56 206 54 198 Z" fill={colors.ink} />
      <rect x="140" y="154" width="40" height="8" rx="4" fill={colors.paper} opacity="0.4" />
    </svg>
  )
}

/* ------------------------------------------------------------- scene */

export function Scene06WhyItMatters({ beat }: { beat: number }) {
  const current = BEATS[Math.min(beat, BEATS.length - 1)]
  const Art = current.art
  return (
    <div className="stage">
      <FloatingShapes opacity={0.3} />
      <PresenterLabel name="Sohail" />

      <div className="absolute inset-0 flex flex-col items-center px-[6vw] pt-[10vh]">
        <motion.h2 variants={fadeRise} initial="hidden" animate="show" exit="exit" className="heading text-center text-title text-ink">
          Why does it matter?
        </motion.h2>

        {/* beat counter: three dots joined by a line that fills */}
        <motion.div
          className="mt-[3vh] flex items-center"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ delay: 0.3 }}
        >
          {BEATS.map((_, i) => (
            <div key={i} className="flex items-center">
              {i > 0 && (
                <div className="relative h-[3px] w-[5vw] overflow-hidden rounded-full bg-line">
                  <motion.div
                    className="absolute inset-0 bg-accent"
                    initial={false}
                    animate={{ scaleX: beat >= i ? 1 : 0 }}
                    transition={{ duration: 0.5, ease: EASE_OUT_EXPO }}
                    style={{ transformOrigin: 'left' }}
                  />
                </div>
              )}
              <motion.div
                className="rounded-full"
                initial={false}
                animate={{
                  backgroundColor: beat >= i ? colors.accent : colors.line,
                  scale: beat === i ? 1.35 : 1,
                }}
                style={{ width: 12, height: 12 }}
                transition={{ duration: 0.35 }}
              />
            </div>
          ))}
        </motion.div>

        {/* the beat itself — one at a time */}
        <div className="relative flex w-full flex-1 items-center justify-center">
          <AnimatePresence mode="wait">
            <motion.div
              key={beat}
              className="flex items-center justify-center"
              style={{ gap: '4vw', maxWidth: '86vw' }}
              initial="hidden"
              animate="show"
              exit="exit"
            >
              <motion.div variants={fadeRise} custom={0.05} style={{ height: '36vh', aspectRatio: '320 / 220', flex: 'none' }}>
                <Art />
              </motion.div>
              <motion.p variants={fadeRise} custom={0.15} className="heading max-w-[34vw] text-subtitle text-ink">
                <span className="mb-[1.5vh] block font-semibold text-accent" style={{ fontSize: '0.55em', letterSpacing: '0.12em' }}>
                  0{beat + 1}
                </span>
                {current.text}
              </motion.p>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </div>
  )
}
