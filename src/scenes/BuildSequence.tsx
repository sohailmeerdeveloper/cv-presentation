/**
 * Asim's half — building a professional CV, one section per slide.
 *
 * The sheet stays on screen for all eight steps. Left: what goes in this
 * section (each step's panel leaves and arrives from a different side).
 * Right: Ali's CV. The camera zooms onto the section being filled so the
 * text is big enough to read from the back of the room, then pulls back
 * for the final check, where the page gets a "Ready to send" stamp.
 */
import { useCallback, useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import {
  Briefcase,
  Camera,
  Certificate,
  ChatCircleText,
  Clock,
  Code,
  EnvelopeSimple,
  FilePdf,
  GraduationCap,
  Hammer,
  IdentificationCard,
  LinkedinLogo,
  ListBullets,
  MagnifyingGlass,
  MapPin,
  Phone,
  Ruler,
  SealCheck,
  Sparkle,
  Student,
  Target,
  TextAa,
  Translate,
  Trophy,
  UserFocus,
  Users,
  Wrench,
} from '@phosphor-icons/react'
import { CVDocument, type SectionKey } from '../components/CVDocument'
import { DrawText } from '../components/DrawText'
import { Mark } from '../components/Mark'
import { HandNote, SlideHeader } from '../components/Common'
import { colors, EASE_OUT } from '../styles/theme'

export const BUILD_FIRST = 8

type Item = [typeof Phone, string, string?]

interface Step {
  key: SectionKey | 'intro' | 'final'
  title: string[]
  items?: Item[]
  tip?: string
  tone: string
}

const STEPS: Step[] = [
  { key: 'intro', title: ['Let’s build one', 'together'], tone: colors.accent },
  {
    key: 'personal',
    title: ['Personal details'],
    tone: colors.blue,
    items: [
      [IdentificationCard, 'Full name', 'Ali Hassan'],
      [Phone, 'Phone number', '+92 300 1234567'],
      [EnvelopeSimple, 'Professional email', 'ali.hassan@email.com'],
      [MapPin, 'City & country', 'Lahore, Pakistan'],
      [LinkedinLogo, 'LinkedIn or portfolio', 'optional'],
      [Camera, 'Photo', 'optional, depends on the country'],
    ],
    tip: 'Use a serious email, not cool_boy99@…',
  },
  {
    key: 'summary',
    title: ['Profile summary'],
    tone: colors.teal,
    items: [
      [UserFocus, 'Who you are', 'e.g. “Computer Science graduate”'],
      [Sparkle, 'Your strongest skills', 'two or three, not ten'],
      [Target, 'The job you want', 'e.g. “entry-level developer”'],
    ],
    tip: 'Only 2–3 lines. Write it last, put it first.',
  },
  {
    key: 'education',
    title: ['Education'],
    tone: colors.blue,
    items: [
      [GraduationCap, 'Bachelor’s degree', 'university, years, CGPA'],
      [Student, 'Intermediate', 'college, years, marks'],
      [Ruler, 'Matriculation', 'school, years, marks'],
    ],
    tip: 'Newest first, oldest last ↓',
  },
  {
    key: 'experience',
    title: ['Experience'],
    tone: colors.accent,
    items: [
      [Briefcase, 'Job title & company', 'what you were, and where'],
      [Clock, 'Dates', 'month & year, start to end'],
      [ListBullets, '2–3 bullet points', 'what you actually did'],
      [Hammer, 'Action verbs + numbers', '“Built 3 pages”, “Served 50+ customers”'],
    ],
    tip: 'Internships, part-time & volunteer work all count!',
  },
  {
    key: 'projects',
    title: ['Projects'],
    tone: colors.teal,
    items: [
      [Code, 'Project name', 'give it a clear title'],
      [Wrench, 'What you built or organised', 'one short sentence'],
      [Users, 'Tools or team', 'React, Firebase… or 25 volunteers'],
    ],
    tip: 'No job yet? Projects prove your skills.',
  },
  {
    key: 'skills',
    title: ['Skills & languages'],
    tone: colors.accent,
    items: [
      [Code, 'Technical skills', 'HTML, JavaScript, MS Office…'],
      [ChatCircleText, 'Soft skills', 'communication, teamwork…'],
      [Translate, 'Languages', 'with your level'],
      [Trophy, 'Certificates & awards', 'courses, prizes, competitions'],
    ],
    tip: 'Only list what you can prove in an interview.',
  },
  { key: 'final', title: ['Final check'], tone: colors.teal },
]

const FINAL_CHECKS: Item[] = [
  [Ruler, 'Keep it to 1–2 pages'],
  [TextAa, 'One clean font, 10–12 pt, same style everywhere'],
  [MagnifyingGlass, 'Check spelling & grammar twice'],
  [SealCheck, 'Be honest: no fake skills or grades'],
  [FilePdf, 'Send it as a PDF: Ali-Hassan-CV.pdf'],
]

/** Each step's left panel leaves and arrives along a different path. */
const PANEL_MOVES = [
  { from: { x: -120, y: 0, rotate: -6 }, to: { x: 0, y: -120, rotate: 4 } },
  { from: { x: 0, y: 140, rotate: 3 }, to: { x: -140, y: 0, rotate: -5 } },
  { from: { x: -140, y: -60, rotate: -8 }, to: { x: 0, y: 140, rotate: 6 } },
  { from: { x: 0, y: -140, rotate: 0 }, to: { x: -160, y: 40, rotate: -8 } },
  { from: { x: -100, y: 100, rotate: 8 }, to: { x: 0, y: -140, rotate: -4 } },
]

export function BuildSequence({ index }: { index: number }) {
  const step = Math.max(0, Math.min(STEPS.length - 1, index - BUILD_FIRST))
  const s = STEPS[step]
  const activeKey = s.key === 'intro' || s.key === 'final' ? null : s.key

  return (
    <div className="absolute inset-0">
      <SlideHeader index={index} presenter="Asim" topic={step === 0 ? 'How to build a CV' : step === 7 ? 'Ready to send' : `Section ${step} of 6`} />

      <div className="absolute inset-0 grid" style={{ gridTemplateColumns: '0.92fr 1.08fr', padding: '8.5vh 3vw 4vh 4.5vw', gap: '2.6vw' }}>
        {/* ---------------------------------------------- left panel */}
        <div className="relative min-h-0">
          <AnimatePresence mode="wait" custom={step}>
            <motion.div
              key={step}
              className="absolute inset-0 flex flex-col"
              initial={{ opacity: 0, ...PANEL_MOVES[step % PANEL_MOVES.length].from }}
              animate={{ opacity: 1, x: 0, y: 0, rotate: 0, transition: { duration: 0.85, ease: EASE_OUT, delay: 0.1 } }}
              exit={{ opacity: 0, ...PANEL_MOVES[step % PANEL_MOVES.length].to, transition: { duration: 0.45, ease: 'easeIn' } }}
            >
              <Panel step={step} />
            </motion.div>
          </AnimatePresence>
        </div>

        {/* ------------------------------------------------- the CV */}
        <CVCamera step={step} activeKey={activeKey} />
      </div>
    </div>
  )
}

/* ================================================================ panel */

function Panel({ step }: { step: number }) {
  const s = STEPS[step]

  if (s.key === 'intro') {
    return (
      <div className="flex h-full flex-col justify-center">
        <DrawText lines={s.title} size="min(6.6vw, 9.5vh)" color={colors.ink} delay={0.5} align="start" lineColors={[undefined, colors.accent]} />
        <p className="mt-[3vh] font-medium text-ink-2" style={{ fontSize: 'min(2.3vw, 3.3vh)', lineHeight: 1.5 }}>
          Meet <Mark delay={2}>Ali</Mark>, a fresh graduate. We’ll write his CV from <b>top to bottom</b>, one section at a time.
        </p>
        <div className="mt-[3.5vh] grid grid-cols-2 gap-[1.4vh_1.6vw]">
          {STEPS.slice(1, 7).map((x, i) => (
            <motion.div
              key={x.key}
              className="flex items-center gap-[1.2vmin] rounded-[1.2vmin] border-[0.3vmin] border-ink bg-white px-[1.4vmin] py-[1vmin] font-semibold text-ink"
              style={{ fontSize: 'min(1.9vw, 2.7vh)', boxShadow: `0.45vmin 0.45vmin 0 ${x.tone}` }}
              initial={{ opacity: 0, x: i % 2 ? 60 : -60, rotate: i % 2 ? 6 : -6 }}
              animate={{ opacity: 1, x: 0, rotate: 0 }}
              transition={{ delay: 2.4 + i * 0.22, duration: 0.7, ease: EASE_OUT }}
            >
              <span className="flex flex-none items-center justify-center rounded-full font-display font-bold text-white" style={{ width: '4vmin', height: '4vmin', background: x.tone, fontSize: '2.2vmin' }}>
                {i + 1}
              </span>
              {x.title[0]}
            </motion.div>
          ))}
        </div>
      </div>
    )
  }

  if (s.key === 'final') {
    return (
      <div className="flex h-full flex-col justify-center">
        <DrawText lines="Final check" size="min(7vw, 10vh)" color={colors.ink} delay={0.4} align="start" />
        <div className="mt-[3vh] flex flex-col gap-[2vh]">
          {FINAL_CHECKS.map(([Icon, text], i) => (
            <motion.div key={text} className="flex items-center gap-[1.6vmin] font-semibold text-ink" style={{ fontSize: 'min(2.2vw, 3.1vh)' }} initial={{ opacity: 0, x: -50 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 1.3 + i * 0.45, duration: 0.6, ease: EASE_OUT }}>
              <span className="relative flex flex-none items-center justify-center rounded-[0.8vmin] border-[0.3vmin] border-ink bg-white" style={{ width: '4.6vmin', height: '4.6vmin' }}>
                <svg viewBox="0 0 24 24" className="absolute inset-0 h-full w-full overflow-visible" aria-hidden>
                  <motion.path d="M4 13 L10 18 L21 3" fill="none" stroke={colors.teal} strokeWidth="3.6" strokeLinecap="round" strokeLinejoin="round" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ delay: 1.6 + i * 0.45, duration: 0.4 }} />
                </svg>
              </span>
              <Icon weight="duotone" color={colors.ink2} style={{ width: '3.4vmin', height: '3.4vmin', flex: 'none' }} />
              {text}
            </motion.div>
          ))}
        </div>
        <HandNote delay={4.2} arrow="right" color={colors.accent} className="mt-[4vh]">
          Now it’s ready to send!
        </HandNote>
      </div>
    )
  }

  return (
    <div className="flex h-full flex-col justify-center">
      <div className="flex items-center gap-[1.6vmin]">
        <motion.span
          className="flex flex-none items-center justify-center rounded-full font-display font-bold text-white"
          style={{ width: '8vmin', height: '8vmin', background: s.tone, fontSize: '4.4vmin', boxShadow: `0.5vmin 0.5vmin 0 ${colors.ink}` }}
          initial={{ scale: 0, rotate: -90 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{ delay: 0.3, type: 'spring', stiffness: 220, damping: 13 }}
        >
          {step}
        </motion.span>
        <DrawText lines={s.title} size={s.title[0].length > 14 ? 'min(5.4vw, 8vh)' : 'min(7vw, 10vh)'} color={colors.ink} delay={0.5} align="start" />
      </div>
      <motion.div className="mt-[2.6vh] font-hand text-mute" style={{ fontSize: 'min(2.8vw, 3.8vh)' }} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.2 }}>
        What goes here:
      </motion.div>
      <ul className="mt-[1.2vh] flex flex-col" style={{ gap: (s.items?.length ?? 0) > 4 ? '1.3vh' : '2vh' }}>
        {s.items?.map(([Icon, label, hint], i) => (
          <ItemRow key={label} i={i} Icon={Icon} tone={s.tone} big={(s.items?.length ?? 0) <= 4}>
            <span className="font-bold text-ink">{label}</span>
            {hint && <span className="text-mute">  ·  {hint}</span>}
          </ItemRow>
        ))}
      </ul>
      {s.tip && (
        <HandNote delay={1.6 + (s.items?.length ?? 0) * 0.3} arrow="right" color={colors.accent} className="mt-[3.4vh]">
          {s.tip}
        </HandNote>
      )}
    </div>
  )
}

