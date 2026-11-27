/**
 * Sohail's half: what a CV is and why it matters (scenes 3–8).
 * Every slide is a paper sheet; text is drawn, marked or slid in from
 * different sides, and something is always gently moving.
 */
import { AnimatePresence, motion } from 'motion/react'
import {
  AirplaneTilt,
  Backpack,
  Books,
  Briefcase,
  Check,
  FirstAidKit,
  Flask,
  FolderOpen,
  GraduationCap,
  Medal,
  Star,
  Student,
} from '@phosphor-icons/react'
import { DrawText } from '../components/DrawText'
import { Mark } from '../components/Mark'
import { Bubble, Doodle, HandNote, IconBadge, Person, SlideHeader } from '../components/Common'
import { PaperPlane } from '../components/Backdrop'
import { colors, EASE_OUT, fromBelow, fromLeft, fromRight, popIn } from '../styles/theme'

/* ====================================================================
 * Scene 3 — "Hi! I need a job."
 * ================================================================== */

function Office() {
  return (
    <svg viewBox="0 0 300 360" className="h-full w-full overflow-visible" aria-hidden>
      {/* building */}
      <path d="M30 350 L34 60 L266 56 L270 350" fill="#fff" stroke={colors.ink} strokeWidth="5" strokeLinejoin="round" />
      <path d="M20 62 L150 18 L280 58" fill={colors.blueSoft} stroke={colors.ink} strokeWidth="5" strokeLinejoin="round" />
      {/* windows */}
      {[0, 1, 2].map((r) =>
        [0, 1, 2].map((c) => (
          <motion.rect
            key={`${r}${c}`}
            x={58 + c * 68}
            y={86 + r * 62}
            width="48"
            height="40"
            rx="4"
            fill={colors.blueSoft}
            stroke={colors.ink}
            strokeWidth="4"
            animate={r === 1 && c === 2 ? { fill: [colors.blueSoft, colors.marker, colors.blueSoft] } : undefined}
            transition={{ duration: 3, repeat: Infinity, delay: 2 }}
          />
        )),
      )}
      {/* door */}
      <rect x="118" y="262" width="64" height="88" rx="6" fill={colors.accentSoft} stroke={colors.ink} strokeWidth="5" />
      <circle cx="170" cy="308" r="5" fill={colors.ink} />
      {/* hiring sign, swinging */}
      <motion.g style={{ transformOrigin: '150px 236px' }} animate={{ rotate: [-5, 5, -5] }} transition={{ duration: 2.6, repeat: Infinity, ease: 'easeInOut' }}>
        <path d="M120 236 L150 222 L180 236" fill="none" stroke={colors.ink} strokeWidth="3" />
        <rect x="104" y="234" width="92" height="26" rx="5" fill={colors.accent} stroke={colors.ink} strokeWidth="4" />
        <text x="150" y="253" textAnchor="middle" fontFamily="'Plus Jakarta Sans Variable'" fontWeight="800" fontSize="15" fill="#fff" letterSpacing="2">
          HIRING
        </text>
      </motion.g>
      <path d="M0 352 H300" stroke={colors.ink} strokeWidth="5" strokeLinecap="round" />
    </svg>
  )
}

export function SceneNeedJob({ index }: { index: number }) {
  return (
    <div className="absolute inset-0">
      <SlideHeader index={index} presenter="Sohail" topic="Introduction" />
      <Doodle kind="squiggle" x="44%" y="14%" color={colors.accentSoft} delay={1.2} size="8vmin" />
      <Doodle kind="star" x="88%" y="62%" color={colors.marker} delay={2.6} />

      <div className="absolute left-[6vw] top-[12vh]">
        <DrawText lines="Imagine this…" size="min(9vw, 12vh)" color={colors.ink} delay={0.9} align="start" />
      </div>

      {/* the job seeker */}
      <motion.div className="absolute bottom-[4vh] left-[9vw]" variants={fromLeft} initial="hidden" animate="show" custom={1.2}>
        <Person body="PointingFingerWB" face="SmileBig" hair="ShortWavy" height="60vh" />
      </motion.div>
      <Bubble delay={2.3} style={{ left: '27vw', top: '30vh' }}>
        Hi! I need a job.
      </Bubble>

      {/* the company */}
      <motion.div className="absolute bottom-[5vh] right-[8vw]" style={{ height: '56vh', aspectRatio: '300 / 360' }} variants={fromRight} initial="hidden" animate="show" custom={1.5}>
        <Office />
      </motion.div>
      <Bubble delay={4} tail="right" tone="marker" style={{ right: '20vw', top: '22vh' }}>
        Who are you?
      </Bubble>

      <motion.div className="absolute bottom-[7vh] left-1/2 -translate-x-1/2 text-center font-display font-semibold text-ink" style={{ fontSize: 'min(3.4vw, 4.6vh)', fontVariationSettings: "'SOFT' 100" }} variants={fromBelow} initial="hidden" animate="show" custom={5.2}>
        Your <Mark delay={6} type="highlight">CV</Mark> answers that,
        <br />
        before you even walk in.
      </motion.div>
    </div>
  )
}

