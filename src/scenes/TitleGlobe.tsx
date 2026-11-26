/**
 * Title → globe dive → "CV".
 *
 *   rest   "Sohail and Asim" draws itself; the "o" in Sohail is a real,
 *          spinning Earth.
 *   Next   the camera dives into that globe: the title rushes past, the
 *          Earth grows until its surface fills the screen, then a huge
 *          "CV" is drawn over it.
 *   Back   the same dive plays in reverse.
 *
 * Used for scenes 1–2 (intro) and again for the outro scene, which mounts
 * already "landed" and pulls back out to the title.
 */
import { useCallback, useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react'
import { animate, motion, useMotionValue, useTransform } from 'motion/react'
import { startGlobe } from '../components/Globe'
import { DrawText } from '../components/DrawText'
import { Mark } from '../components/Mark'
import { colors, EASE_OUT } from '../styles/theme'

const ramp = (v: number, a: number, b: number) => Math.min(1, Math.max(0, (v - a) / (b - a)))
const smooth = (t: number) => t * t * (3 - 2 * t)
const lerp = (a: number, b: number, t: number) => a + (b - a) * t

const D = 58 // globe diameter in title units (font-size = 100)
const GAP = 3
const FS = 'min(15.5vw, 21vh)' // CSS size of 100 title units

export function TitleGlobe({ landedTarget, mountLanded, showCv = true }: { landedTarget: boolean; mountLanded: boolean; showCv?: boolean }) {
  const p = useMotionValue(mountLanded ? 1 : 0)
  const appear = useMotionValue(mountLanded ? 1 : 0)
  const [landed, setLanded] = useState(mountLanded && landedTarget)

  /* ------------------------------------------------ title measurement */
  const wrapRef = useRef<HTMLDivElement>(null)
  const sRef = useRef<SVGTextElement>(null)
  const hailRef = useRef<SVGTextElement>(null)
  const svgRef = useRef<SVGSVGElement>(null)
  const [layout, setLayout] = useState<{ xS: number; cx: number; xH: number; vb: [number, number, number, number] } | null>(null)
  const origin = useRef({ x: 0, y: 0, r: 0 })
  const originX = useMotionValue(0)
  const originY = useMotionValue(0)

  const measureText = useCallback(() => {
    const s = sRef.current
    const hail = hailRef.current
    const svg = svgRef.current
    if (!s || !hail || !svg) return
    const wS = s.getComputedTextLength()
    const wH = hail.getComputedTextLength()
    if (!wS || !wH) return
    const total = wS + GAP + D + GAP + wH
    const x0 = -total / 2
    const next = { xS: x0, cx: x0 + wS + GAP + D / 2, xH: x0 + wS + GAP * 2 + D, vb: [0, 0, 0, 0] as [number, number, number, number] }
    // bounds: line 1 sits on y=0, line 2 on y=104
    const half = Math.max(total / 2, 230) + 12
    next.vb = [-half, -86, half * 2, 86 + 104 + 30]
    setLayout(next)
  }, [])

  useLayoutEffect(() => {
    measureText()
    document.fonts?.ready.then(measureText).catch(() => {})
  }, [measureText])

  /** Where is the globe hole on screen? Uses layout (transform-free) sizes. */
  const measureOrigin = useCallback(() => {
    const wrap = wrapRef.current
    if (!wrap || !layout) return
    const [vx, vy, vw] = layout.vb
    const k = wrap.offsetWidth / vw
    const x = wrap.offsetLeft + (layout.cx - vx) * k
    const y = wrap.offsetTop + (-D / 2 - 1 - vy) * k
    origin.current = { x, y, r: (D / 2) * k }
    originX.set(x)
    originY.set(y)
  }, [layout, originX, originY])

  useLayoutEffect(() => {
    measureOrigin()
    window.addEventListener('resize', measureOrigin)
    return () => window.removeEventListener('resize', measureOrigin)
  }, [measureOrigin])

  /* ------------------------------------------------------------ globe */
  const canvasRef = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const c = canvasRef.current
    if (!c) return
    return startGlobe(c, () => {
      const v = p.get()
      const w = window.innerWidth
      const h = window.innerHeight
      const o = origin.current
      const r0 = Math.max(o.r, 8) * appear.get()
      const rMax = Math.hypot(w, h) * 1.7
      const k = smooth(ramp(v, 0.12, 0.75))
      return {
        cx: lerp(o.x || w / 2, w / 2, k),
        cy: lerp(o.y || h / 2, h * 0.62, k),
        r: v <= 0 ? r0 : r0 * Math.pow(rMax / Math.max(r0, 1), v),
        zoom: v,
      }
    })
  }, [p, appear])

  // the globe grows into the "o" just after the S starts drawing
  useEffect(() => {
    if (appear.get() === 1) return
    const c = animate(appear, 1, { duration: 1.3, delay: 0.35, ease: [0.34, 1.4, 0.64, 1] })
    return () => c.stop()
  }, [appear])

  /* ------------------------------------------------------------- dive */
  useEffect(() => {
    const target = landedTarget ? 1 : 0
    if (p.get() === target) {
      setLanded(landedTarget)
      return
    }
    setLanded(false)
    const c = animate(p, target, {
      duration: target ? 2.8 : 2.4,
      ease: [0.7, 0, 0.25, 1],
      onComplete: () => setLanded(landedTarget),
    })
    return () => c.stop()
  }, [landedTarget, p])

  const titleScale = useTransform(p, (v) => {
    const o = origin.current
    const rMax = Math.hypot(window.innerWidth, window.innerHeight) * 1.7
    return Math.pow(rMax / Math.max(o.r, 8), v)
  })
  const titleOpacity = useTransform(p, (v) => 1 - ramp(v, 0.04, 0.3))
  const transformOrigin = useTransform([originX, originY], ([x, y]) => `${x}px ${y}px`)
  const vignette = useTransform(p, (v) => ramp(v, 0.7, 1))

  const letterVars = (i: number, base: number): CSSProperties =>
    ({ '--d': `${base + i * 0.09}s`, '--fd': `${base + i * 0.09 + 0.9}s`, '--dur': '1.2s' }) as CSSProperties
  const cream = colors.cream

  return (
    <div className="stage">
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" aria-hidden />

      {/* =================================================== the title */}
      <motion.div
        className="absolute inset-0 flex items-center justify-center"
        style={{ scale: titleScale, transformOrigin, opacity: titleOpacity }}
      >
        <div ref={wrapRef} style={layout ? { width: `calc(${FS} * ${layout.vb[2] / 100})`, height: `calc(${FS} * ${layout.vb[3] / 100})` } : { opacity: 0 }}>
          <svg
            ref={svgRef}
            role="img"
            aria-label="Sohail and Asim"
            className={`draw-text h-full w-full overflow-visible ${layout ? 'ready' : ''}`}
            viewBox={layout ? layout.vb.join(' ') : '0 0 10 10'}
            style={{ visibility: layout ? 'visible' : 'hidden' }}
          >
            <g fontFamily="'Fraunces Variable', Georgia, serif" fontWeight={650} fontSize={100} style={{ fontVariationSettings: "'SOFT' 100, 'WONK' 1" }} strokeWidth={1.4} strokeLinejoin="round">
              <text ref={sRef} x={layout?.xS ?? 0} y={0} fill={cream} stroke={cream}>
                <tspan style={letterVars(0, 0.1)}>S</tspan>
              </text>
              <text ref={hailRef} x={layout?.xH ?? 0} y={0} fill={cream} stroke={cream}>
                {'hail'.split('').map((ch, i) => (
                  <tspan key={i} style={letterVars(i + 2, 0.1)}>
                    {ch}
                  </tspan>
                ))}
              </text>
              <text x={0} y={104} textAnchor="middle" style={{ whiteSpace: 'pre' }}>
                <tspan fontFamily="'Caveat Variable', cursive" fontWeight={600} fontSize={92} fill={colors.accent} stroke={colors.accent} style={letterVars(7, 0.3)}>
                  and{' '}
                </tspan>
                {'Asim'.split('').map((ch, i) => (
                  <tspan key={i} fill={cream} stroke={cream} style={letterVars(i + 9, 0.3)}>
                    {ch}
                  </tspan>
                ))}
              </text>
            </g>
          </svg>
        </div>
      </motion.div>

      {/* subtle hint ring around the globe, inviting the dive */}
      {!landedTarget && !mountLanded && <HintRing x={originX} y={originY} r={origin} />}

      {/* ============================================ landed: big "CV" */}
      <motion.div className="pointer-events-none absolute inset-0" style={{ opacity: vignette, background: 'radial-gradient(ellipse at 50% 45%, rgba(14,23,38,0.55) 0%, rgba(14,23,38,0.25) 45%, rgba(14,23,38,0.75) 100%)' }} />
      {landed && showCv && <LandedCV />}
    </div>
  )
}

