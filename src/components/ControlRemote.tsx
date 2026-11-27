/**
 * ControlRemote — the phone view (shown when window.innerWidth <= 768).
 *
 *   top     "Control" lock switch + connection state + this device's id
 *   middle  current scene: "Scene 6 / 14 • 2 of 3", its title, and what's next
 *   bottom  huge Next (top) and Back buttons filling half the screen
 *
 * When another device holds the lock, Back/Next are greyed out and inert,
 * and the progress label is replaced by "Another device is controlling this
 * presentation". Every successful press gives a tiny haptic tick, so a
 * presenter never wonders whether a tap registered.
 */
import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { shortId, type RealtimeControl } from '../hooks/useRealtimeControl'
import { isFirst, isLast, SCENE_COUNT, SCENES, START, stepPosition } from '../lib/sceneConfig'
import { colors } from '../styles/theme'

const buzz = (ms = 12) => {
  try {
    navigator.vibrate?.(ms)
  } catch {
    /* unsupported */
  }
}

export function ControlRemote({ control }: { control: RealtimeControl }) {
  const { connected, position, lock, isHolder, lockedByOther, controllerId, navigate, claim, release, goTo, remoteCount, keyboardLock } = control
  const [notice, setNotice] = useState<string | null>(null)
  const [pressed, setPressed] = useState<'back' | 'next' | null>(null)

  useEffect(() => {
    if (!notice) return
    const t = setTimeout(() => setNotice(null), 3500)
    return () => clearTimeout(t)
  }, [notice])

  // Let the page background match the remote's dark UI.
  useEffect(() => {
    const prev = document.body.style.background
    document.body.style.background = colors.night
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', colors.night)
    return () => {
      document.body.style.background = prev
    }
  }, [])

  const scene = SCENES[position.index]
  const next = stepPosition(position, 1)
  const nextScene = isLast(position) ? null : SCENES[next.index]
  const disabled = lockedByOther || keyboardLock

  const press = (dir: 1 | -1) => {
    if (disabled) {
      buzz(40)
      setNotice(keyboardLock ? 'The computer is locked to its keyboard. Turn the lock off on the computer.' : 'Another device has control. Ask them to release it first.')
      return
    }
    const ok = navigate(dir)
    setPressed(dir === 1 ? 'next' : 'back')
    setTimeout(() => setPressed(null), 180)
    if (ok) buzz()
    else setNotice(dir === 1 ? 'That’s the last scene.' : 'Already at the first scene.')
  }

  const toggleLock = () => {
    if (isHolder) {
      release()
      setNotice('Control released. Any phone can drive now.')
      buzz()
      return
    }
    const res = claim()
    if (res.ok) {
      setNotice('You have control. Other phones are locked out.')
      buzz(20)
    } else {
      setNotice(`Device ${shortId(res.holder)} is in control. It must switch Control off first.`)
      buzz(40)
    }
  }

  const restart = () => {
    if (disabled) return
    if (window.confirm('Jump back to Scene 1?')) {
      goTo(START)
      buzz(20)
    }
  }

  return (
    <div className="fixed inset-0 flex select-none flex-col bg-night text-paper" style={{ paddingTop: 'env(safe-area-inset-top)' }}>
      {/* ------------------------------------------------ top bar */}
      <header className="flex items-center justify-between gap-3 px-5 pt-5">
        <div className="flex min-w-0 flex-col">
          <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-mute">CV Presentation · Remote</span>
          <span className="mt-1 flex items-center gap-2 text-[13px] text-paper/80">
            <motion.span
              className="block h-2.5 w-2.5 rounded-full"
              style={{ backgroundColor: keyboardLock ? colors.accent : connected ? '#3DDC84' : colors.mute }}
            />
            {keyboardLock ? 'Locked on the computer' : connected ? 'Connected' : 'Connecting…'}
          </span>
          <span className="mt-0.5 text-[12px] text-paper/40">This phone: {shortId(controllerId)}</span>
        </div>

        {/* lock switch */}
        <button
          type="button"
          role="switch"
          aria-checked={isHolder}
          onClick={toggleLock}
          className="flex shrink-0 items-center gap-2.5 rounded-full border border-white/15 bg-white/5 py-1.5 pl-3.5 pr-1.5 active:scale-95"
        >
          <span className="text-[13px] font-semibold">Control: {isHolder ? 'On' : 'Off'}</span>
          <span className="relative block h-7 w-12 rounded-full transition-colors" style={{ backgroundColor: isHolder ? colors.accent : 'rgba(255,255,255,0.18)' }}>
            <motion.span
              className="absolute top-1 block h-5 w-5 rounded-full bg-white shadow"
              initial={false}
              animate={{ left: isHolder ? 24 : 4 }}
              transition={{ type: 'spring', stiffness: 500, damping: 32 }}
            />
          </span>
        </button>
      </header>

      {/* lock status line */}
      <div className="px-5 pt-3 text-[12px] text-paper/50">
        {lock.locked
          ? isHolder
            ? 'Locked to this phone — other phones can’t navigate.'
            : `Locked to device ${shortId(lock.controllerId)}.`
          : remoteCount > 1
            ? `Unlocked · ${remoteCount} phones connected — turn Control on to lock.`
            : 'Unlocked — turn Control on to lock it to this phone.'}
      </div>

      {/* --------------------------------------------- now showing */}
      <section className="flex flex-col items-center justify-center px-6 pt-4 text-center">
        <AnimatePresence mode="wait">
          {disabled ? (
            <motion.div
              key="locked"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="flex flex-col items-center gap-4"
            >
              <svg width="56" height="56" viewBox="0 0 48 48" fill="none" aria-hidden>
                <rect x="10" y="21" width="28" height="20" rx="5" fill={colors.mute} />
                <path d="M16 21v-5a8 8 0 0 1 16 0v5" stroke={colors.mute} strokeWidth="4" strokeLinecap="round" />
              </svg>
              <p className="text-[20px] font-semibold leading-snug">{keyboardLock ? 'Locked on the computer' : 'Another device is controlling this presentation'}</p>
              {keyboardLock && <p className="text-[14px] text-paper/50">Slides are moved with the computer’s keyboard. Turn the lock off on the computer to use this phone again.</p>}
            </motion.div>
          ) : (
            <motion.div
              key={`${position.index}-${position.beat}`}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.25 }}
              className="flex w-full flex-col items-center"
            >
              <div className="text-[15px] font-semibold text-paper/60">
                Scene {position.index + 1} / {SCENE_COUNT}
                {scene.beats > 1 && (
                  <span className="text-accent-soft">
                    {' '}
                    • {position.beat + 1} of {scene.beats}
                  </span>
                )}
              </div>
              <div className="mt-1 font-display text-[24px] font-bold leading-tight">{scene.title}</div>
              {scene.presenter && (
                <div className="mt-3 rounded-full bg-white/10 px-3 py-1 text-[12px] font-semibold uppercase tracking-[0.14em] text-paper/70">
                  Presenter: {scene.presenter}
                </div>
              )}
              <div className="mt-3 text-[13px] text-paper/40">{nextScene ? <>Next: {next.index === position.index ? `${scene.title} (${next.beat + 1} of ${scene.beats})` : nextScene.title}</> : 'End of presentation'}</div>

              {/* mini progress */}
              <div className="mt-3 flex gap-1">
                {SCENES.map((_, i) => (
                  <span
                    key={i}
                    className="block h-1.5 rounded-full transition-all duration-300"
                    style={{ width: i === position.index ? 16 : 5, backgroundColor: i <= position.index ? colors.accent : 'rgba(255,255,255,0.2)' }}
                  />
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <AnimatePresence>
          {notice && (
            <motion.div
              key={notice}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="mt-3 rounded-xl bg-white/10 px-4 py-2.5 text-[13px] text-paper/90"
            >
              {notice}
            </motion.div>
          )}
        </AnimatePresence>

        {!disabled && !isFirst(position) && (
          <button type="button" onClick={restart} className="mt-3 text-[12px] font-semibold uppercase tracking-[0.14em] text-paper/30 underline-offset-4 active:text-paper/70">
            Restart from Scene 1
          </button>
        )}
      </section>

      {/* ------------------------------------------ Back / Next (huge) */}
      <nav className="flex flex-1 flex-col gap-3 px-3 pt-3" style={{ paddingBottom: 'max(0.75rem, env(safe-area-inset-bottom))', minHeight: '52dvh' }}>
        <button
          type="button"
          onClick={() => press(1)}
          aria-disabled={disabled || isLast(position)}
          className="flex flex-[1.7] items-center justify-center gap-3 rounded-[28px] text-[34px] font-extrabold text-white"
          style={{
            backgroundColor: disabled ? colors.mute : colors.accent,
            opacity: disabled ? 0.3 : isLast(position) ? 0.5 : 1,
            transform: pressed === 'next' ? 'scale(0.97)' : 'none',
            filter: pressed === 'next' ? 'brightness(1.2)' : 'none',
            boxShadow: '0 10px 30px rgba(232,97,60,0.35), inset 0 -6px 0 rgba(0,0,0,0.15)',
            transition: 'transform .12s',
          }}
        >
          Next
          <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
            <path d="M9 5l7 7-7 7" />
          </svg>
        </button>
        <button
          type="button"
          onClick={() => press(-1)}
          aria-disabled={disabled || isFirst(position)}
          className="flex flex-1 items-center justify-center gap-3 rounded-[28px] border-2 border-white/20 text-[28px] font-bold"
          style={{
            backgroundColor: pressed === 'back' ? 'rgba(255,255,255,0.2)' : 'rgba(255,255,255,0.08)',
            opacity: disabled ? 0.3 : isFirst(position) ? 0.5 : 1,
            transform: pressed === 'back' ? 'scale(0.97)' : 'none',
            transition: 'transform .12s',
          }}
        >
          <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
            <path d="M15 5l-7 7 7 7" />
          </svg>
          Back
        </button>
      </nav>
    </div>
  )
}
