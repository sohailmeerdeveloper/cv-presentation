/**
 * <Character /> — the one reusable illustrated person used in every scene.
 *
 * A friendly, flat, geometric figure drawn as inline SVG. Every body part is
 * its own <motion.g> so scenes animate the *same* person by changing props,
 * never by redrawing:
 *
 *   head      ears, face, hair, eyes (blink), mouth, cheeks
 *   torso     shirt with a small V-neck
 *   leftArm   upper arm → forearm → hand   (pivots at shoulder, then elbow)
 *   rightArm  upper arm → forearm → hand   (waves)
 *   legs      a "stand" and a "sit" variant, cross-faded
 *   cap       optional graduation cap that "plops" onto the head
 *
 * Pivots: every rotating group uses `transform-box: view-box` with an
 * explicit `transform-origin` in viewBox units, so a shoulder or elbow is an
 * exact point on the drawing rather than a fuzzy bounding-box guess.
 */
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { motion, AnimatePresence, type MotionStyle } from 'motion/react'
import { colors } from '../styles/theme'
import { GradCap } from './illustrations/GradCap'

export type Pose = 'stand' | 'sit'

export interface CharacterProps {
  /** Shirt colour. */
  outfit?: string
  /** Trousers colour. */
  pants?: string
  hair?: string
  skin?: string
  /** Hairstyle: short crop or a side-swept fringe. */
  hairStyle?: 'crop' | 'swoop'
  pose?: Pose
  /** Change this number to trigger a wave (0 = never). */
  waveKey?: number
  /** Delay (s) before the wave triggered by `waveKey` starts. */
  waveDelay?: number
  /** Wave again on a loop, every N seconds (idle hello). */
  waveEvery?: number
  /** Occasional idle blinking. */
  blink?: boolean
  /** Show the graduation cap (animates in when it turns true). */
  cap?: boolean
  /** Small hand-bob on the keyboard while seated. */
  typing?: boolean
  /** Gentle breathing bob on the whole upper body. */
  breathe?: boolean
  /** Anything drawn in front of the figure (e.g. the desk), same viewBox. */
  foreground?: ReactNode
  /** Anything drawn behind the figure (e.g. a chair), same viewBox. */
  background?: ReactNode
  className?: string
  style?: React.CSSProperties
  title?: string
}

/** The drawing's coordinate system. Head ~y64, feet ~y306. */
export const CHARACTER_VIEWBOX = '-70 -50 340 400'

const SIT_DROP = 34 // how far the upper body sinks when seated

const pivot = (x: number, y: number): MotionStyle => ({
  transformBox: 'view-box',
  // Motion manages transform-origin itself; originX/Y are the supported way
  // to set it, and with view-box they are plain viewBox coordinates.
  originX: `${x}px`,
  originY: `${y}px`,
})

