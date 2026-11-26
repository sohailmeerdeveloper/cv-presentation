/**
 * Design tokens + the page-transition library.
 *
 * Every slide is a sheet of paper. Sheets never just fade: they arrive the
 * way paper moves through air (fluttering down, gliding in, unfolding) and
 * leave like it too (folded into a paper plane and thrown, folded shut,
 * page-turned, tossed away). Each scene picks one enter + one exit style
 * in sceneConfig, so consecutive slides move differently.
 */
import type { Transition, Variants } from 'motion/react'
import { getDirection } from '../lib/direction'

export const colors = {
  night: '#0E1726',
  night2: '#16233A',
  paper: '#FBF7EF',
  paper2: '#F3ECDF',
  ink: '#1B2433',
  ink2: '#3A4456',
  mute: '#7A8191',
  line: '#E3DAC8',
  accent: '#E8613C',
  accentSoft: '#FBE1D6',
  blue: '#2F5DA8',
  blueSoft: '#DFE8F7',
  teal: '#23897D',
  tealSoft: '#D8EFEB',
  marker: '#FFD84D',
  cream: '#F6EBD3',
} as const

export const EASE_OUT = [0.22, 1, 0.36, 1] as const
export const EASE_IN_OUT = [0.65, 0, 0.35, 1] as const
export const EASE_BACK = [0.34, 1.56, 0.64, 1] as const

/* ============================================================ sheet moves */

export type EnterStyle = 'flutter' | 'glide' | 'drop' | 'unfold' | 'swing' | 'fromRight'
export type ExitStyle = 'plane' | 'fold' | 'turn' | 'toss' | 'slideLeft' | 'flyUp'

/** Entering sheets wait a beat so the outgoing one visibly starts leaving. */
const ENTER_DELAY = 0.28

const enterMoves: Record<EnterStyle, { from: Record<string, unknown>; to: Record<string, unknown>; t: Transition }> = {
  // a loose page drifting down through the air, swaying side to side
  flutter: {
    from: { opacity: 1, y: '-115vh', x: '-8vw', rotate: -16, rotateX: 55, rotateY: 0, scale: 0.9 },
    to: {
      opacity: 1,
      y: ['-115vh', '-46vh', '-14vh', '2vh', '0vh'],
      x: ['-8vw', '7vw', '-4vw', '1vw', '0vw'],
      rotate: [-16, 11, -6, 1.5, 0],
      rotateX: [55, -22, 14, -4, 0],
      rotateY: 0,
      scale: [0.9, 0.95, 0.98, 1, 1],
    },
    t: { duration: 1.5, ease: 'easeOut', times: [0, 0.3, 0.6, 0.85, 1], delay: ENTER_DELAY },
  },
  // swoops in from the lower left like a glider, then levels out
  glide: {
    from: { opacity: 1, x: '-115vw', y: '35vh', rotate: -24, rotateX: 0, rotateY: 35, scale: 0.7 },
    to: {
      opacity: 1,
      x: ['-115vw', '-40vw', '4vw', '0vw'],
      y: ['35vh', '-8vh', '-2vh', '0vh'],
      rotate: [-24, 8, -2, 0],
      rotateX: 0,
      rotateY: [35, 12, -4, 0],
      scale: [0.7, 0.9, 1.01, 1],
    },
    t: { duration: 1.3, ease: EASE_OUT, times: [0, 0.45, 0.8, 1], delay: ENTER_DELAY },
  },
  // dropped onto the desk from above, lands with a little bounce
  drop: {
    from: { opacity: 1, y: '-120vh', x: '0vw', rotate: 7, rotateX: 0, rotateY: 0, scale: 1.08 },
    to: { opacity: 1, y: '0vh', x: '0vw', rotate: 0, rotateX: 0, rotateY: 0, scale: 1 },
    t: { type: 'spring', stiffness: 70, damping: 11, mass: 1, delay: ENTER_DELAY },
  },
  // folds open from the bottom edge, like a card being opened
  unfold: {
    from: { opacity: 1, rotateX: -95, y: '0vh', x: '0vw', rotate: 0, rotateY: 0, scale: 1 },
    to: { opacity: 1, rotateX: [-95, 12, -4, 0], y: '0vh', x: '0vw', rotate: 0, rotateY: 0, scale: 1 },
    t: { duration: 1.2, ease: 'easeOut', times: [0, 0.6, 0.85, 1], delay: ENTER_DELAY },
  },
  // hinged at the left like a book page swinging shut onto the stack
  swing: {
    from: { opacity: 1, rotateY: 110, x: '0vw', y: '0vh', rotate: 0, rotateX: 0, scale: 1 },
    to: { opacity: 1, rotateY: [110, -8, 3, 0], x: '0vw', y: '0vh', rotate: 0, rotateX: 0, scale: 1 },
    t: { duration: 1.25, ease: 'easeOut', times: [0, 0.65, 0.85, 1], delay: ENTER_DELAY },
  },
  fromRight: {
    from: { opacity: 1, x: '110vw', y: '6vh', rotate: 12, rotateX: 0, rotateY: -25, scale: 0.92 },
    to: { opacity: 1, x: '0vw', y: '0vh', rotate: 0, rotateX: 0, rotateY: 0, scale: 1 },
    t: { type: 'spring', stiffness: 60, damping: 13, delay: ENTER_DELAY },
  },
}