function ItemRow({ i, Icon, tone, big, children }: { i: number; Icon: typeof Phone; tone: string; big: boolean; children: ReactNode }) {
  return (
    <motion.li
      className="flex items-center gap-[1.6vmin]"
      style={{ fontSize: big ? 'min(2.3vw, 3.3vh)' : 'min(2vw, 2.9vh)', lineHeight: 1.25 }}
      initial={{ opacity: 0, x: i % 2 ? 70 : -70, rotate: i % 2 ? 4 : -4 }}
      animate={{ opacity: 1, x: 0, rotate: 0 }}
      transition={{ delay: 1.4 + i * 0.3, duration: 0.7, ease: EASE_OUT }}
    >
      <span className="flex flex-none items-center justify-center rounded-[1.2vmin] border-[0.28vmin]" style={{ width: big ? '6vmin' : '5.2vmin', height: big ? '6vmin' : '5.2vmin', borderColor: tone, color: tone, background: '#fff' }}>
        <Icon weight="duotone" size="62%" />
      </span>
      <span>{children}</span>
    </motion.li>
  )
}

/* ============================================================== camera */

function CVCamera({ step, activeKey }: { step: number; activeKey: SectionKey | null }) {
  const vpRef = useRef<HTMLDivElement>(null)
  const docRef = useRef<HTMLDivElement>(null)
  const refs = {
    personal: useRef<HTMLDivElement>(null),
    summary: useRef<HTMLDivElement>(null),
    education: useRef<HTMLDivElement>(null),
    experience: useRef<HTMLDivElement>(null),
    projects: useRef<HTMLDivElement>(null),
    skills: useRef<HTMLDivElement>(null),
  }
  const [cam, setCam] = useState({ x: 0, y: 0, scale: 1, docW: 0 })

  const compute = useCallback(() => {
    const vp = vpRef.current
    if (!vp) return
    const vw = vp.clientWidth
    const vh = vp.clientHeight
    const docH = vh * 0.97
    const docW = Math.min(docH / 1.414, vw)
    const realH = docW * 1.414
    if (!activeKey) {
      setCam({ x: (vw - docW) / 2, y: (vh - realH) / 2, scale: 1, docW })
      return
    }
    const el = refs[activeKey].current
    const doc = docRef.current
    if (!el || !doc) return
    // offsets in the doc's own layout space, scaled to the size it will have
    const k = docW / (doc.offsetWidth || docW)
    let ox = 0
    let oy = 0
    let node: HTMLElement | null = el
    while (node && node !== doc) {
      ox += node.offsetLeft
      oy += node.offsetTop
      node = node.offsetParent as HTMLElement | null
    }
    const sx = ox * k
    const sy = oy * k
    const sw = el.offsetWidth * k
    // the sidebar runs the full page height: frame its top (skills + languages)
    const sh = el.offsetHeight * k * (activeKey === 'skills' ? 0.5 : 1)
    const scale = Math.min((vw * 0.96) / sw, (vh * 0.8) / sh, 2.6)
    setCam({ x: vw / 2 - (sx + sw / 2) * scale, y: vh / 2 - (sy + sh / 2) * scale, scale, docW })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeKey])

  useLayoutEffect(() => {
    compute()
    // run again once fonts and the filled content have settled
    const t1 = setTimeout(compute, 60)
    const t2 = setTimeout(compute, 400)
    window.addEventListener('resize', compute)
    return () => {
      clearTimeout(t1)
      clearTimeout(t2)
      window.removeEventListener('resize', compute)
    }
  }, [compute, step])

  return (
    <motion.div
      ref={vpRef}
      className="relative min-h-0 overflow-hidden rounded-[1.6vmin]"
      style={{ background: `repeating-linear-gradient(45deg, ${colors.paper2} 0 1.2vmin, ${colors.paper} 1.2vmin 2.4vmin)`, border: `0.3vmin solid rgba(27,36,51,0.15)` }}
      initial={{ opacity: 0, x: 120, rotate: 4 }}
      animate={{ opacity: 1, x: 0, rotate: 0 }}
      transition={{ duration: 1, delay: 0.6, ease: EASE_OUT }}
    >
      <motion.div
        className="absolute left-0 top-0"
        style={{ width: cam.docW || '50%', transformOrigin: '0 0' }}
        initial={false}
        animate={{ x: cam.x, y: cam.y, scale: cam.scale }}
        transition={{ duration: 1.15, ease: [0.65, 0, 0.25, 1] }}
      >
        <CVDocument ref={docRef} step={step} activeKey={activeKey} refs={refs} />
        <AnimatePresence>
          {step === 7 && (
            <motion.div
              key="stamp"
              className="pointer-events-none absolute flex items-center gap-[1.4cqw] rounded-[1.2vmin] border-[0.6vmin] px-[1.6vmin] py-[0.8vmin] font-display font-black uppercase"
              style={{ right: '6%', top: '26%', color: colors.teal, borderColor: colors.teal, fontSize: '3.4vmin', letterSpacing: '0.06em', background: 'rgba(255,255,255,0.75)' }}
              initial={{ scale: 3.2, opacity: 0, rotate: -30 }}
              animate={{ scale: 1, opacity: 1, rotate: -12 }}
              exit={{ opacity: 0, scale: 0.6 }}
              transition={{ delay: 3.6, type: 'spring', stiffness: 400, damping: 18 }}
            >
              <Certificate weight="fill" style={{ width: '4vmin', height: '4vmin' }} />
              Ready to send
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>

      {/* zoom indicator */}
      <motion.div
        className="absolute bottom-[1.6vmin] right-[1.6vmin] flex items-center gap-[0.8vmin] rounded-full bg-ink/85 px-[1.4vmin] py-[0.6vmin] font-semibold text-paper"
        style={{ fontSize: 'max(11px, 1.4vmin)' }}
        initial={false}
        animate={{ opacity: activeKey ? 1 : 0, y: activeKey ? 0 : 10 }}
      >
        <MagnifyingGlass weight="bold" /> {Math.round(cam.scale * 100)}%
      </motion.div>
    </motion.div>
  )
}