/* ====================================================================
 * Scene 4 — What does CV actually mean?
 * ================================================================== */

const MILESTONES = [
  { label: 'School', Icon: Backpack },
  { label: 'College', Icon: Books },
  { label: 'Degree', Icon: GraduationCap },
  { label: 'First job', Icon: Briefcase },
  { label: 'Today', Icon: Star },
]

export function SceneMeaning({ index }: { index: number }) {
  return (
    <div className="absolute inset-0">
      <SlideHeader index={index} presenter="Sohail" topic="The meaning" />
      <Doodle kind="ring" x="86%" y="12%" color={colors.blueSoft} delay={1} size="10vmin" spin />

      <div className="absolute inset-x-0 top-[10vh] flex flex-col items-center">
        <motion.div className="font-hand text-mute" style={{ fontSize: 'min(4vw, 5.4vh)' }} variants={fromAbove()} initial="hidden" animate="show" custom={0.8}>
          CV is short for…
        </motion.div>
        <DrawText lines="Curriculum Vitae" size="min(10.5vw, 14vh)" color={colors.ink} delay={1.1} stagger={0.06} />
      </div>

      {/* latin breakdown */}
      <div className="absolute inset-x-0 top-[38vh] flex items-start justify-center gap-[4vw]">
        {[
          { latin: 'curriculum', means: 'the course / path', tone: colors.blue, from: fromLeft, d: 2.6 },
          { latin: 'vitae', means: 'of (your) life', tone: colors.accent, from: fromRight, d: 3.0 },
        ].map((w) => (
          <motion.div key={w.latin} className="flex flex-col items-center" variants={w.from} initial="hidden" animate="show" custom={w.d}>
            <span className="font-display italic text-ink-2" style={{ fontSize: 'min(3.4vw, 4.6vh)' }}>
              {w.latin}
            </span>
            <svg viewBox="0 0 20 40" style={{ height: '4.5vh' }} aria-hidden>
              <motion.path d="M10 2 C 4 14, 16 24, 10 36 M4 30 L10 37 L16 30" fill="none" stroke={w.tone} strokeWidth="2.6" strokeLinecap="round" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ delay: w.d + 0.4, duration: 0.6 }} />
            </svg>
            <span className="font-hand font-bold" style={{ color: w.tone, fontSize: 'min(4.4vw, 6vh)', lineHeight: 1 }}>
              {w.means}
            </span>
          </motion.div>
        ))}
      </div>

      {/* definition */}
      <motion.p className="absolute inset-x-[10vw] top-[60vh] text-center font-medium text-ink-2" style={{ fontSize: 'min(2.6vw, 3.6vh)', lineHeight: 1.5 }} variants={fromBelow} initial="hidden" animate="show" custom={3.6}>
        A document that sums up your <Mark delay={4.4}>education</Mark>, <Mark delay={4.9} color={colors.blueSoft}>work experience</Mark>, <Mark delay={5.4} color={colors.tealSoft}>skills</Mark> and <Mark delay={5.9} color={colors.accentSoft}>achievements</Mark>.
      </motion.p>

      {/* the course of a life, drawn as a road */}
      <div className="absolute inset-x-[8vw] bottom-[6vh]" style={{ height: '18vh' }}>
        <svg viewBox="0 0 1000 120" preserveAspectRatio="none" className="absolute inset-0 h-full w-full" aria-hidden>
          <motion.path d="M10 70 C 160 20, 260 110, 420 64 S 700 20, 990 60" fill="none" stroke={colors.ink} strokeWidth="3.5" strokeDasharray="10 10" vectorEffect="non-scaling-stroke" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ delay: 4.2, duration: 2.2, ease: 'easeInOut' }} />
        </svg>
        <div className="absolute inset-0 flex items-center justify-between">
          {MILESTONES.map(({ label, Icon }, i) => (
            <div key={label} className="flex flex-col items-center gap-[0.8vh]" style={{ transform: `translateY(${[0.4, 2.8, -1.4, -2.4, -0.2][i]}vh)` }}>
              <IconBadge delay={4.4 + i * 0.42} size="7.6vmin" color={i === 4 ? colors.accent : colors.blue} soft={i === 4 ? colors.accentSoft : colors.blueSoft}>
                <Icon weight="duotone" size="58%" />
              </IconBadge>
              <motion.span className="font-hand font-bold text-ink" style={{ fontSize: 'min(2.8vw, 3.6vh)' }} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 4.7 + i * 0.42 }}>
                {label}
              </motion.span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

const fromAbove = () => ({
  hidden: { opacity: 0, y: -40 },
  show: (delay = 0) => ({ opacity: 1, y: 0, transition: { duration: 0.8, delay, ease: EASE_OUT } }),
})

/* ====================================================================
 * Scene 5 — CV vs. Resume
 * ================================================================== */

function PageStack({ pages, tone }: { pages: number; tone: string }) {
  return (
    <div className="relative" style={{ width: '13vmin', height: '17vmin' }}>
      {Array.from({ length: pages }).map((_, i) => (
        <motion.div
          key={i}
          className="absolute inset-0 rounded-[0.8vmin] border-[0.3vmin] border-ink bg-white p-[1.2vmin]"
          initial={{ rotate: 0, x: 0 }}
          animate={{ rotate: (i - (pages - 1) / 2) * 9, x: `${(i - (pages - 1) / 2) * 2.4}vmin` }}
          transition={{ delay: 2.4 + i * 0.15, type: 'spring', stiffness: 160, damping: 12 }}
          style={{ zIndex: i, boxShadow: '0.4vmin 0.4vmin 0 rgba(27,36,51,0.25)' }}
        >
          <div className="mb-[0.9vmin] h-[1.2vmin] w-[60%] rounded-full" style={{ background: tone }} />
          {[90, 70, 84, 55, 76, 64].map((w, k) => (
            <div key={k} className="mb-[0.7vmin] h-[0.6vmin] rounded-full bg-line" style={{ width: `${w}%` }} />
          ))}
        </motion.div>
      ))}
    </div>
  )
}

export function SceneVersus({ index }: { index: number }) {
  const cards = [
    {
      name: 'CV',
      tone: colors.blue,
      soft: colors.blueSoft,
      pages: 3,
      from: fromLeft,
      points: ['Longer: 2 pages or more', 'Your complete history', 'Used in universities, research, the UK, Europe & Asia'],
    },
    {
      name: 'Resume',
      tone: colors.accent,
      soft: colors.accentSoft,
      pages: 1,
      from: fromRight,
      points: ['Short: 1 page, 2 at most', 'Changed to fit each job', 'Standard in the USA & Canada'],
    },
  ]
  return (
    <div className="absolute inset-0">
      <SlideHeader index={index} presenter="Sohail" topic="Don’t mix them up" />
      <div className="absolute inset-x-0 top-[9vh] flex justify-center">
        <DrawText lines="CV vs. Resume" size="min(8vw, 11vh)" color={colors.ink} delay={0.9} />
      </div>

      <div className="absolute inset-x-[6vw] top-[27vh] bottom-[14vh] grid grid-cols-2 gap-[7vw]">
        {cards.map((c, ci) => (
          <motion.div
            key={c.name}
            className="relative flex flex-col rounded-[2vmin] border-[0.35vmin] border-ink bg-white px-[3vmin] py-[2.6vmin]"
            style={{ boxShadow: `1vmin 1vmin 0 ${c.tone}` }}
            variants={c.from}
            initial="hidden"
            animate="show"
            custom={1.6 + ci * 0.3}
          >
            <div className="flex items-center justify-between">
              <span className="font-display font-bold" style={{ color: c.tone, fontSize: 'min(6vw, 8vh)', lineHeight: 1 }}>
                {c.name}
              </span>
              <PageStack pages={c.pages} tone={c.tone} />
            </div>
            <ul className="mt-[2vh] flex flex-col gap-[1.6vh]">
              {c.points.map((pt, i) => (
                <motion.li key={pt} className="flex items-start gap-[1.4vmin] font-medium text-ink" style={{ fontSize: 'min(2.3vw, 3.2vh)', lineHeight: 1.3 }} variants={ci === 0 ? fromLeft : fromRight} initial="hidden" animate="show" custom={2.8 + ci * 1.2 + i * 0.3}>
                  <span className="mt-[0.3vh] flex flex-none items-center justify-center rounded-full" style={{ width: '3.4vmin', height: '3.4vmin', background: c.soft, color: c.tone }}>
                    <Check weight="bold" size="65%" />
                  </span>
                  {pt}
                </motion.li>
              ))}
            </ul>
          </motion.div>
        ))}
      </div>

      {/* VS stamp */}
      <motion.div
        className="absolute left-1/2 top-[50vh] flex items-center justify-center rounded-full border-[0.45vmin] border-ink bg-marker font-display font-black text-ink"
        style={{ width: '11vmin', height: '11vmin', marginLeft: '-5.5vmin', fontSize: '4.4vmin', zIndex: 3 }}
        initial={{ scale: 3, opacity: 0, rotate: -30 }}
        animate={{ scale: 1, opacity: 1, rotate: -8 }}
        transition={{ delay: 2.2, type: 'spring', stiffness: 300, damping: 14 }}
      >
        vs
      </motion.div>

      <HandNote delay={6.4} arrow="none" color={colors.teal} className="absolute bottom-[5vh] left-1/2 -translate-x-1/2 whitespace-nowrap">
        In Pakistan, the UK and most of the world, people simply say “CV”.
      </HandNote>
    </div>
  )
}

/* ====================================================================
 * Scene 6 — Why does it matter? (3 beats)
 * ================================================================== */

function Stopwatch() {
  return (
    <svg viewBox="0 0 200 220" className="h-full w-full overflow-visible" aria-hidden>
      <rect x="86" y="6" width="28" height="18" rx="4" fill={colors.ink} />
      <motion.g style={{ transformOrigin: '160px 46px' }} animate={{ rotate: [0, -12, 0] }} transition={{ duration: 1, repeat: Infinity }}>
        <rect x="150" y="34" width="20" height="14" rx="3" fill={colors.ink} />
      </motion.g>
      <circle cx="100" cy="124" r="88" fill="#fff" stroke={colors.ink} strokeWidth="7" />
      <motion.path d="M100 124 L100 36 A88 88 0 0 1 176 80 Z" fill={colors.accentSoft} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1 }} />
      {Array.from({ length: 12 }).map((_, i) => {
        const a = (i / 12) * Math.PI * 2
        return <line key={i} x1={100 + Math.sin(a) * 74} y1={124 - Math.cos(a) * 74} x2={100 + Math.sin(a) * 82} y2={124 - Math.cos(a) * 82} stroke={colors.ink} strokeWidth="4" strokeLinecap="round" />
      })}
      {/* Native SVG rotate pins the pivot exactly on the centre pin (100,124). */}
      <line x1="100" y1="124" x2="100" y2="54" stroke={colors.accent} strokeWidth="6" strokeLinecap="round">
        <animateTransform attributeName="transform" type="rotate" from="0 100 124" to="360 100 124" dur="7.4s" repeatCount="indefinite" />
      </line>
      <circle cx="100" cy="124" r="8" fill={colors.ink} />
    </svg>
  )
}

