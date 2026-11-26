/**
 * ZoomWorld — the continuous "dive through the O" camera used by
 * Scenes 1 → 2 (zoom in) and Scenes 12 → 13 (zoom back out).
 *
 * Everything is driven by ONE motion value, `p` (0 = title, 1 = landed):
 *
 *   camera scale        60^p, transform-origin pinned to the centre of the
 *                       "o" in "Sohail" (exponential, so the zoom feels
 *                       like constant forward speed)
 *   title extras        "Asim", subtitle, glow cross-fade out over p 0–0.15
 *   portal              the world layer is clipped to a circle that starts
 *                       as exactly the O's inner hole and grows with it,
 *                       then opens to fill the screen — we fly *through* O
 *   starfield           fades in ≈ p .10–.28 (inside the O), counter-scales
 *   dusk sky            fades in ≈ p .60–.72 (atmospheric entry)
 *   daylight + hills    fades in ≈ p .80–.95, hills settle from 2.6× to 1×
 *   sign lettering      standard entrance once p has fully settled at 1
 *
 * Animating p to 0 plays the whole thing backwards, which is exactly the
 * Scene 12 → 13 reverse zoom.
 */
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { animate, motion, useMotionValue, useTransform, type MotionValue } from 'motion/react'
import { colors, EASE_ZOOM, fadeRise, motionTokens, staggerParent } from '../styles/theme'
import { Glow, FloatingShapes } from './Ambient'
import { Landscape, Signpost, Starfield } from './illustrations/World'

const ZOOM_MAX = 60

export interface ZoomWorldProps {
  /** Where p starts when this component mounts (0 title, 1 landed). */
  initial: 0 | 1
  /** Where p should be. Changing it plays the zoom. */
  target: 0 | 1
  /** Zoom duration (2.2 s in, 1.8 s out by default). */
  duration?: number
  /** Play the staggered title entrance on mount (only meaningful at p = 0). */
  titleEntrance?: boolean
}

/** Linear map helper clamped to [0,1]. */
const ramp = (v: number, a: number, b: number) => Math.min(1, Math.max(0, (v - a) / (b - a)))
const smooth = (t: number) => t * t * (3 - 2 * t)