export function Character({
  outfit = '#4A5060',
  pants = colors.pants,
  hair = colors.hair,
  skin = colors.skin,
  hairStyle = 'crop',
  pose = 'stand',
  waveKey = 0,
  waveDelay = 0,
  waveEvery,
  blink = true,
  cap = false,
  typing = false,
  breathe = true,
  foreground,
  background,
  className,
  style,
  title = 'Illustrated person',
}: CharacterProps) {
  const seated = pose === 'sit'

  /* ------------------------------------------------------------- waving */
  const [waveRun, setWaveRun] = useState(0)
  useEffect(() => {
    if (!waveKey) return
    const t = setTimeout(() => setWaveRun((n) => n + 1), waveDelay * 1000)
    return () => clearTimeout(t)
  }, [waveKey, waveDelay])
  useEffect(() => {
    if (!waveEvery) return
    const t = setInterval(() => setWaveRun((n) => n + 1), waveEvery * 1000)
    return () => clearInterval(t)
  }, [waveEvery])

  /* ------------------------------------------------------------ blinking */
  const [blinkRun, setBlinkRun] = useState(0)
  const blinkTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  useEffect(() => {
    if (!blink) return
    const schedule = () => {
      // "Random-ish": every ~3–5 s so it never feels mechanical.
      blinkTimer.current = setTimeout(() => {
        setBlinkRun((n) => n + 1)
        schedule()
      }, 3000 + Math.random() * 2200)
    }
    schedule()
    return () => clearTimeout(blinkTimer.current)
  }, [blink])

  // A wave is "active" only while it plays, so later prop changes (e.g. the
  // switch to a seated pose) never replay it.
  const [waveActive, setWaveActive] = useState(0)
  useEffect(() => {
    if (!waveRun) return
    setWaveActive(waveRun)
    const t = setTimeout(() => setWaveActive(0), 1700)
    return () => clearTimeout(t)
  }, [waveRun])
  // Arms at rest: hanging (stand) or reaching to the keyboard (sit).
  const restUpperR = seated ? 14 : 0
  const restUpperL = seated ? -14 : 0
  const restForeR = seated ? 26 : 0
  const restForeL = seated ? -26 : 0

  return (
    <svg viewBox={CHARACTER_VIEWBOX} className={className} style={style} role="img" aria-label={title} overflow="visible">
      {background}

      {/* ---------------------------------------------------------- legs */}
      <motion.g
        data-part="legs"
        initial={false}
        animate={{ opacity: seated ? 0 : 1 }}
        transition={{ duration: 0.4 }}
      >
        <line x1="83" y1="208" x2="82" y2="298" stroke={pants} strokeWidth="24" strokeLinecap="round" />
        <line x1="117" y1="208" x2="118" y2="298" stroke={pants} strokeWidth="24" strokeLinecap="round" />
        <ellipse cx="76" cy="306" rx="18" ry="9" fill={colors.ink} />
        <ellipse cx="124" cy="306" rx="18" ry="9" fill={colors.ink} />
      </motion.g>
      <motion.g
        data-part="legs-seated"
        initial={false}
        animate={{ opacity: seated ? 1 : 0 }}
        transition={{ duration: 0.4 }}
      >
        {/* thighs come toward us (short), shins drop to the floor */}
        <line x1="84" y1="244" x2="80" y2="268" stroke={pants} strokeWidth="26" strokeLinecap="round" />
        <line x1="116" y1="244" x2="120" y2="268" stroke={pants} strokeWidth="26" strokeLinecap="round" />
        <line x1="80" y1="270" x2="78" y2="318" stroke={pants} strokeWidth="22" strokeLinecap="round" />
        <line x1="120" y1="270" x2="122" y2="318" stroke={pants} strokeWidth="22" strokeLinecap="round" />
        <ellipse cx="74" cy="326" rx="17" ry="8" fill={colors.ink} />
        <ellipse cx="126" cy="326" rx="17" ry="8" fill={colors.ink} />
      </motion.g>

      {/* ---------------------------------------------------- upper body */}
      <motion.g initial={false} animate={{ y: seated ? SIT_DROP : 0 }} transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}>
        <motion.g
          animate={breathe ? { y: [0, -1.6, 0] } : { y: 0 }}
          transition={breathe ? { duration: 3.6, repeat: Infinity, ease: 'easeInOut' } : undefined}
        >
          {/* left arm (viewer's left) */}
          <Arm
            side="left"
            outfit={outfit}
            skin={skin}
            upper={restUpperL}
            fore={restForeL}
            typing={typing && seated}
          />

          {/* torso */}
          <motion.g data-part="torso">
            <rect x="93" y="94" width="14" height="16" rx="4" fill={colors.skinShade} />
            <path
              d="M60 132 Q60 106 84 104 L116 104 Q140 106 140 132 L140 210 Q140 218 132 218 L68 218 Q60 218 60 210 Z"
              fill={outfit}
            />
            <path d="M89 104 L100 120 L111 104 Z" fill={skin} />
            {/* a little pocket line keeps the flat shirt from feeling empty */}
            <path d="M118 140 h12" stroke={colors.paper} strokeOpacity="0.35" strokeWidth="3" strokeLinecap="round" />
          </motion.g>

          {/* right arm (viewer's right) — the waving one */}
          <Arm
            side="right"
            outfit={outfit}
            skin={skin}
            upper={restUpperR}
            fore={restForeR}
            waveRun={waveActive}
            typing={typing && seated}
          />

          {/* head */}
          <motion.g data-part="head">
            <circle cx="64" cy="68" r="7" fill={skin} />
            <circle cx="136" cy="68" r="7" fill={skin} />
            <circle cx="100" cy="64" r="37" fill={skin} />
            {hairStyle === 'crop' ? (
              <path
                d="M63 66 C58 34 84 20 104 22 C128 24 142 40 137 66 C131 52 121 44 104 42 C92 48 74 50 63 66 Z"
                fill={hair}
              />
            ) : (
              <path
                d="M63 70 C56 34 86 18 108 22 C132 26 144 46 137 70 C132 58 128 50 122 46 C108 56 84 58 66 56 C64 60 63 64 63 70 Z"
                fill={hair}
              />
            )}
            {/* eyes — blink is a quick scaleY squash */}
            <motion.g
              key={blinkRun}
              initial={false}
              animate={blinkRun ? { scaleY: [1, 0.1, 1] } : undefined}
              transition={{ duration: 0.15 }}
              style={pivot(100, 68)}
            >
              <circle cx="87" cy="68" r="4" fill={colors.ink} />
              <circle cx="113" cy="68" r="4" fill={colors.ink} />
            </motion.g>
            <circle cx="79" cy="81" r="5.5" fill="#F09A8A" opacity="0.45" />
            <circle cx="121" cy="81" r="5.5" fill="#F09A8A" opacity="0.45" />
            <path d="M91 84 Q100 92 109 84" stroke={colors.ink} strokeWidth="3" strokeLinecap="round" fill="none" />
          </motion.g>

          {/* graduation cap */}
          <AnimatePresence>{cap && <GradCap key="cap" />}</AnimatePresence>
        </motion.g>
      </motion.g>

      {foreground}
    </svg>
  )
}