function Funnel() {
  const drops = Array.from({ length: 9 })
  return (
    <svg viewBox="0 0 240 240" className="h-full w-full overflow-visible" aria-hidden>
      {drops.map((_, i) => (
        <motion.g key={i} initial={{ y: -60, opacity: 0 }} animate={{ y: [-60, 70], opacity: [0, 1, 1, 0] }} transition={{ duration: 1.8, repeat: Infinity, delay: i * 0.3, ease: 'easeIn' }}>
          <rect x={30 + ((i * 47) % 170)} y="0" width="22" height="28" rx="3" fill="#fff" stroke={colors.ink} strokeWidth="3" />
        </motion.g>
      ))}
      <path d="M14 90 H226 L138 170 V214 H102 V170 Z" fill={colors.blueSoft} stroke={colors.ink} strokeWidth="6" strokeLinejoin="round" />
      <motion.g initial={{ y: 0, opacity: 0 }} animate={{ y: [0, 26], opacity: [0, 1, 1, 0] }} transition={{ duration: 2.4, repeat: Infinity, delay: 1, ease: 'easeOut' }}>
        <circle cx="120" cy="228" r="16" fill={colors.teal} stroke={colors.ink} strokeWidth="3" />
        <path d="M112 228 L118 234 L129 222" fill="none" stroke="#fff" strokeWidth="4" strokeLinecap="round" />
      </motion.g>
    </svg>
  )
}