function HintRing({ x, y, r }: { x: ReturnType<typeof useMotionValue<number>>; y: ReturnType<typeof useMotionValue<number>>; r: React.RefObject<{ x: number; y: number; r: number }> }) {
  const size = (r.current?.r ?? 20) * 2
  const left = useTransform(x, (v) => v - size * 0.9)
  const top = useTransform(y, (v) => v - size * 0.9)
  return (
    <motion.div
      aria-hidden
      className="pointer-events-none absolute rounded-full border-2"
      style={{ left, top, width: size * 1.8, height: size * 1.8, borderColor: 'rgba(246,235,211,0.35)' }}
      initial={{ opacity: 0 }}
      animate={{ opacity: [0, 0.8, 0], scale: [0.7, 1.15, 1.35] }}
      transition={{ duration: 2.6, repeat: Infinity, delay: 2.4, ease: 'easeOut' }}
      exit={{ opacity: 0 }}
    />
  )
}

function LandedCV() {
  return (
    <div className="absolute inset-0 flex flex-col items-center justify-center text-center" style={{ color: colors.cream }}>
      <motion.div
        className="font-hand"
        style={{ fontSize: 'min(8vw, 10vh)', lineHeight: 1, color: colors.marker, rotate: -4 }}
        initial={{ opacity: 0, y: -40, rotate: -14 }}
        animate={{ opacity: 1, y: 0, rotate: -4 }}
        transition={{ duration: 0.9, ease: EASE_OUT }}
      >
        What is a…
      </motion.div>
      <DrawText lines="CV?" size="min(34vw, 40vh)" delay={0.35} duration={1.3} stagger={0.18} color={colors.cream} strokeWidth={1.2} weight={800} style={{ filter: 'drop-shadow(0 1.2vh 2.4vh rgba(0,0,0,0.45))' }} />
      <motion.div
        className="font-display mt-[1vh] font-semibold"
        style={{ fontSize: 'min(6.4vw, 8vh)', lineHeight: 1.1, fontVariationSettings: "'SOFT' 100, 'WONK' 1" }}
        initial={{ opacity: 0, x: 120, rotate: 3 }}
        animate={{ opacity: 1, x: 0, rotate: 0 }}
        transition={{ duration: 1, delay: 1.7, ease: EASE_OUT }}
      >
        <Mark type="underline" color={colors.accent} delay={2.6} strokeWidth={6}>
          Curriculum Vitae
        </Mark>
      </motion.div>
    </div>
  )
}
