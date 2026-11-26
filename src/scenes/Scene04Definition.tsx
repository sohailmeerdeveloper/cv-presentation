/**
 * Scene 4 — "What does CV actually mean?" (Sohail's section begins)
 *
 * Text on the left, revealed one idea at a time (Line 2 waits 0.9 s after
 * Line 1). On the right, "curriculum vitae" is drawn literally: a winding
 * *course of life* path draws itself, milestones pop as the line reaches
 * them, and a small traveller dot keeps walking the path while we talk.
 */
import { motion } from 'motion/react'
import { PathTraveler, FloatingShapes } from '../components/Ambient'
import { PresenterLabel } from '../components/Typography'
import { colors, fadeRise } from '../styles/theme'

const COURSE = 'M 30 360 C 120 360, 120 250, 210 250 S 300 330, 380 250 S 430 120, 520 130 S 600 60, 640 40'
const DRAW = 2.4
const START = 0.5

/** Milestones along the course: position (viewBox), label, timing (0–1 of the draw). */
const MILESTONES = [
  { x: 30, y: 360, label: 'Born', t: 0 },
  { x: 210, y: 250, label: 'School', t: 0.3 },
  { x: 380, y: 250, label: 'Degree', t: 0.58 },
  { x: 520, y: 130, label: 'First job', t: 0.8 },
  { x: 640, y: 40, label: 'Today', t: 1 },
]

function Milestone({ x, y, label, t, i }: { x: number; y: number; label: string; t: number; i: number }) {
  const delay = START + t * DRAW
  const last = i === MILESTONES.length - 1
  return (
    <motion.g
      initial={{ scale: 0, opacity: 0 }}
      animate={{ scale: [0, 1.25, 1], opacity: 1 }}
      transition={{ duration: 0.45, delay }}
      style={{ transformBox: 'fill-box', transformOrigin: 'center' }}
    >
      <circle cx={x} cy={y} r={last ? 15 : 12} fill={last ? colors.accent : '#fff'} stroke={colors.ink} strokeWidth="3.5" />
      {last && (
        <motion.circle
          cx={x}
          cy={y}
          r="15"
          fill="none"
          stroke={colors.accent}
          strokeWidth="3"
          animate={{ r: [15, 34], opacity: [0.7, 0] }}
          transition={{ duration: 1.8, repeat: Infinity, delay: delay + 0.4 }}
        />
      )}
      <text
        x={last ? x - 28 : x}
        y={last ? y + 8 : y + (i % 2 === 0 ? 44 : -26)}
        textAnchor={last ? 'end' : 'middle'}
        fontSize="22"
        fontWeight="600"
        fill={last ? colors.accent : colors.mute}
        fontFamily="Geist Variable, sans-serif"
      >
        {label}
      </text>
    </motion.g>
  )
}

export function Scene04Definition() {
  return (
    <div className="stage">
      <FloatingShapes opacity={0.35} />
      <PresenterLabel name="Sohail" delay={2.2} />

      <div className="absolute inset-0 grid items-center px-[6vw]" style={{ gridTemplateColumns: '1.05fr 1fr', gap: '4vw' }}>
        {/* ------------------------------------------------------ text */}
        <div className="flex flex-col" style={{ gap: '3.5vh' }}>
          <motion.h2 variants={fadeRise} custom={0} initial="hidden" animate="show" exit="exit" className="heading text-title text-ink">
            What does CV actually mean?
          </motion.h2>
          <motion.p variants={fadeRise} custom={0.5} initial="hidden" animate="show" exit="exit" className="text-body text-ink">
            CV stands for <strong className="font-bold text-accent">Curriculum Vitae</strong> — Latin for{' '}
            <span className="font-semibold underline decoration-accent decoration-[3px] underline-offset-4">“course of life.”</span>
          </motion.p>
          <motion.p variants={fadeRise} custom={1.4} initial="hidden" animate="show" exit="exit" className="text-body text-mute">
            It’s a detailed record of your <span className="text-ink">education</span>, <span className="text-ink">work experience</span>,{' '}
            <span className="text-ink">skills</span>, and <span className="text-ink">achievements</span>.
          </motion.p>
        </div>

        {/* ------------------------------------------- course of life */}
        <motion.div variants={fadeRise} custom={0.25} initial="hidden" animate="show" exit="exit" className="relative">
          <PathTraveler d={COURSE} viewBox="0 0 680 420" delay={START} duration={DRAW} strokeWidth={5} dashed loopDuration={7} className="h-auto w-full">
            {MILESTONES.map((m, i) => (
              <Milestone key={m.label} {...m} i={i} />
            ))}
          </PathTraveler>
          <motion.div
            className="absolute right-0 top-[-4vh] font-semibold uppercase tracking-[0.18em] text-mute"
            style={{ fontSize: 'clamp(0.7rem, 1vw, 1rem)' }}
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.8 }}
            transition={{ delay: START + DRAW, duration: 0.6 }}
          >
            curriculum vitae → course of life
          </motion.div>
        </motion.div>
      </div>
    </div>
  )
}