function StoryFolder() {
  const cards = [
    { label: 'Education', c: colors.blue, x: -13, top: 14, r: -12 },
    { label: 'Experience', c: colors.accent, x: 0, top: 2, r: 3 },
    { label: 'Skills', c: colors.teal, x: 13, top: 16, r: 12 },
  ]
  return (
    <div className="relative h-full w-full">
      <div className="absolute inset-x-[14%] bottom-0 flex justify-center">
        <FolderOpen weight="duotone" style={{ height: 'auto', width: '100%', color: colors.blue }} />
      </div>
      {cards.map((c, i) => (
        <div key={c.label} className="absolute" style={{ left: `calc(50% + ${c.x}vmin)`, top: `${c.top}%`, transform: 'translateX(-50%)' }}>
          <motion.div
            className="whitespace-nowrap rounded-[1vmin] border-[0.3vmin] border-ink bg-white px-[1.6vmin] py-[1vmin] font-semibold"
            style={{ color: c.c, fontSize: 'min(2vw, 2.8vh)', boxShadow: `0.4vmin 0.4vmin 0 ${c.c}` }}
            initial={{ y: '22vh', rotate: 0, opacity: 0 }}
            animate={{ y: ['22vh', '-3vh', '0vh'], rotate: [0, c.r * 1.5, c.r], opacity: 1 }}
            transition={{ delay: 1 + i * 0.3, duration: 1.1, ease: EASE_OUT }}
          >
            {c.label}
          </motion.div>
        </div>
      ))}
    </div>
  )
}

