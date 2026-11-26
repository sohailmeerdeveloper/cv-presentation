/**
 * Scenes 9 → 13 — Building the CV, then the reverse zoom home.
 *
 *   Scene 9  (index 8)   Meet the graduate. Character enters from the left,
 *                        the blank CV template from the right; a wave; the
 *                        name types itself onto the header: "Hi, I'm Alex".
 *   Scene 10 (index 9)   Education — the cap plops onto the head; an
 *                        Education row types in.
 *   Scene 11 (index 10)  Experience — cross-fade to the seated pose at a desk
 *                        (hands bob on the keyboard); an Experience row.
 *   Scene 12 (index 11)  Skills — chips pop in with a quick stagger.
 *   Scene 13 (index 12)  The bookend: the whole build shrinks away
 *                        (scale 1 → 0.3, 0.6 s) while the landed world fades
 *                        back in and the camera zooms *out* (1.8 s) through
 *                        sky and stars, settling on the title exactly where
 *                        Scene 1 began.
 *
 * SceneManager keeps this component mounted for all five indices, so the
 * character, cap, desk and template genuinely persist and keep filling in.
 * The template also carries `layoutId="cv-template"` (inside a LayoutGroup)
 * so any change in its position animates smoothly instead of popping.
 * Only the heading/caption change per scene (standard exit → entrance).
 */
import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, LayoutGroup, motion } from 'motion/react'
import { Character } from '../components/Character'
import { Chair, Desk } from '../components/illustrations/Desk'
import { CVTemplate } from '../components/illustrations/CVTemplate'
import { BriefcaseIcon, DocumentIcon, Sparkle } from '../components/illustrations/Icons'
import { DotGrid, FloatingShapes } from '../components/Ambient'
import { PresenterLabel } from '../components/Typography'
import { ZoomWorld } from '../components/ZoomWorld'
import { colors, EASE_OUT_EXPO, fadeRise, motionTokens } from '../styles/theme'

const FIRST_INDEX = 8 // Scene 9
const OUTRO_STEP = 4 // Scene 13

const STEPS = [
  { heading: 'Let’s build one, step by step.', caption: 'Meet Alex — a new graduate with a blank CV.' },
  { heading: 'Education', caption: 'Your degree, your school, and when you graduated (or expect to).' },
  { heading: 'Experience', caption: 'Jobs, internships, or volunteer work — with a line or two on what you actually did.' },
  { heading: 'Skills — and a few extras.', caption: 'Languages, certifications, software — whatever’s relevant to the role.' },
]

const STEP_NAMES = ['Name', 'Education', 'Experience', 'Skills']

type WorldMode = 'hidden' | 'out' | 'returning'

