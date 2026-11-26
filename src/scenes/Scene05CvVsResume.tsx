/**
 * Scene 5 — CV vs. Resume.
 *
 * Column headers slide in from opposite sides (CV from the left, Resume
 * from the right) together; then bullets reveal one at a time — the whole
 * CV column first, then the Resume column — so exactly one new idea
 * appears at a time. A divider line draws between them around a "vs" badge.
 * Idle: the CV's stacked pages fan gently; the resume page bobs.
 */
import { motion } from 'motion/react'
import { FloatingShapes } from '../components/Ambient'
import { PresenterLabel } from '../components/Typography'
import { colors, EASE_OUT_EXPO, fadeRise } from '../styles/theme'

const CV_POINTS = [
  'Comprehensive — covers your full history',
  'Length can vary, even many pages',
  'Common in academia, research, and many countries outside the US',
]
const RESUME_POINTS = ['Concise — usually 1–2 pages', 'Tailored to each specific job', 'The standard for most US/Canada industry jobs']

const HEADERS_AT = 0.45
const BULLETS_AT = 1.05
const STEP = 0.35

/** A page outline used by both illustrations. */
function Page({ accent = false }: { accent?: boolean }) {
  return (
    <svg viewBox="0 0 60 78" className="h-full w-full" aria-hidden>
      <rect x="1.5" y="1.5" width="57" height="75" rx="5" fill="#fff" stroke={colors.ink} strokeWidth="3" />
      <rect x="9" y="10" width="14" height="14" rx="7" fill={accent ? colors.accent : colors.line} />
      <rect x="27" y="13" width="24" height="4" rx="2" fill={colors.line} />
      <rect x="27" y="20" width="16" height="3" rx="1.5" fill={colors.line} />
      {[32, 40, 48, 56, 64].map((y, i) => (
        <rect key={y} x="9" y={y} width={42 - (i % 3) * 8} height="3.5" rx="1.75" fill={colors.line} />
      ))}
    </svg>
  )
}

function CvStack() {
  return (
    <div className="relative" style={{ height: '17vh', aspectRatio: '60 / 78' }}>
      {[2, 1, 0].map((i) => (
        <motion.div
          key={i}
          className="absolute inset-0"
          animate={{ rotate: [-(i * 7), -(i * 7) - 3, -(i * 7)], x: [-(i * 10), -(i * 14), -(i * 10)] }}
          transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut', delay: i * 0.2 }}
          style={{ transformOrigin: '50% 100%' }}
        >
          <Page accent={i === 0} />
        </motion.div>
      ))}
    </div>
  )
}

function ResumePage() {
  return (
    <motion.div
      className="relative"
      style={{ height: '17vh', aspectRatio: '60 / 78' }}
      animate={{ y: [0, -6, 0] }}
      transition={{ duration: 3.2, repeat: Infinity, ease: 'easeInOut' }}
    >
      <Page accent />
      <span
        className="absolute -right-[1.2vw] -top-[1.2vh] whitespace-nowrap rounded-full bg-ink px-[0.6em] py-[0.2em] font-semibold text-white"
        style={{ fontSize: 'clamp(0.65rem, 0.9vw, 0.95rem)' }}
      >
        1–2 pages
      </span>
    </motion.div>
  )
}

function Bullet({ text, delay }: { text: string; delay: number }) {
  return (
    <motion.li variants={fadeRise} custom={delay} initial="hidden" animate="show" exit="exit" className="flex items-start gap-[0.7em] text-body text-ink">
      <motion.span
        className="mt-[0.5em] block shrink-0 rounded-full bg-accent"
        style={{ width: '0.45em', height: '0.45em' }}
        initial={{ scale: 0 }}
        animate={{ scale: [0, 1.5, 1] }}
        transition={{ delay: delay + 0.1, duration: 0.4 }}
      />
      <span>{text}</span>
    </motion.li>
  )
}

function Column({
  side,
  title,
  points,
  start,
  children,
}: {
  side: 'left' | 'right'
  title: string
  points: string[]
  start: number
  children: React.ReactNode
}) {
  const dx = side === 'left' ? -24 : 24
  return (
    <div className="flex min-w-0 flex-col" style={{ gap: '2.6vh' }}>
      <motion.div
        className="flex items-end gap-[2vw]"
        initial={{ opacity: 0, x: dx }}
        animate={{ opacity: 1, x: 0 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.5, delay: HEADERS_AT, ease: EASE_OUT_EXPO }}
      >
        {children}
        <div>
          <div className="heading text-ink" style={{ fontSize: 'clamp(2rem, 4.4vw, 4.4rem)', letterSpacing: '-0.04em', lineHeight: 1 }}>
            {title}
          </div>
          <motion.div
            className="mt-[1vh] h-[4px] rounded-full bg-accent"
            initial={{ scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{ duration: 0.6, delay: HEADERS_AT + 0.3, ease: EASE_OUT_EXPO }}
            style={{ transformOrigin: 'left' }}
          />
        </div>
      </motion.div>
      <ul className="flex flex-col" style={{ gap: '1.8vh' }}>
        {points.map((p, i) => (
          <Bullet key={p} text={p} delay={start + i * STEP} />
        ))}
      </ul>
    </div>
  )
}

export function Scene05CvVsResume() {
  return (
    <div className="stage">
      <FloatingShapes opacity={0.3} />
      <PresenterLabel name="Sohail" delay={3.4} />
      <div className="absolute inset-0 flex flex-col justify-center px-[6vw]" style={{ gap: '5vh' }}>
        <motion.h2 variants={fadeRise} initial="hidden" animate="show" exit="exit" className="heading text-center text-title text-ink">
          CV vs. Resume — what’s the difference?
        </motion.h2>

        <div className="relative grid" style={{ gridTemplateColumns: '1fr auto 1fr', gap: '3.5vw' }}>
          <Column side="left" title="CV" points={CV_POINTS} start={BULLETS_AT}>
            <CvStack />
          </Column>

          {/* divider + vs badge */}
          <div className="relative flex flex-col items-center">
            <svg viewBox="0 0 4 100" preserveAspectRatio="none" className="h-full w-[4px]" aria-hidden>
              <motion.line
                x1="2"
                y1="0"
                x2="2"
                y2="100"
                stroke={colors.line}
                strokeWidth="4"
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 1.1, delay: 0.3, ease: 'easeInOut' }}
              />
            </svg>
            <motion.div
              className="absolute top-[18%] flex items-center justify-center rounded-full border-[3px] border-ink bg-paper font-bold text-ink"
              style={{ width: 'clamp(2.6rem, 4vw, 4rem)', height: 'clamp(2.6rem, 4vw, 4rem)', fontSize: 'clamp(0.9rem, 1.3vw, 1.3rem)' }}
              initial={{ scale: 0 }}
              animate={{ scale: [0, 1.15, 1], rotate: [0, 0, -8, 8, 0] }}
              transition={{ scale: { delay: 0.7, duration: 0.4 }, rotate: { delay: 1.5, duration: 1.2, repeat: Infinity, repeatDelay: 3 } }}
            >
              vs
            </motion.div>
          </div>

          <Column side="right" title="Resume" points={RESUME_POINTS} start={BULLETS_AT + CV_POINTS.length * STEP + 0.15}>
            <ResumePage />
          </Column>
        </div>
      </div>
    </div>
  )
}