const REASONS = [
  {
    n: 1,
    title: 'It’s your first impression.',
    body: (
      <>
        Recruiters spend only about <Mark type="circle" delay={1.6} strokeWidth={4}><b>7 seconds</b></Mark> on a first look at a CV.
      </>
    ),
    note: 'Source: Ladders eye-tracking study (2018)',
    art: <Stopwatch />,
    tone: colors.accent,
  },
  {
    n: 2,
    title: 'It decides who gets the interview.',
    body: (
      <>
        Many people apply for one job. Your CV is what gets you <Mark delay={1.6} color={colors.tealSoft}>shortlisted</Mark>.
      </>
    ),
    note: 'No CV, no call.',
    art: <Funnel />,
    tone: colors.teal,
  },
  {
    n: 3,
    title: 'It keeps your whole story in one place.',
    body: (
      <>
        Education, experience and skills, <Mark delay={1.6} color={colors.blueSoft}>organised</Mark> and easy to read.
      </>
    ),
    note: 'Update it every time you learn something new.',
    art: <StoryFolder />,
    tone: colors.blue,
  },
]

const beatMoves = [
  { initial: { x: '60vw', rotate: 8, opacity: 0 }, exit: { x: '-60vw', rotate: -8, opacity: 0 } },
  { initial: { y: '70vh', rotate: -6, opacity: 0 }, exit: { y: '-70vh', rotate: 10, opacity: 0 } },
  { initial: { scale: 0.2, rotate: -25, opacity: 0 }, exit: { scale: 0.2, rotate: 25, opacity: 0 } },
]

