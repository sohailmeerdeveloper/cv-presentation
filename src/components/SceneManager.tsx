/**
 * SceneManager — the projector view.
 *
 * A permanent animated Backdrop sits underneath. Slides are paper sheets
 * that arrive and leave *at the same time* (no blank gap): the old sheet
 * is thrown, folded or turned away on top while the next one flutters,
 * glides or drops in underneath. Each scene names its own enter + exit
 * style, so consecutive slides never move the same way twice.
 *
 * Scenes that must feel continuous share a `group` key and stay mounted:
 *   globe  scenes 1–2  (title → dive into the globe → "CV")
 *   build  scenes 9–16 (the CV fills in section by section)
 */
import { useEffect, useRef, type ReactNode } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import type { RealtimeControl } from '../hooks/useRealtimeControl'
import { comparePositions, type Position } from '../lib/sceneConfig'
import { setDirection } from '../lib/direction'
import { sheetVariants, type EnterStyle, type ExitStyle } from '../styles/theme'
import { Backdrop } from './Backdrop'
import { ScreenChrome } from './ScreenChrome'
import { TitleGlobe } from '../scenes/TitleGlobe'
import { SceneHandoff, SceneMeaning, SceneNeedJob, SceneVersus, SceneWhere, SceneWhy } from '../scenes/SohailScenes'
import { BuildSequence } from '../scenes/BuildSequence'
import { SceneThanks } from '../scenes/ThankYou'

interface SceneEntry {
  group: string
  /** 'sheet' = a paper page; 'open' = drawn straight on the night backdrop */
  kind: 'sheet' | 'open'
  enter: EnterStyle
  exit: ExitStyle
  render: (pos: Position, mountedAt: number) => ReactNode
}

const S = (group: string, enter: EnterStyle, exit: ExitStyle, render: SceneEntry['render']): SceneEntry => ({ group, kind: 'sheet', enter, exit, render })

export const SCENE_ENTRIES: SceneEntry[] = [
  /* 1  */ { group: 'globe', kind: 'open', enter: 'drop', exit: 'fold', render: (p, m) => <TitleGlobe landedTarget={p.index === 1} mountLanded={m === 1} /> },
  /* 2  */ { group: 'globe', kind: 'open', enter: 'drop', exit: 'fold', render: (p, m) => <TitleGlobe landedTarget={p.index === 1} mountLanded={m === 1} /> },
  /* 3  */ S('need-job', 'flutter', 'plane', (p) => <SceneNeedJob index={p.index} />),
  /* 4  */ S('meaning', 'glide', 'fold', (p) => <SceneMeaning index={p.index} />),
  /* 5  */ S('versus', 'unfold', 'toss', (p) => <SceneVersus index={p.index} />),
  /* 6  */ S('why', 'drop', 'turn', (p) => <SceneWhy index={p.index} beat={p.beat} />),
  /* 7  */ S('where', 'swing', 'plane', (p) => <SceneWhere index={p.index} />),
  /* 8  */ S('handoff', 'flutter', 'flyUp', (p) => <SceneHandoff index={p.index} />),
  /* 9  */ S('build', 'fromRight', 'plane', (p) => <BuildSequence index={p.index} />),
  /* 10 */ S('build', 'fromRight', 'plane', (p) => <BuildSequence index={p.index} />),
  /* 11 */ S('build', 'fromRight', 'plane', (p) => <BuildSequence index={p.index} />),
  /* 12 */ S('build', 'fromRight', 'plane', (p) => <BuildSequence index={p.index} />),
  /* 13 */ S('build', 'fromRight', 'plane', (p) => <BuildSequence index={p.index} />),
  /* 14 */ S('build', 'fromRight', 'plane', (p) => <BuildSequence index={p.index} />),
  /* 15 */ S('build', 'fromRight', 'plane', (p) => <BuildSequence index={p.index} />),
  /* 16 */ S('build', 'fromRight', 'plane', (p) => <BuildSequence index={p.index} />),
  /* 17 */ { group: 'outro', kind: 'open', enter: 'drop', exit: 'fold', render: () => <TitleGlobe landedTarget={false} mountLanded showCv={false} /> },
  /* 18 */ S('thanks', 'flutter', 'toss', (p) => <SceneThanks index={p.index} />),
]

const openVariants = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { duration: 0.8, delay: 0.2 } },
  exit: { opacity: 0, scale: 1.08, transition: { duration: 1.1, ease: 'easeIn' as const } },
}

export function SceneManager({ control }: { control: RealtimeControl }) {
  const { position, navigateLocal, keyboardLock } = control
  const kbLock = useRef(keyboardLock)
  kbLock.current = keyboardLock

  /* direction bookkeeping (set before the new tree renders) */
  const prev = useRef<Position>(position)
  if (comparePositions(position, prev.current) !== 0) {
    setDirection(comparePositions(position, prev.current) > 0 ? 1 : -1)
    prev.current = position
  }

  /* remember the index each group was mounted at */
  const entry = SCENE_ENTRIES[position.index]
  const mountedAt = useRef<{ group: string; index: number }>({ group: entry.group, index: position.index })
  if (mountedAt.current.group !== entry.group) mountedAt.current = { group: entry.group, index: position.index }

  /* keyboard + swipe fallback */
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      // a held-down key must not machine-gun through the slides
      if (e.repeat || e.ctrlKey || e.metaKey || e.altKey) return
      if (e.key === 'ArrowRight' || e.key === 'PageDown' || e.key === ' ' || e.key === 'Enter') {
        e.preventDefault()
        navigateLocal(1)
      } else if (e.key === 'ArrowLeft' || e.key === 'PageUp' || e.key === 'Backspace') {
        e.preventDefault()
        navigateLocal(-1)
      }
    }
    let sx = 0
    let sy = 0
    const onStart = (e: TouchEvent) => {
      sx = e.touches[0].clientX
      sy = e.touches[0].clientY
    }
    const onEnd = (e: TouchEvent) => {
      if (kbLock.current) return // locked: keyboard only
      const dx = e.changedTouches[0].clientX - sx
      const dy = e.changedTouches[0].clientY - sy
      if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.4) navigateLocal(dx < 0 ? 1 : -1)
    }
    window.addEventListener('keydown', onKey)
    window.addEventListener('touchstart', onStart, { passive: true })
    window.addEventListener('touchend', onEnd)
    return () => {
      window.removeEventListener('keydown', onKey)
      window.removeEventListener('touchstart', onStart)
      window.removeEventListener('touchend', onEnd)
    }
  }, [navigateLocal])

  return (
    <main className="stage" data-scene={position.index + 1} data-beat={position.beat} style={{ perspective: '1800px', perspectiveOrigin: '50% 40%' }}>
      <Backdrop />
      <AnimatePresence initial>
        {entry.kind === 'sheet' ? (
          <motion.section key={entry.group} className="sheet" variants={sheetVariants(entry.enter, entry.exit)} initial="hidden" animate="show" exit="exit">
            {entry.render(position, mountedAt.current.index)}
          </motion.section>
        ) : (
          <motion.section key={entry.group} className="stage" variants={openVariants} initial="hidden" animate="show" exit="exit" style={{ zIndex: 5 }}>
            {entry.render(position, mountedAt.current.index)}
          </motion.section>
        )}
      </AnimatePresence>
      <ScreenChrome control={control} />
    </main>
  )
}
