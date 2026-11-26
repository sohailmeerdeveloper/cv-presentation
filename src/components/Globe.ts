/**
 * A real, rotating Earth drawn on a <canvas> with d3-geo (orthographic
 * projection) and Natural Earth land shapes from `world-atlas`.
 *
 * It is imperative on purpose: one requestAnimationFrame loop asks a
 * `getView()` callback where the globe should be (centre + radius) every
 * frame, so the same globe can sit inside the "o" of the title and then
 * grow until its surface fills the whole screen.
 */
import { geoGraticule10, geoOrthographic, geoPath, type GeoPermissibleObjects } from 'd3-geo'
import { feature } from 'topojson-client'
import land110 from 'world-atlas/land-110m.json'

export interface GlobeView {
  cx: number
  cy: number
  r: number
  /** 0 = title size, 1 = surface fills screen. Used to fade fine detail. */
  zoom: number
}

type Topo = Parameters<typeof feature>[0]
const toLand = (topo: unknown) =>
  feature(topo as Topo, (topo as { objects: { land: Parameters<typeof feature>[1] } }).objects.land) as GeoPermissibleObjects

let landLow: GeoPermissibleObjects = toLand(land110)
let landHigh: GeoPermissibleObjects | null = null
let loadingHigh = false
const loadHigh = () => {
  if (landHigh || loadingHigh) return
  loadingHigh = true
  import('world-atlas/land-50m.json')
    .then((m) => {
      landHigh = toLand(m.default)
    })
    .catch(() => {})
}

const graticule = geoGraticule10()

export function startGlobe(canvas: HTMLCanvasElement, getView: () => GlobeView) {
  const ctx = canvas.getContext('2d')!
  const projection = geoOrthographic().clipAngle(90).precision(0.4)
  const path = geoPath(projection, ctx)
  let raf = 0
  let last = performance.now()
  // start over South Asia → Middle East → Europe as it turns
  let lambda = -60
  const phi = -18
  let w = 0
  let h = 0
  let dpr = 1

  const resize = () => {
    dpr = Math.min(window.devicePixelRatio || 1, 2)
    w = canvas.clientWidth
    h = canvas.clientHeight
    canvas.width = Math.round(w * dpr)
    canvas.height = Math.round(h * dpr)
  }
  resize()
  const ro = new ResizeObserver(resize)
  ro.observe(canvas)
  loadHigh()

  const frame = (now: number) => {
    const dt = Math.min(64, now - last)
    last = now
    const v = getView()
    // slow, steady spin; a touch slower when we're close to the surface
    lambda += dt * (0.012 - v.zoom * 0.007)

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    ctx.clearRect(0, 0, w, h)
    if (v.r < 1) {
      raf = requestAnimationFrame(frame)
      return
    }

    projection.translate([v.cx, v.cy]).scale(v.r).rotate([lambda, phi, -8])

    // atmosphere glow
    const glow = ctx.createRadialGradient(v.cx, v.cy, v.r * 0.9, v.cx, v.cy, v.r * 1.25)
    glow.addColorStop(0, 'rgba(120,180,255,0.55)')
    glow.addColorStop(0.35, 'rgba(90,150,255,0.18)')
    glow.addColorStop(1, 'rgba(60,120,255,0)')
    ctx.fillStyle = glow
    ctx.beginPath()
    ctx.arc(v.cx, v.cy, v.r * 1.25, 0, Math.PI * 2)
    ctx.fill()

    // ocean
    const ocean = ctx.createRadialGradient(v.cx - v.r * 0.35, v.cy - v.r * 0.4, v.r * 0.05, v.cx, v.cy, v.r)
    ocean.addColorStop(0, '#3d8ad6')
    ocean.addColorStop(0.55, '#1f5fa8')
    ocean.addColorStop(1, '#0c2c5e')
    ctx.beginPath()
    path({ type: 'Sphere' })
    ctx.fillStyle = ocean
    ctx.fill()

    ctx.save()
    ctx.beginPath()
    path({ type: 'Sphere' })
    ctx.clip()

    // graticule
    ctx.beginPath()
    path(graticule)
    ctx.strokeStyle = `rgba(255,255,255,${0.1 * (1 - v.zoom * 0.6)})`
    ctx.lineWidth = 0.7
    ctx.stroke()

    // land
    const land = v.r > 500 && landHigh ? landHigh : landLow
    ctx.beginPath()
    path(land)
    const sand = ctx.createLinearGradient(v.cx - v.r, v.cy - v.r, v.cx + v.r, v.cy + v.r)
    sand.addColorStop(0, '#9cc17a')
    sand.addColorStop(0.5, '#6f9d5a')
    sand.addColorStop(1, '#4c7646')
    ctx.fillStyle = sand
    ctx.fill()
    ctx.strokeStyle = 'rgba(30,60,30,0.55)'
    ctx.lineWidth = v.r > 500 ? 1.2 : 0.6
    ctx.stroke()

    // day/night shading: lit from the top-left
    const shade = ctx.createRadialGradient(v.cx - v.r * 0.45, v.cy - v.r * 0.5, v.r * 0.1, v.cx, v.cy, v.r * 1.05)
    shade.addColorStop(0, 'rgba(255,255,240,0.22)')
    shade.addColorStop(0.45, 'rgba(255,255,255,0)')
    shade.addColorStop(0.85, 'rgba(4,10,30,0.35)')
    shade.addColorStop(1, 'rgba(2,6,20,0.7)')
    ctx.fillStyle = shade
    ctx.fillRect(v.cx - v.r * 1.1, v.cy - v.r * 1.1, v.r * 2.2, v.r * 2.2)
    ctx.restore()

    // thin bright rim
    ctx.beginPath()
    path({ type: 'Sphere' })
    ctx.strokeStyle = 'rgba(170,210,255,0.55)'
    ctx.lineWidth = Math.max(1, v.r * 0.012)
    ctx.stroke()

    raf = requestAnimationFrame(frame)
  }
  raf = requestAnimationFrame(frame)

  return () => {
    cancelAnimationFrame(raf)
    ro.disconnect()
  }
}
