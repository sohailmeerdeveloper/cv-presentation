/**
 * SceneManager — the projector view.
 *
 * Holds the ordered scene list and renders the active one inside a single
 * `AnimatePresence mode="wait"`, so a scene's exit always finishes before
 * the next scene's entrance begins.
 *
 * Two deliberate exceptions are handled by *grouping*: scenes that must
 * feel like one continuous camera move share a presence key, so the same
 * component stays mounted and simply animates to its next state:
 *
 *   "dive"   Scenes 1–2   (title → zoom through the O → CV signpost)
 *   "build"  Scenes 9–13  (CV fills in → reverse zoom back to the title)
 *
 * The position (scene index + beat) comes from useRealtimeControl, i.e. the
 * phone remote; the arrow keys are a local fallback.
 */
import { useEffect, useRef, type ReactNode } from 'react'
import { AnimatePresence, motion, type Variants } from 'motion/react'
import type { RealtimeControl } from '../hooks/useRealtimeControl'
import { comparePositions, type Position } from '../lib/sceneConfig'
import { setDirection } from '../lib/direction'
import { sceneVariants } from '../styles/theme'
import { TitleDiveSequence } from '../scenes/Scene01_02_TitleDive'
import { Scene03WhatIsCV } from '../scenes/Scene03WhatIsCV'
import { Scene04Definition } from '../scenes/Scene04Definition'
import { Scene05CvVsResume } from '../scenes/Scene05CvVsResume'
import { Scene06WhyItMatters } from '../scenes/Scene06WhyItMatters'
import { Scene07WhereUsed } from '../scenes/Scene07WhereUsed'
import { Scene08Handoff } from '../scenes/Scene08Handoff'
import { BuildSequence } from '../scenes/Scene09_13_BuildSequence'
import { Scene14ThankYou } from '../scenes/Scene14ThankYou'
import { ScreenChrome } from './ScreenChrome'

interface SceneEntry {
  /** AnimatePresence key — equal keys = one continuous component. */
  group: string
  render: (pos: Position) => ReactNode
  /** Optional override of the standard exit. */
  exit?: Variants
}

/** Scene 2's exit: the landed world fades and settles back slightly. */
const diveExit: Variants = {
  hidden: { opacity: 1 },
  show: { opacity: 1 },
  exit: { opacity: 0, scale: 0.96, transition: { duration: 0.5, ease: 'easeIn' } },
}

/** The ordered scene array (index = scene number − 1). */
export const SCENE_ENTRIES: SceneEntry[] = [
  /* 1  */ { group: 'dive', render: (p) => <TitleDiveSequence index={p.index} />, exit: diveExit },
  /* 2  */ { group: 'dive', render: (p) => <TitleDiveSequence index={p.index} />, exit: diveExit },
  /* 3  */ { group: 's3', render: () => <Scene03WhatIsCV /> },
  /* 4  */ { group: 's4', render: () => <Scene04Definition /> },
  /* 5  */ { group: 's5', render: () => <Scene05CvVsResume /> },
  /* 6  */ { group: 's6', render: (p) => <Scene06WhyItMatters beat={p.beat} /> },
  /* 7  */ { group: 's7', render: () => <Scene07WhereUsed /> },
  /* 8  */ { group: 's8', render: () => <Scene08Handoff /> },
  /* 9  */ { group: 'build', render: (p) => <BuildSequence index={p.index} /> },
  /* 10 */ { group: 'build', render: (p) => <BuildSequence index={p.index} /> },
  /* 11 */ { group: 'build', render: (p) => <BuildSequence index={p.index} /> },
  /* 12 */ { group: 'build', render: (p) => <BuildSequence index={p.index} /> },
  /* 13 */ { group: 'build', render: (p) => <BuildSequence index={p.index} /> },
  /* 14 */ { group: 's14', render: () => <Scene14ThankYou /> },
]

export function SceneManager({ control }: { control: RealtimeControl }) {
  const { position, navigateLocal } = control

  /* -------------------------------------------- direction bookkeeping */
  const prev = useRef<Position>(position)
  if (comparePositions(position, prev.current) !== 0) {
    // Set before the new tree renders so exit/enter variants read it.
    setDirection(comparePositions(position, prev.current) > 0 ? 1 : -1)
    prev.current = position
  }

  const entry = SCENE_ENTRIES[position.index]

  /* ---------------------------------------- keyboard fallback (← / →) */
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight' || e.key === 'PageDown' || e.key === ' ') {
        e.preventDefault()
        navigateLocal(1)
      } else if (e.key === 'ArrowLeft' || e.key === 'PageUp') {
        e.preventDefault()
        navigateLocal(-1)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [navigateLocal])

  return (
    <main className="stage bg-paper" data-scene={position.index + 1} data-beat={position.beat}>
      <AnimatePresence mode="wait">
        <motion.div
          key={entry.group}
          className="stage"
          variants={entry.exit ?? sceneVariants}
          initial="hidden"
          animate="show"
          exit="exit"
        >
          {entry.render(position)}
        </motion.div>
      </AnimatePresence>

      <ScreenChrome control={control} />
    </main>
  )
}