export function SceneWhy({ index, beat }: { index: number; beat: number }) {
  const r = REASONS[beat]
  const mv = beatMoves[beat]
  return (
    <div className="absolute inset-0">
      <SlideHeader index={index} presenter="Sohail" topic="Why it matters" />
      <div className="absolute left-[6vw] top-[9vh]">
        <DrawText lines="Why does it matter?" size="min(7vw, 9.5vh)" color={colors.ink} delay={0.9} align="start" />
      </div>

      {/* progress 1·2·3 */}
      <div className="absolute left-[6vw] top-[26vh] flex gap-[1.4vmin]">
        {REASONS.map((x, i) => (
          <motion.div
            key={x.n}
            className="flex items-center justify-center rounded-full border-[0.3vmin] font-display font-bold"
            style={{ width: '5.4vmin', height: '5.4vmin', fontSize: '2.6vmin' }}
            animate={{ background: i === beat ? x.tone : i < beat ? colors.paper2 : '#fff', color: i === beat ? '#fff' : colors.ink, borderColor: i <= beat ? x.tone : colors.line, scale: i === beat ? 1.15 : 1 }}
            transition={{ duration: 0.5 }}
          >
            {x.n}
          </motion.div>
        ))}
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={beat}
          className="absolute inset-x-[6vw] top-[34vh] bottom-[7vh] grid items-center gap-[5vw]"
          style={{ gridTemplateColumns: '1.35fr 1fr' }}
          initial={mv.initial}
          animate={{ x: 0, y: 0, rotate: 0, scale: 1, opacity: 1 }}
          exit={mv.exit}
          transition={{ duration: 0.85, ease: EASE_OUT }}
        >
          <div>
            <div className="font-display font-bold" style={{ color: r.tone, fontSize: 'min(5vw, 6.6vh)', lineHeight: 1.05, fontVariationSettings: "'SOFT' 100, 'WONK' 1" }}>
              {r.title}
            </div>
            <p className="mt-[3vh] font-medium text-ink-2" style={{ fontSize: 'min(2.8vw, 3.8vh)', lineHeight: 1.45 }}>
              {r.body}
            </p>
            <motion.div className="mt-[3vh] font-hand text-mute" style={{ fontSize: 'min(2.6vw, 3.4vh)' }} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 2.2 }}>
              {r.note}
            </motion.div>
          </div>
          <motion.div className="mx-auto" style={{ height: '44vh', aspectRatio: '1' }} variants={popIn} initial="hidden" animate="show" custom={0.4}>
            {r.art}
          </motion.div>
        </motion.div>
      </AnimatePresence>
    </div>
  )
}

/* ====================================================================
 * Scene 7 — Where are CVs used?
 * ================================================================== */

const PLACES = [
  { label: 'University admissions', Icon: Student, c: colors.blue, s: colors.blueSoft, x: 22, y: 33 },
  { label: 'Scholarships', Icon: Medal, c: colors.accent, s: colors.accentSoft, x: 78, y: 33 },
  { label: 'Hospitals & medicine', Icon: FirstAidKit, c: colors.teal, s: colors.tealSoft, x: 17, y: 58 },
  { label: 'Research & teaching', Icon: Flask, c: colors.blue, s: colors.blueSoft, x: 83, y: 58 },
  { label: 'Internships', Icon: Briefcase, c: colors.accent, s: colors.accentSoft, x: 25, y: 80 },
  { label: 'Jobs abroad', Icon: AirplaneTilt, c: colors.teal, s: colors.tealSoft, x: 75, y: 80 },
]

export function SceneWhere({ index }: { index: number }) {
  return (
    <div className="absolute inset-0">
      <SlideHeader index={index} presenter="Sohail" topic="Where you’ll need one" />
      <div className="absolute inset-x-0 top-[9vh] flex justify-center">
        <DrawText lines="Where are CVs used?" size="min(7vw, 9.5vh)" color={colors.ink} delay={0.9} />
      </div>

      {/* lines from centre to each place */}
      <svg className="absolute inset-0 h-full w-full" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden>
        {PLACES.map((p, i) => (
          <motion.path key={p.label} d={`M50 58 Q ${(50 + p.x) / 2} ${p.y - 10} ${p.x} ${p.y}`} fill="none" stroke={p.c} strokeWidth="2.5" strokeDasharray="6 8" vectorEffect="non-scaling-stroke" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ delay: 2 + i * 0.35, duration: 0.8 }} />
        ))}
      </svg>

      {/* the CV in the middle */}
      <motion.div className="absolute left-1/2 top-[58vh] -translate-x-1/2 -translate-y-1/2" variants={popIn} initial="hidden" animate="show" custom={1.4}>
        <motion.div className="flex flex-col items-center justify-center rounded-[1.4vmin] border-[0.4vmin] border-ink bg-white p-[2vmin]" style={{ width: '17vmin', height: '22vmin', boxShadow: `0.9vmin 0.9vmin 0 ${colors.ink}` }} animate={{ rotate: [-3, 3, -3] }} transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}>
          <span className="font-display font-black text-accent" style={{ fontSize: '7vmin', lineHeight: 1 }}>
            CV
          </span>
          {[80, 60, 70].map((w, k) => (
            <div key={k} className="mt-[1vmin] h-[0.8vmin] rounded-full bg-line" style={{ width: `${w}%` }} />
          ))}
        </motion.div>
      </motion.div>

      {PLACES.map((p, i) => (
        <motion.div
          key={p.label}
          className="absolute flex items-center gap-[1.4vmin] rounded-full border-[0.3vmin] border-ink bg-white py-[0.8vmin] pl-[0.8vmin] pr-[2.2vmin]"
          style={{ left: `${p.x}%`, top: `${p.y}%`, x: '-50%', y: '-50%', boxShadow: `0.5vmin 0.5vmin 0 ${p.c}` }}
          initial={{ opacity: 0, scale: 0.3 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 2.4 + i * 0.35, type: 'spring', stiffness: 220, damping: 15 }}
        >
          <span className="flex items-center justify-center rounded-full" style={{ width: '6vmin', height: '6vmin', background: p.s, color: p.c }}>
            <p.Icon weight="duotone" size="60%" />
          </span>
          <span className="whitespace-nowrap font-semibold text-ink" style={{ fontSize: 'min(2.2vw, 3vh)' }}>
            {p.label}
          </span>
        </motion.div>
      ))}

      <motion.div className="absolute inset-x-0 bottom-[3.5vh] text-center font-hand font-bold text-ink" style={{ fontSize: 'min(4vw, 5.4vh)' }} variants={fromBelow} initial="hidden" animate="show" custom={4.8}>
        …and for <Mark type="underline" delay={5.6} strokeWidth={5}>almost every job</Mark> you’ll ever apply for.
      </motion.div>
    </div>
  )
}

