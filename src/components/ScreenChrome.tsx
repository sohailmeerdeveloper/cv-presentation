/**
 * Projector chrome:
 *   • a thin progress line along the bottom edge
 *   • a connection dot (bottom-left)
 *   • big round Back / Next buttons on the left and right edges, greyed
 *     out until hovered (no auto-hide, so they never flicker)
 *   • Fullscreen toggle (bottom-right)
 */
import { useEffect, useRef, useState } from 'react'
import { motion } from 'motion/react'
import type { RealtimeControl } from '../hooks/useRealtimeControl'
import { isFirst, isLast, SCENE_COUNT } from '../lib/sceneConfig'
import { colors } from '../styles/theme'

/**
 * Edge Back / Next button. Defined at module level so it is never remounted
 * (a remount replays its fade and looks like blinking). Sits quietly greyed
 * out and only lights up in colour when hovered.
 */
function NavButton({ dir, disabled, coarse, onClick }: { dir: 1 | -1; disabled: boolean; coarse: boolean; onClick: () => void }) {
  const [hover, setHover] = useState(false)
  const lit = hover && !disabled
  return (
    <button
      type="button"
      aria-label={dir === 1 ? 'Next slide' : 'Previous slide'}
      onClick={onClick}
      disabled={disabled}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      className="fixed top-1/2 z-50 flex items-center justify-center rounded-full border-2 text-white active:scale-90"
      style={{
        [dir === 1 ? 'right' : 'left']: 'max(10px, 1.4vmin)',
        width: 'max(64px, 8vmin)',
        height: 'max(64px, 8vmin)',
        marginTop: 'calc(max(64px, 8vmin) / -2)',
        background: lit ? (dir === 1 ? colors.accent : 'rgba(14,23,38,0.9)') : 'rgba(120,128,140,0.35)',
        borderColor: lit ? 'rgba(255,255,255,0.8)' : 'rgba(255,255,255,0.25)',
        boxShadow: lit ? '0 6px 20px rgba(0,0,0,0.35)' : 'none',
        opacity: disabled ? 0 : lit ? 1 : coarse ? 0.6 : 0.3,
        cursor: disabled ? 'default' : 'pointer',
        pointerEvents: disabled ? 'none' : 'auto',
        transition: 'background 0.25s, border-color 0.25s, box-shadow 0.25s, opacity 0.25s, transform 0.15s',
      }}
    >
      <svg width="42%" height="42%" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
        <path d={dir === 1 ? 'M9 4l8 8-8 8' : 'M15 4l-8 8 8 8'} />
      </svg>
    </button>
  )
}

export function ScreenChrome({ control }: { control: RealtimeControl }) {
  const { connected, position, navigateLocal } = control
  const [isFullscreen, setIsFullscreen] = useState(false)
  const coarse = typeof window !== 'undefined' && !!window.matchMedia?.('(pointer: coarse)').matches
  const [awake, setAwake] = useState(true)
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)

  useEffect(() => {
    const onChange = () => setIsFullscreen(!!document.fullscreenElement)
    document.addEventListener('fullscreenchange', onChange)
    const wake = () => {
      setAwake(true)
      clearTimeout(timer.current)
      timer.current = setTimeout(() => setAwake(false), 2800)
    }
    wake()
    window.addEventListener('mousemove', wake)
    window.addEventListener('touchstart', wake, { passive: true })
    return () => {
      document.removeEventListener('fullscreenchange', onChange)
      window.removeEventListener('mousemove', wake)
      window.removeEventListener('touchstart', wake)
      clearTimeout(timer.current)
    }
  }, [])

  const toggleFullscreen = () => {
    if (document.fullscreenElement) document.exitFullscreen?.().catch(() => {})
    else document.documentElement.requestFullscreen?.().catch(() => {})
  }

  const showNav = coarse || awake
  const progress = (position.index + 1) / SCENE_COUNT

  return (
    <>
      {/* progress line */}
      <div className="pointer-events-none fixed inset-x-0 bottom-0 z-50 h-[0.5vmin] min-h-[3px] bg-white/10" aria-hidden>
        <motion.div className="h-full" style={{ background: colors.accent, transformOrigin: 'left' }} initial={false} animate={{ scaleX: progress }} transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }} />
      </div>

      <div className="fixed bottom-[1.4vmin] left-[1.4vmin] z-50" style={{ opacity: 0.6 }} title={connected ? 'Remote connected' : 'Remote offline: arrow keys still work'}>
        <motion.span
          className="block rounded-full"
          style={{ width: 9, height: 9, backgroundColor: connected ? '#3DDC84' : colors.mute }}
          animate={connected ? { scale: [1, 1.3, 1] } : { scale: 1 }}
          transition={connected ? { duration: 2, repeat: Infinity, ease: 'easeInOut' } : { duration: 0.2 }}
        />
      </div>

      <NavButton dir={-1} disabled={isFirst(position)} coarse={coarse} onClick={() => navigateLocal(-1)} />
      <NavButton dir={1} disabled={isLast(position)} coarse={coarse} onClick={() => navigateLocal(1)} />

      <motion.button
        type="button"
        onClick={toggleFullscreen}
        className="fixed bottom-[1.6vmin] right-[1.6vmin] z-50 flex cursor-pointer items-center gap-2 rounded-full border border-white/30 bg-night/80 px-4 py-2 text-[13px] font-semibold text-paper"
        animate={{ opacity: showNav ? 0.9 : isFullscreen ? 0 : 0.25 }}
        transition={{ duration: 0.3 }}
      >
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" aria-hidden>
          {isFullscreen ? <path d="M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5" /> : <path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" />}
        </svg>
        {isFullscreen ? 'Exit fullscreen' : 'Fullscreen'}
      </motion.button>
    </>
  )
}