const exitMoves: Record<ExitStyle, { to: Record<string, unknown>; t: Transition; origin?: string }> = {
  // folded into a paper plane and thrown up and away to the top-right
  plane: {
    to: {
      x: ['0vw', '-4vw', '30vw', '95vw'],
      y: ['0vh', '5vh', '-35vh', '-120vh'],
      rotate: [0, -6, -22, -38],
      rotateX: [0, 30, 58, 70],
      rotateY: [0, -12, -30, -40],
      scaleY: [1, 0.85, 0.35, 0.25],
      scaleX: [1, 0.95, 0.55, 0.3],
      opacity: [1, 1, 1, 0],
    },
    t: { duration: 1.35, ease: [0.5, 0, 0.75, 0], times: [0, 0.2, 0.6, 1] },
  },
  // the page folds itself shut, hinging away at the top edge
  fold: {
    origin: '50% 0%',
    to: { rotateX: [0, -20, -100], y: ['0vh', '1vh', '-6vh'], opacity: [1, 1, 0] },
    t: { duration: 1.0, ease: 'easeIn', times: [0, 0.3, 1] },
  },
  // turned over like a book page
  turn: {
    origin: '0% 50%',
    to: { rotateY: [0, -105], x: ['0vw', '-6vw'], opacity: [1, 0], scale: [1, 0.96] },
    t: { duration: 1.1, ease: EASE_IN_OUT },
  },
  // tossed away, spinning, into the bottom-right corner
  toss: {
    to: {
      x: ['0vw', '-3vw', '45vw', '80vw'],
      y: ['0vh', '-6vh', '30vh', '110vh'],
      rotate: [0, -8, 160, 420],
      scale: [1, 0.95, 0.45, 0.12],
      opacity: [1, 1, 1, 0],
    },
    t: { duration: 1.25, ease: [0.55, 0, 0.8, 0.3], times: [0, 0.15, 0.6, 1] },
  },
  slideLeft: {
    to: { x: ['0vw', '2vw', '-115vw'], rotate: [0, 1, -10], rotateY: [0, 0, 30] },
    t: { duration: 1.0, ease: [0.6, 0, 0.8, 0.4], times: [0, 0.15, 1] },
  },
  flyUp: {
    to: { y: ['0vh', '3vh', '-125vh'], rotate: [0, -2, 9], rotateX: [0, 10, 40], scale: [1, 0.98, 0.85] },
    t: { duration: 1.05, ease: [0.6, 0, 0.8, 0.4], times: [0, 0.18, 1] },
  },
}

/** When the presenter goes Back, everything travels the other way. */
const backEnter = {
  from: { opacity: 1, x: '-110vw', y: '0vh', rotate: -10, rotateX: 0, rotateY: 25, scale: 0.92 },
  to: { opacity: 1, x: '0vw', y: '0vh', rotate: 0, rotateX: 0, rotateY: 0, scale: 1 },
  t: { type: 'spring', stiffness: 65, damping: 14, delay: ENTER_DELAY } as Transition,
}
const backExit = {
  to: { x: ['0vw', '-2vw', '115vw'], rotate: [0, -1, 12], rotateY: [0, 0, -30] },
  t: { duration: 1.0, ease: [0.6, 0, 0.8, 0.4], times: [0, 0.15, 1] } as Transition,
}

/** Variants for one sheet, given its own enter/exit styles. */
export const sheetVariants = (enter: EnterStyle, exit: ExitStyle): Variants => ({
  hidden: () => {
    const m = getDirection() >= 0 ? enterMoves[enter] : backEnter
    return { ...m.from, zIndex: 10 }
  },
  show: () => {
    const m = getDirection() >= 0 ? enterMoves[enter] : backEnter
    return { ...m.to, zIndex: 10, transition: m.t }
  },
  exit: () => {
    const fwd = getDirection() >= 0
    const m = fwd ? exitMoves[exit] : backExit
    return {
      ...m.to,
      zIndex: 20,
      transformOrigin: (fwd && exitMoves[exit].origin) || '50% 50%',
      transition: { ...m.t, zIndex: { duration: 0 }, transformOrigin: { duration: 0 } },
    }
  },
})

/* ================================================== element entrances */

/**
 * Inner elements arrive from different sides instead of all rising the
 * same way. `custom` = delay in seconds.
 */
const side = (from: Record<string, number | string>): Variants => ({
  hidden: { opacity: 0, ...from },
  show: (delay = 0) => ({
    opacity: 1,
    x: 0,
    y: 0,
    rotate: 0,
    scale: 1,
    transition: { duration: 0.9, ease: EASE_OUT, delay },
  }),
})

export const fromLeft = side({ x: -80, rotate: -4 })
export const fromRight = side({ x: 80, rotate: 4 })
export const fromBelow = side({ y: 60 })
export const fromAbove = side({ y: -60 })
export const popIn: Variants = {
  hidden: { opacity: 0, scale: 0.4, rotate: -12 },
  show: (delay = 0) => ({
    opacity: 1,
    scale: 1,
    rotate: 0,
    transition: { delay, type: 'spring', stiffness: 260, damping: 15 },
  }),
}