export function BuildSequence({ index }: { index: number }) {
  const step = index - FIRST_INDEX
  // The step this component mounted at. (Using the live index at mount —
  // not the index that *triggered* the group — keeps rapid presses during
  // AnimatePresence's wait from leaving the state machine out of sync.)
  const mountStep = useRef(step).current

  /* ------------------------------------------- world (Scene 13) state */
  const [world, setWorld] = useState<WorldMode>(mountStep === OUTRO_STEP ? 'out' : 'hidden')
  // p the ZoomWorld starts from: 0 if we arrived straight at the title
  // (Back from Scene 14), 1 if it is fading in over the shrinking build.
  const worldStart = useRef<0 | 1>(mountStep === OUTRO_STEP ? 0 : 1)
  const cameBackFromWorld = useRef(false)
  const prevStep = useRef(step)

  useEffect(() => {
    const prev = prevStep.current
    prevStep.current = step
    if (step === OUTRO_STEP && prev !== OUTRO_STEP) {
      worldStart.current = 1
      setWorld('out')
      return
    }
    if (step !== OUTRO_STEP && prev === OUTRO_STEP) {
      // Zoom back *in* to the landed world, then reveal the build again.
      setWorld('returning')
      cameBackFromWorld.current = true
      const t = setTimeout(() => setWorld('hidden'), motionTokens.zoomOut.duration * 1000)
      return () => clearTimeout(t)
    }
  }, [step])

  const showBuild = step < OUTRO_STEP && world !== 'returning'
  const buildStep = Math.min(step, 3)

  return (
    <div className="stage">
      <AnimatePresence>
        {showBuild && (
          <motion.div
            key="build"
            className="stage"
            initial={cameBackFromWorld.current ? { scale: 0.3, opacity: 0 } : false}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.3, opacity: 0 }}
            transition={{ duration: 0.6, ease: EASE_OUT_EXPO }}
          >
            <BuildStage step={buildStep} firstEntry={!cameBackFromWorld.current && mountStep === 0} />
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {world !== 'hidden' && (
          <motion.div
            key="world"
            className="stage"
            initial={{ opacity: worldStart.current === 1 ? 0 : 1 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.6 }}
          >
            <ZoomWorld
              initial={worldStart.current}
              target={world === 'out' ? 0 : 1}
              duration={motionTokens.zoomOut.duration}
              titleEntrance={worldStart.current === 0}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

/* ================================================================ stage */

function BuildStage({ step, firstEntry }: { step: number; firstEntry: boolean }) {
  const seated = step >= 2
  const current = STEPS[step]

  return (
    <LayoutGroup>
      <FloatingShapes opacity={0.28} />
      <DotGrid className="bottom-[5vh] left-[3vw]" cols={5} rows={4} />
      <PresenterLabel name="Asim" delay={firstEntry ? 1.4 : 0.3} />

      <div className="absolute inset-0 grid px-[5vw] pb-[6vh] pt-[9vh]" style={{ gridTemplateColumns: 'minmax(0,1fr) auto', gap: '4vw' }}>
        {/* ------------------------------------------- left column */}
        <div className="flex min-h-0 flex-col">
          <div style={{ minHeight: '22vh' }}>
            <AnimatePresence mode="wait">
              <motion.div key={step} initial="hidden" animate="show" exit="exit">
                <motion.h2 variants={fadeRise} className="heading text-title text-ink">
                  {step === 0 ? (
                    current.heading
                  ) : (
                    <>
                      <span className="mr-[0.25em] text-accent">{step + 1}.</span>
                      {current.heading}
                    </>
                  )}
                </motion.h2>
                <motion.p variants={fadeRise} custom={0.08} className="mt-[1.6vh] max-w-[46vw] text-body text-mute">
                  {current.caption}
                </motion.p>
              </motion.div>
            </AnimatePresence>
          </div>

          <Stepper step={step} />

          {/* character area */}
          <div className="relative mt-[2vh] min-h-0 flex-1">
            <motion.div
              className="absolute inset-0 flex items-end justify-center"
              initial={firstEntry ? { opacity: 0, x: -48, y: 24 } : false}
              animate={{ opacity: 1, x: 0, y: 0 }}
              transition={{ duration: 0.6, ease: EASE_OUT_EXPO, delay: firstEntry ? 0.15 : 0 }}
            >
              <div className="relative h-full" style={{ aspectRatio: '340 / 400', maxWidth: '100%' }}>
                <Character
                  outfit={colors.accent}
                  hair="#4B3426"
                  hairStyle="swoop"
                  pose={seated ? 'sit' : 'stand'}
                  waveKey={firstEntry ? 1 : 0}
                  waveDelay={0.8}
                  cap={step >= 1}
                  typing={seated}
                  className="h-full w-full"
                  title="Alex, the example graduate"
                  background={<AnimatePresence>{seated && <Chair key="chair" />}</AnimatePresence>}
                  foreground={<AnimatePresence>{seated && <Desk key="desk" typing />}</AnimatePresence>}
                />
                <StepBadge step={step} />
              </div>
            </motion.div>
          </div>
        </div>

        {/* ------------------------------------------ CV template */}
        <motion.div
          layoutId="cv-template"
          className="self-center"
          style={{ width: 'min(60vh, 44vw)' }}
          initial={firstEntry ? { opacity: 0, x: 48, y: 24 } : false}
          animate={{ opacity: 1, x: 0, y: 0 }}
          transition={{ duration: 0.6, ease: EASE_OUT_EXPO, delay: firstEntry ? 0.25 : 0 }}
        >
          <motion.div animate={{ rotate: [-0.6, 0.6, -0.6] }} transition={{ duration: 7, repeat: Infinity, ease: 'easeInOut' }}>
            <CVTemplate step={step} />
          </motion.div>
        </motion.div>
      </div>
    </LayoutGroup>
  )
}

/* -------------------------------------------------------------- stepper */

/** Name → Education → Experience → Skills, joined by a line that fills. */
function Stepper({ step }: { step: number }) {
  return (
    <div className="flex items-center" style={{ gap: 0 }}>
      {STEP_NAMES.map((name, i) => (
        <div key={name} className="flex items-center">
          {i > 0 && (
            <div className="relative h-[3px] overflow-hidden rounded-full bg-line" style={{ width: 'clamp(1.2rem, 3vw, 3.5rem)' }}>
              <motion.div
                className="absolute inset-0 bg-accent"
                initial={false}
                animate={{ scaleX: step >= i ? 1 : 0 }}
                transition={{ duration: 0.6, ease: EASE_OUT_EXPO, delay: 0.2 }}
                style={{ transformOrigin: 'left' }}
              />
            </div>
          )}
          <motion.div
            className="flex items-center gap-[0.4em] rounded-full px-[0.7em] py-[0.25em] font-semibold"
            style={{ fontSize: 'clamp(0.7rem, 1vw, 1rem)' }}
            initial={false}
            animate={{
              backgroundColor: step === i ? colors.accent : step > i ? colors.accentSoft : 'rgba(0,0,0,0)',
              color: step === i ? '#ffffff' : step > i ? colors.accent : colors.mute,
            }}
            transition={{ duration: 0.4, delay: 0.25 }}
          >
            {name}
          </motion.div>
        </div>
      ))}
    </div>
  )
}

/* ---------------------------------------------------------- step badge */

/** A small floating prop beside the character that changes with the step. */
function StepBadge({ step }: { step: number }) {
  const content =
    step === 0 ? (
      <DocumentIcon size="100%" />
    ) : step === 1 ? (
      <svg viewBox="0 0 64 64" width="100%" height="100%" aria-hidden>
        {/* a rolled diploma with a ribbon */}
        <rect x="8" y="22" width="48" height="20" rx="10" fill="#fff" stroke={colors.ink} strokeWidth="3" />
        <circle cx="16" cy="32" r="6" fill="none" stroke={colors.ink} strokeWidth="3" />
        <path d="M36 22 V42" stroke={colors.accent} strokeWidth="5" />
        <path d="M36 42 L31 54 M36 42 L41 54" stroke={colors.accent} strokeWidth="4" strokeLinecap="round" />
      </svg>
    ) : step === 2 ? (
      <BriefcaseIcon size="100%" />
    ) : (
      <div className="relative h-full w-full">
        <div className="absolute left-0 top-[30%]">
          <Sparkle size={30} />
        </div>
        <div className="absolute right-[10%] top-0">
          <Sparkle size={20} color="#F5B83D" />
        </div>
        <div className="absolute bottom-0 right-[30%]">
          <Sparkle size={16} color={colors.mute} />
        </div>
      </div>
    )
  return (
    <div className="pointer-events-none absolute" style={{ right: '-6%', top: '8%', width: '22%', aspectRatio: '1' }}>
      <AnimatePresence mode="wait">
        <motion.div
          key={step}
          className="h-full w-full"
          initial={{ opacity: 0, scale: 0.5, rotate: -20 }}
          animate={{ opacity: 1, scale: 1, rotate: 0, y: [0, -10, 0] }}
          exit={{ opacity: 0, scale: 0.5, rotate: 20, transition: { duration: 0.25 } }}
          transition={{
            opacity: { duration: 0.4, delay: 0.5 },
            scale: { duration: 0.5, delay: 0.5, ease: [0.34, 1.56, 0.64, 1] },
            rotate: { duration: 0.5, delay: 0.5 },
            y: { duration: 3.2, repeat: Infinity, ease: 'easeInOut', delay: 1 },
          }}
        >
          {content}
        </motion.div>
      </AnimatePresence>
    </div>
  )
}