/* ====================================================================
 * Scene 8 — Handoff: Sohail throws a paper plane to Asim
 * ================================================================== */

export function SceneHandoff({ index }: { index: number }) {
  return (
    <div className="absolute inset-0">
      <SlideHeader index={index} topic="Over to Asim" />
      <Doodle kind="dots" x="47%" y="70%" color={colors.line} delay={1.5} size="7vmin" />
      <div className="absolute inset-x-0 top-[10vh] flex flex-col items-center">
        <DrawText lines={['So… how do you', 'build one?']} size="min(7.6vw, 10vh)" color={colors.ink} delay={0.9} lineColors={[undefined, colors.accent]} />
      </div>

      <motion.div className="absolute bottom-[2vh] left-[10vw] flex flex-col items-center" variants={fromLeft} initial="hidden" animate="show" custom={1.4}>
        <Person body="ShirtPantsWB" face="Calm" hair="ShortScratch" facialHair="Chin" height="48vh" />
        <span className="font-hand font-bold text-blue" style={{ fontSize: 'min(4vw, 5.4vh)', lineHeight: 1 }}>
          Sohail
        </span>
      </motion.div>
      <motion.div className="absolute bottom-[2vh] right-[10vw] flex flex-col items-center" variants={fromRight} initial="hidden" animate="show" custom={1.6}>
        <Person body="PointingFingerWB" face="SmileBig" hair="ShortVolumed" height="48vh" flip />
        <span className="font-hand font-bold text-accent" style={{ fontSize: 'min(4vw, 5.4vh)', lineHeight: 1 }}>
          Asim
        </span>
      </motion.div>

      {/* the dashed flight path and the plane flying it */}
      <svg className="absolute inset-0 h-full w-full" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden>
        <motion.path d="M27 66 C 40 34, 60 34, 73 62" fill="none" stroke={colors.mute} strokeWidth="2.5" strokeDasharray="4 8" vectorEffect="non-scaling-stroke" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ delay: 3, duration: 1.6, ease: 'easeInOut' }} />
      </svg>
      <motion.div
        className="absolute"
        style={{ left: 0, top: 0 }}
        initial={{ x: '26vw', y: '64vh', rotate: -40, opacity: 0, scale: 0.6 }}
        animate={{
          x: ['26vw', '36vw', '50vw', '64vw', '71vw'],
          y: ['64vh', '46vh', '40vh', '46vh', '58vh'],
          rotate: [-40, -22, 0, 22, 38],
          opacity: [0, 1, 1, 1, 1],
          scale: [0.6, 1, 1.1, 1, 0.9],
        }}
        transition={{ delay: 3, duration: 1.8, ease: 'easeInOut' }}
      >
        <PaperPlane size="8vmin" color="#fff" />
      </motion.div>

      <Bubble delay={5} tail="right" tone="accent" style={{ right: '22vw', top: '36vh' }}>
        Let me show you!
      </Bubble>
    </div>
  )
}
