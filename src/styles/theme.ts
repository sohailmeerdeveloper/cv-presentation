/**
 * Design tokens shared by every scene.
 *
 * Colours and type sizes are mirrored as Tailwind theme tokens in
 * `src/styles/index.css` (`bg-paper`, `text-ink`, `text-title`, …). This file
 * holds the same palette for places that need raw values (SVG fills) plus the
 * single motion language every scene imports — no scene re-types a number.
 */
import type { Transition, Variants } from 'motion/react'
import { getDirection } from '../lib/direction'

export const colors = {
  ink: '#111317',
  paper: '#FAFAF8',
  accent: '#3B5BFF',
  mute: '#8A8F98',
  /* Quiet supporting tints derived from the palette (illustration-only). */
  line: '#DCDDE1',
  soft: '#EEF0F6',
  accentSoft: '#E4E9FF',
  skin: '#F2C9A8',
  skinShade: '#E3B08C',
  hair: '#2A2D34',
  pants: '#2A2F3A',
  space: '#07080D',
} as const

/* ------------------------------------------------------------------ easing */

/** "ease-out-expo"-like curve used for every standard entrance. */
export const EASE_OUT_EXPO = [0.22, 1, 0.36, 1] as const
/** Slow start, fast middle, gentle landing — the camera zoom curve. */
export const EASE_ZOOM = [0.76, 0, 0.24, 1] as const

/* ---------------------------------------------------------------- timings */

export const motionTokens = {
  enter: { duration: 0.6, ease: EASE_OUT_EXPO, rise: 24 },
  exit: { duration: 0.35, ease: 'easeIn' as const, rise: 16 },
  stagger: 0.08,
  lineDraw: { duration: 1.1, ease: 'easeInOut' as const },
  zoomIn: { duration: 2.2, ease: EASE_ZOOM },
  zoomOut: { duration: 1.8, ease: EASE_ZOOM },
  pop: { duration: 0.4 },
} as const

/**
 * Standard entrance transition. `delay` is only set when given, so that a
 * parent's `staggerChildren` timing is not overridden by an explicit 0.
 */
export const enterTransition = (delay?: number): Transition => ({
  duration: motionTokens.enter.duration,
  ease: EASE_OUT_EXPO,
  ...(typeof delay === 'number' ? { delay } : {}),
})

/**
 * Standard content variants: fade + rise 24px in, fade + continue upward
 * 16px out. Direction-aware — when the presenter presses Back the axes flip,
 * so content visibly travels the "other way".
 *
 * Variants are functions so the direction is read at animation time (not at
 * render time), which means elements that are *already exiting* still pick up
 * the right direction.
 */
export const fadeRise: Variants = {
  hidden: () => ({ opacity: 0, y: getDirection() >= 0 ? motionTokens.enter.rise : -motionTokens.enter.rise }),
  show: (delay?: number) => ({ opacity: 1, y: 0, transition: enterTransition(delay) }),
  exit: () => ({
    opacity: 0,
    y: getDirection() >= 0 ? -motionTokens.exit.rise : motionTokens.exit.rise,
    transition: { duration: motionTokens.exit.duration, ease: 'easeIn' },
  }),
}

/** A container that just staggers its children's `fadeRise`. */
export const staggerParent = (stagger: number = motionTokens.stagger, delayChildren = 0): Variants => ({
  hidden: {},
  show: { transition: { staggerChildren: stagger, delayChildren } },
  exit: { transition: { staggerChildren: 0.03, staggerDirection: -1 } },
})

/** Whole-scene wrapper used by SceneManager for normal scenes. */
export const sceneVariants: Variants = {
  hidden: { opacity: 1 },
  show: { opacity: 1 },
  exit: () => ({
    opacity: 0,
    y: getDirection() >= 0 ? -motionTokens.exit.rise : motionTokens.exit.rise,
    transition: { duration: motionTokens.exit.duration, ease: 'easeIn' },
  }),
}