export function ZoomWorld({ initial, target, duration, titleEntrance = true }: ZoomWorldProps) {
  const p = useMotionValue<number>(initial)
  const [landed, setLanded] = useState(initial === 1)
  const [atTitle, setAtTitle] = useState(initial === 0)

  /* ----------------------------------------------- measure the O's centre */
  const stageRef = useRef<HTMLDivElement>(null)
  const oRef = useRef<HTMLSpanElement>(null)
  const origin = useRef({ x: 0, y: 0, hole: 20, diag: 2000 })
  const originX = useMotionValue(0)
  const originY = useMotionValue(0)

  const measure = useCallback(() => {
    const stage = stageRef.current
    const o = oRef.current
    if (!stage || !o) return
    // offsetLeft/Top ignore CSS transforms, so this is correct even while
    // the camera is zoomed (e.g. when mounting directly at p = 1).
    let x = o.offsetWidth / 2
    let y = o.offsetHeight / 2
    let el: HTMLElement | null = o
    while (el && el !== stage) {
      x += el.offsetLeft
      y += el.offsetTop
      el = el.offsetParent as HTMLElement | null
    }
    const hole = o.offsetWidth * 0.28 // inner radius of the drawn ring
    const w = stage.clientWidth
    const h = stage.clientHeight
    const diag = Math.hypot(Math.max(x, w - x), Math.max(y, h - y)) * 1.05
    origin.current = { x, y, hole, diag }
    originX.set(x)
    originY.set(y)
    p.set(p.get()) // nudge derived values to recompute
  }, [originX, originY, p])

  useLayoutEffect(() => {
    measure()
    window.addEventListener('resize', measure)
    document.fonts?.ready.then(measure).catch(() => {})
    return () => window.removeEventListener('resize', measure)
  }, [measure])

  /* ------------------------------------------------------- drive the zoom */
  useEffect(() => {
    if (p.get() === target) {
      setLanded(target === 1)
      setAtTitle(target === 0)
      return
    }
    setLanded(false)
    setAtTitle(false)
    const controls = animate(p, target, {
      duration: duration ?? (target === 1 ? motionTokens.zoomIn.duration : motionTokens.zoomOut.duration),
      ease: EASE_ZOOM,
      onComplete: () => {
        setLanded(target === 1)
        setAtTitle(target === 0)
      },
    })
    return () => controls.stop()
  }, [duration, p, target])

  /* ----------------------------------------------------- derived values */
  const scale = useTransform(p, (v) => Math.pow(ZOOM_MAX, v))
  const transformOrigin = useTransform([originX, originY], ([x, y]) => `${x}px ${y}px`)
  const extrasOpacity = useTransform(p, (v) => 1 - ramp(v, 0, 0.15))

  // Portal: matches the O's hole, then opens to cover the whole screen.
  const clipPath = useTransform(p, (v) => {
    const { x, y, hole, diag } = origin.current
    const holeR = hole * Math.pow(ZOOM_MAX, v)
    const r = holeR + (diag - holeR) * smooth(ramp(v, 0.3, 0.6))
    return `circle(${Math.max(0, r - 0.5)}px at ${x}px ${y}px)`
  })
  const worldVisibility = useTransform(p, (v) => (v < 0.02 ? 'hidden' : 'visible'))

  // An opaque backdrop under the cross-fading layers, so the title camera
  // never shows through while one layer hands over to the next.
  const backdropOpacity = useTransform(p, (v) => ramp(v, 0.1, 0.28))
  const spaceOpacity = useTransform(p, (v) => ramp(v, 0.1, 0.28) * (1 - ramp(v, 0.62, 0.76)))
  const starScale = useTransform(p, (v) => 0.6 + ramp(v, 0.1, 0.76) * 1.6)
  const duskOpacity = useTransform(p, (v) => ramp(v, 0.6, 0.72) * (1 - ramp(v, 0.84, 0.96)))
  const dayOpacity = useTransform(p, (v) => ramp(v, 0.8, 0.93))
  const landOpacity = useTransform(p, (v) => ramp(v, 0.82, 0.94))
  const landScale = useTransform(p, (v) => 1 + (1 - smooth(ramp(v, 0.8, 1))) * 1.6)

  return (
    <div ref={stageRef} className="stage bg-paper">
      {/* ================================================= CAMERA (title) */}
      <motion.div className="absolute inset-0" style={{ scale, transformOrigin }}>
        <motion.div className="absolute inset-0" style={{ opacity: extrasOpacity }}>
          <Glow />
          <FloatingShapes opacity={0.45} />
        </motion.div>

        <motion.div
          className="absolute inset-0 flex flex-col items-center justify-center text-center"
          initial={titleEntrance && initial === 0 ? 'hidden' : false}
          animate="show"
          variants={staggerParent(0.14, 0.1)}
        >
          <motion.h1 variants={fadeRise} className="heading text-display text-ink">
            S
            <span
              ref={oRef}
              className="relative inline-block"
              style={{ width: '0.56em', height: '0.56em', verticalAlign: 'baseline', margin: '0 0.015em' }}
            >
              <svg viewBox="0 0 100 100" className="absolute inset-0 h-full w-full overflow-visible" aria-hidden>
                <circle cx="50" cy="50" r="39" fill="none" stroke={colors.ink} strokeWidth="22" />
              </svg>
              {/* the faint "this is the door" hint ring */}
              <motion.span
                aria-hidden
                className="absolute"
                style={{ inset: '-24%', opacity: extrasOpacity }}
              >
                <motion.span
                  className="absolute inset-0 rounded-full border-accent"
                  style={{ borderWidth: '0.02em', borderStyle: 'solid' }}
                  animate={{ opacity: [0.15, 0.3, 0.15], scale: [1, 1.06, 1] }}
                  transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
                />
              </motion.span>
              <span className="sr-only">o</span>
            </span>
            hail
          </motion.h1>
          <motion.div style={{ opacity: extrasOpacity }}>
            <motion.h1 variants={fadeRise} className="heading text-display text-ink">
              Asim
            </motion.h1>
          </motion.div>
          <motion.div style={{ opacity: extrasOpacity }}>
            <motion.p
              variants={fadeRise}
              className="mt-[3vh] font-semibold text-subtitle text-mute"
            >
              What is a <span className="text-ink">CV</span>?
            </motion.p>
          </motion.div>
        </motion.div>
      </motion.div>

      {/* ================================================= WORLD (portal) */}
      <motion.div className="absolute inset-0" style={{ clipPath, visibility: worldVisibility }} aria-hidden={!landed}>
        <motion.div className="absolute inset-0" style={{ opacity: backdropOpacity, background: colors.space }} />
        <motion.div className="absolute inset-0" style={{ opacity: spaceOpacity }}>
          <motion.div className="absolute inset-0" style={{ scale: starScale }}>
            <Starfield />
          </motion.div>
        </motion.div>
        <motion.div
          className="absolute inset-0"
          style={{
            opacity: duskOpacity,
            background: 'linear-gradient(180deg, #0B1240 0%, #283A8F 45%, #E58E6B 85%, #F7C59F 100%)',
          }}
        />
        <motion.div
          className="absolute inset-0"
          style={{
            opacity: dayOpacity,
            background: `linear-gradient(180deg, #BFCBFF 0%, #DCE3FF 40%, ${colors.paper} 100%)`,
          }}
        />
        <motion.div
          className="absolute inset-0"
          style={{ opacity: landOpacity, scale: landScale, transformOrigin: '50% 78%' }}
        >
          <Landscape drift={landed} />
          <div className="absolute inset-x-0 flex justify-center" style={{ bottom: '10vh' }}>
            <motion.div
              animate={landed ? { rotate: [0, 0.6, 0, -0.6, 0] } : { rotate: 0 }}
              transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
              style={{ transformOrigin: '50% 100%' }}
            >
              <Signpost showText={landed} />
            </motion.div>
          </div>
        </motion.div>
      </motion.div>

      {/* expose state for debugging / tests */}
      <ProgressProbe p={p} landed={landed} atTitle={atTitle} />
    </div>
  )
}

/** Invisible element mirroring the zoom state as data attributes. */
function ProgressProbe({ landed, atTitle }: { p: MotionValue<number>; landed: boolean; atTitle: boolean }) {
  return <span hidden data-zoom-landed={landed} data-zoom-title={atTitle} />
}
