/**
 * The CV template — a through-line element for Scenes 9–12.
 *
 * Starts as a blank outline (placeholder bars) and fills in one section per
 * scene: name → Education → Experience → Skills. Sections live in fixed
 * slots so the page never reflows; each new section types itself in with
 * the same per-character stagger, and the newest section is softly
 * highlighted so the audience's eye lands on it.
 *
 * Sizes use container-query units (cqw) so the page scales as one object.
 */
import { motion, AnimatePresence } from 'motion/react'
import { colors } from '../../styles/theme'
import { TypeText } from '../Typography'

/** Placeholder bar that "draws" from the left. */
function Bar({ w, delay = 0, tone = colors.line, h = 1.6 }: { w: string; delay?: number; tone?: string; h?: number }) {
  return (
    <motion.div
      className="rounded-full"
      style={{ width: w, height: `${h}cqw`, background: tone, transformOrigin: 'left center' }}
      initial={{ scaleX: 0 }}
      animate={{ scaleX: 1 }}
      transition={{ duration: 0.6, delay, ease: [0.22, 1, 0.36, 1] }}
    />
  )
}

function SectionLabel({ children }: { children: string }) {
  return (
    <div className="font-bold uppercase text-accent" style={{ fontSize: '3.1cqw', letterSpacing: '0.14em' }}>
      {children}
    </div>
  )
}

/** A slot that shows dashed "blank" rows until it is filled. */
function Slot({
  filled,
  active,
  blankRows,
  children,
}: {
  filled: boolean
  active: boolean
  blankRows: number
  children: React.ReactNode
}) {
  return (
    <div className="relative" style={{ padding: '2.4cqw 3cqw', margin: '0 -3cqw' }}>
      {/* soft highlight behind the newest section */}
      <motion.div
        className="absolute inset-0 rounded-[2.5cqw]"
        style={{ background: colors.accentSoft }}
        initial={false}
        animate={{ opacity: active ? 1 : 0 }}
        transition={{ duration: 0.5 }}
      />
      <motion.div
        className="absolute bottom-[12%] left-0 top-[12%] rounded-full bg-accent"
        style={{ width: '0.9cqw' }}
        initial={false}
        animate={{ scaleY: active ? 1 : 0, opacity: active ? 1 : 0 }}
        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
      />
      <div className="relative">
        <AnimatePresence mode="wait" initial={false}>
          {filled ? (
            <motion.div key="filled" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }}>
              {children}
            </motion.div>
          ) : (
            <motion.div
              key="blank"
              className="flex flex-col"
              style={{ gap: '2cqw' }}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.25 }}
            >
              <div className="rounded-full border-2 border-dashed border-line" style={{ width: '28%', height: '3cqw' }} />
              {Array.from({ length: blankRows }).map((_, i) => (
                <div key={i} className="rounded-full border-2 border-dashed border-line" style={{ width: `${82 - i * 18}%`, height: '3cqw' }} />
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}

const SKILLS = ['Communication', 'Excel', 'Teamwork', 'Spanish']

export interface CVTemplateProps {
  /** 0 = name only, 1 = +Education, 2 = +Experience, 3 = +Skills. */
  step: number
  /** Delay before this scene's new row starts typing. */
  rowDelay?: number
}

export function CVTemplate({ step, rowDelay = 0.6 }: CVTemplateProps) {
  return (
    <div
      className="relative overflow-hidden rounded-[3cqw] bg-white"
      style={{
        containerType: 'inline-size',
        width: '100%',
        aspectRatio: '0.74',
        border: `3px solid ${colors.ink}`,
        boxShadow: `10px 10px 0 ${colors.ink}`,
      }}
    >
      {/* folded corner */}
      <svg viewBox="0 0 40 40" className="absolute right-0 top-0" style={{ width: '11cqw' }} aria-hidden>
        <path d="M0 0 H40 V40 Z" fill={colors.paper} />
        <path d="M0 0 L40 40 H6 Q0 40 0 34 Z" fill={colors.soft} stroke={colors.ink} strokeWidth="2.5" strokeLinejoin="round" />
      </svg>

      <div className="flex h-full flex-col" style={{ padding: '7cqw 8cqw', gap: '1.2cqw' }}>
        {/* ------------------------------------------------ header */}
        <div className="flex items-center" style={{ gap: '4cqw', marginBottom: '2cqw' }}>
          <svg viewBox="0 0 60 60" style={{ width: '17cqw', flex: 'none' }} aria-hidden>
            <circle cx="30" cy="30" r="29" fill={colors.accentSoft} />
            <circle cx="30" cy="26" r="11" fill={colors.skin} />
            <path d="M19 24 Q19 12 31 13 Q42 14 41 24 Q35 18 25 19 Z" fill={colors.hair} />
            <path d="M10 52 Q30 34 50 52" fill={colors.accent} />
          </svg>
          <div className="flex min-w-0 flex-1 flex-col" style={{ gap: '2cqw' }}>
            <div className="heading leading-none text-ink" style={{ fontSize: '7.2cqw', letterSpacing: '-0.03em', minHeight: '7.4cqw' }}>
              <TypeText text="Hi, I'm Alex" delay={1.3} caret={step === 0} />
            </div>
            <Bar w="70%" delay={0.5} />
            <Bar w="48%" delay={0.62} />
          </div>
        </div>
        <div style={{ height: 2, background: colors.line, marginBottom: '1cqw' }} />

        {/* --------------------------------------------- Education */}
        <Slot filled={step >= 1} active={step === 1} blankRows={1}>
          <SectionLabel>Education</SectionLabel>
          <div className="font-semibold text-ink" style={{ fontSize: '4.1cqw', marginTop: '1.6cqw' }}>
            <TypeText text="Bachelor's Degree — University — 2026" delay={rowDelay} caret={step === 1} perChar={0.03} />
          </div>
        </Slot>

        {/* -------------------------------------------- Experience */}
        <Slot filled={step >= 2} active={step === 2} blankRows={2}>
          <SectionLabel>Experience</SectionLabel>
          <div className="font-semibold text-ink" style={{ fontSize: '4.1cqw', marginTop: '1.6cqw' }}>
            <TypeText text="Intern — Local Business — Summer 2026" delay={rowDelay} caret={step === 2} />
          </div>
          <div className="flex flex-col" style={{ gap: '1.4cqw', marginTop: '2cqw' }}>
            <Bar w="86%" delay={rowDelay + 1.2} />
            <Bar w="64%" delay={rowDelay + 1.35} />
          </div>
        </Slot>

        {/* ------------------------------------------------ Skills */}
        <Slot filled={step >= 3} active={step === 3} blankRows={1}>
          <SectionLabel>Skills</SectionLabel>
          <div className="flex flex-wrap" style={{ gap: '1.8cqw', marginTop: '2cqw' }}>
            {SKILLS.map((s, i) => (
              <motion.span
                key={s}
                className="rounded-full font-semibold"
                style={{
                  fontSize: '3.6cqw',
                  padding: '1cqw 3cqw',
                  background: i === 0 ? colors.accent : colors.soft,
                  color: i === 0 ? '#fff' : colors.ink,
                  border: `2px solid ${i === 0 ? colors.accent : colors.line}`,
                }}
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: [0.8, 1.06, 1] }}
                transition={{ duration: 0.4, delay: rowDelay + i * 0.08, ease: 'easeOut' }}
              >
                {s}
              </motion.span>
            ))}
          </div>
        </Slot>
      </div>
    </div>
  )
}
