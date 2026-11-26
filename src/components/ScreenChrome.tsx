/**
 * Projector-only chrome, kept deliberately quiet so the audience never
 * notices it:
 *   • bottom-left  connection dot — accent + softly pulsing when the
 *                  realtime channel is live, grey + still when not
 *   • bottom-centre progress dots — the active one in the accent colour
 *   • bottom-right "Enter Fullscreen" — 0.35 opacity, fading to 0.08 once
 *                  fullscreen, back to 0.6 on hover
 */
import { useEffect, useState } from 'react'
import { motion } from 'motion/react'
import type { RealtimeControl } from '../hooks/useRealtimeControl'
import { SCENE_COUNT } from '../lib/sceneConfig'
import { colors } from '../styles/theme'

export function ScreenChrome({ control }: { control: RealtimeControl }) {
  const { connected, position } = control
  const [isFullscreen, setIsFullscreen] = useState(false)
  const [hover, setHover] = useState(false)

  useEffect(() => {
    const onChange = () => setIsFullscreen(!!document.fullscreenElement)
    document.addEventListener('fullscreenchange', onChange)
    return () => document.removeEventListener('fullscreenchange', onChange)
  }, [])

  const toggleFullscreen = () => {
    if (document.fullscreenElement) document.exitFullscreen?.().catch(() => {})
    else document.documentElement.requestFullscreen?.().catch(() => {})
  }

  const fsOpacity = hover ? 0.6 : isFullscreen ? 0.08 : 0.35

  return (
    <>
      {/* connection status */}
      <div
        className="fixed bottom-[2.2vh] left-[1.6vw] z-50 flex items-center gap-2"
        style={{ opacity: isFullscreen ? 0.25 : 0.4 }}
        title={connected ? 'Remote connected' : 'Remote offline — arrow keys still work'}
      >
        <motion.span
          className="block rounded-full"
          style={{ width: 10, height: 10, backgroundColor: connected ? colors.accent : colors.mute }}
          animate={connected ? { scale: [1, 1.15, 1] } : { scale: 1 }}
          transition={connected ? { duration: 2, repeat: Infinity, ease: 'easeInOut' } : { duration: 0.2 }}
        />
      </div>

      {/* progress dots */}
      <div className="pointer-events-none fixed bottom-[2.4vh] left-1/2 z-50 flex -translate-x-1/2 items-center gap-[6px] opacity-30" aria-hidden>
        {Array.from({ length: SCENE_COUNT }).map((_, i) => (
          <motion.span
            key={i}
            className="block rounded-full"
            initial={false}
            animate={{
              width: i === position.index ? 18 : 6,
              backgroundColor: i === position.index ? colors.accent : i < position.index ? colors.ink : colors.mute,
            }}
            style={{ height: 6 }}
            transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
          />
        ))}
      </div>

      {/* fullscreen */}
      <button
        type="button"
        onClick={toggleFullscreen}
        onMouseEnter={() => setHover(true)}
        onMouseLeave={() => setHover(false)}
        className="fixed bottom-[1.6vh] right-[1.2vw] z-50 flex cursor-pointer items-center gap-2 rounded-full border border-ink/20 bg-paper/80 px-3 py-1.5 text-[12px] font-semibold text-ink"
        style={{ opacity: fsOpacity, transition: 'opacity 0.2s' }}
      >
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" aria-hidden>
          {isFullscreen ? (
            <path d="M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5" />
          ) : (
            <path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" />
          )}
        </svg>
        {isFullscreen ? 'Exit Fullscreen' : 'Enter Fullscreen'}
      </button>
    </>
  )
}