/* ------------------------------------------------------------------ Arm */

interface ArmProps {
  side: 'left' | 'right'
  outfit: string
  skin: string
  /** resting rotation of the upper arm (deg) */
  upper: number
  /** resting rotation of the forearm (deg) */
  fore: number
  /** >0 → play a wave (changing the number replays it) */
  waveRun?: number
  typing?: boolean
}

/**
 * One arm: an upper-arm group pivoting at the shoulder containing a forearm
 * group pivoting at the elbow. The wave raises the upper arm, then swings
 * the forearm through the spec's [-10, 35, -10, 35, -10] keyframes.
 */
function Arm({ side, outfit, skin, upper, fore, waveRun = 0, typing = false }: ArmProps) {
  const s = side === 'right' ? 1 : -1
  const shoulder = { x: 100 + 34 * s, y: 116 }
  const elbow = { x: 100 + 46 * s, y: 160 }
  const hand = { x: 100 + 50 * s, y: 202 }

  const waveTimes = [0, 0.2, 0.36, 0.52, 0.68, 0.84, 1]
  const upperAnim =
    waveRun > 0
      ? { rotate: [upper, -150, -150, -150, -150, -150, upper] }
      : { rotate: upper }
  const foreAnim =
    waveRun > 0
      ? { rotate: [fore, -10, 35, -10, 35, -10, fore] }
      : typing
        ? { rotate: [fore, fore - 7 * s, fore] }
        : { rotate: fore }

  return (
    <motion.g
      data-part={side === 'right' ? 'rightArm' : 'leftArm'}
      key={`upper-${waveRun}`}
      initial={false}
      animate={upperAnim}
      transition={
        waveRun > 0
          ? { duration: 1.6, times: waveTimes, ease: 'easeInOut' }
          : { duration: 0.4, ease: [0.22, 1, 0.36, 1] }
      }
      style={pivot(shoulder.x, shoulder.y)}
    >
      <line x1={shoulder.x} y1={shoulder.y} x2={elbow.x} y2={elbow.y} stroke={outfit} strokeWidth="18" strokeLinecap="round" />
      <motion.g
        key={`fore-${waveRun}-${typing}`}
        initial={false}
        animate={foreAnim}
        transition={
          waveRun > 0
            ? { duration: 1.6, times: waveTimes, ease: 'easeInOut' }
            : typing
              ? { duration: 0.34, repeat: Infinity, ease: 'easeInOut', delay: side === 'right' ? 0.17 : 0 }
              : { duration: 0.4, ease: [0.22, 1, 0.36, 1] }
        }
        style={pivot(elbow.x, elbow.y)}
      >
        <line x1={elbow.x} y1={elbow.y} x2={hand.x} y2={hand.y - 6} stroke={skin} strokeWidth="14" strokeLinecap="round" />
        <circle cx={hand.x} cy={hand.y} r="10" fill={skin} />
      </motion.g>
    </motion.g>
  )
}
