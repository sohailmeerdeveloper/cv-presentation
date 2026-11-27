/**
 * useRealtimeControl — the single hook both the projector (SceneManager) and
 * the phone (ControlRemote) use to talk to each other over Supabase Realtime.
 *
 * ─── The rule that keeps everything in sync ─────────────────────────────
 *
 *  The COMPUTER (screen) is the only source of truth for which slide is
 *  showing. Phones never decide a position themselves:
 *
 *    phone  ──  { event: 'cmd', op: 'step', delta: ±1, id }  ──▶  screen
 *    phone  ──  { event: 'cmd', op: 'goto', index, beat, id } ──▶  screen
 *    screen ──  { event: 'pos', index, beat, seq, kbLock }    ──▶  phones
 *
 *  The screen applies each command id at most once, moves one step from
 *  ITS OWN current slide, then broadcasts where it is. Phones simply show
 *  what the screen says. Because nobody ever "adopts" an old position from
 *  someone else, a reconnect can never yank the slides back and forth.
 *
 *  • Presence  carries each device's role, its phone-lock claim, and (for
 *              the screen) its position + keyboard-lock flag, so a phone that
 *              opens mid-talk immediately shows the right slide.
 *
 *  • Phone lock (Control switch on the phone): the earliest claiming phone
 *              is the only one the screen listens to.
 *
 *  • Keyboard lock (switch on the computer screen): while on, the screen
 *              ignores every phone command and phones show as locked. Off by
 *              default on every page load.
 *
 *  • Reliability: if the channel really errors we rejoin with back-off.
 *              Status events from a channel we already replaced are ignored
 *              (that was the old bug: closing the previous channel reported
 *              "CLOSED", which scheduled another reconnect, forever).
 */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import type { RealtimeChannel } from '@supabase/supabase-js'
import { getSupabase, SESSION_ID } from '../lib/supabaseClient'
import { START, sanitizePosition, stepPosition, type Position } from '../lib/sceneConfig'

export type Role = 'screen' | 'remote'

interface PresenceMeta {
  role: Role
  controllerId: string
  claimed: boolean
  claimedAt: number | null
  index: number
  beat: number
  seq: number
  kbLock: boolean
}

export interface LockState {
  locked: boolean
  controllerId: string | null
}

const CONTROLLER_KEY = 'cv-presentation:controllerId'
const CLAIM_KEY = 'cv-presentation:claim'

const uuid = () =>
  typeof crypto !== 'undefined' && 'randomUUID' in crypto
    ? crypto.randomUUID()
    : `${Date.now().toString(16)}-${Math.random().toString(16).slice(2)}`

const safeStorage = {
  get(key: string) {
    try {
      return localStorage.getItem(key)
    } catch {
      return null
    }
  },
  set(key: string, value: string | null) {
    try {
      if (value === null) localStorage.removeItem(key)
      else localStorage.setItem(key, value)
    } catch {
      /* private mode etc. — non-fatal */
    }
  },
}

/** Each device generates its controllerId once and keeps it forever. */
const getControllerId = () => {
  let id = safeStorage.get(CONTROLLER_KEY)
  if (!id) {
    id = uuid()
    safeStorage.set(CONTROLLER_KEY, id)
  }
  return id
}

/** Short, friendly device label for UI ("•••a3f2"). */
export const shortId = (id: string | null | undefined) => (id ? `•••${id.replace(/-/g, '').slice(-4)}` : '—')

export function useRealtimeControl(role: Role) {
  const controllerId = useMemo(getControllerId, [])
  /** Unique per tab, so two tabs on one device are separate presence entries. */
  const presenceKey = useMemo(() => `${role}-${uuid()}`, [role])

  const [connected, setConnected] = useState(false)
  const [position, setPosition] = useState<Position>(START)
  const [lock, setLock] = useState<LockState>({ locked: false, controllerId: null })
  const [remoteCount, setRemoteCount] = useState(0)
  /** Screen: my keyboard lock. Remote: whether the screen is keyboard-locked. */
  const [keyboardLock, setKeyboardLockState] = useState(false)
  /** Remote only: has any screen been seen yet? */
  const [screenOnline, setScreenOnline] = useState(false)

  const channelRef = useRef<RealtimeChannel | null>(null)
  const positionRef = useRef<Position>(START)
  const seqRef = useRef(0)
  const lockRef = useRef<LockState>(lock)
  const kbLockRef = useRef(false)
  /** Screen: has it decided its starting slide yet (restore after reload). */
  const restoredRef = useRef(false)
  /** Screen: command ids already applied (dedupe). */
  const seenCmds = useRef<Set<string>>(new Set())
  /** Remote: commands waiting for the screen's receipt (id → resend timer). */
  const pending = useRef<Map<string, ReturnType<typeof setTimeout>>>(new Map())
  const claimRef = useRef<{ claimed: boolean; claimedAt: number | null }>(
    (() => {
      if (role !== 'remote') return { claimed: false, claimedAt: null }
      try {
        const raw = safeStorage.get(CLAIM_KEY)
        if (raw) {
          const parsed = JSON.parse(raw) as { claimedAt: number }
          return { claimed: true, claimedAt: parsed.claimedAt }
        }
      } catch {
        /* ignore */
      }
      return { claimed: false, claimedAt: null }
    })(),
  )

  const setPos = useCallback((pos: Position) => {
    positionRef.current = pos
    setPosition(pos)
  }, [])

  /** Publish this client's presence record. */
  const track = useCallback(() => {
    const ch = channelRef.current
    if (!ch) return
    const meta: PresenceMeta = {
      role,
      controllerId,
      claimed: claimRef.current.claimed,
      claimedAt: claimRef.current.claimedAt,
      index: positionRef.current.index,
      beat: positionRef.current.beat,
      seq: seqRef.current,
      kbLock: role === 'screen' ? kbLockRef.current : false,
    }
    ch.track(meta).catch(() => {})
  }, [controllerId, role])

  /** Screen: tell every phone where we are (and whether we're locked). */
  const announce = useCallback(
    (ack?: string) => {
      if (role !== 'screen') return
      const ch = channelRef.current
      if (ch) {
        ch.send({
          type: 'broadcast',
          event: 'pos',
          payload: { index: positionRef.current.index, beat: positionRef.current.beat, seq: seqRef.current, kbLock: kbLockRef.current, ack },
        }).catch(() => {})
      }
      track()
    },
    [role, track],
  )

  /** Screen: move to a position and announce it. */
  const screenMoveTo = useCallback(
    (pos: Position) => {
      const cur = positionRef.current
      if (pos.index === cur.index && pos.beat === cur.beat) return
      restoredRef.current = true
      seqRef.current = Math.max(seqRef.current + 1, Date.now())
      setPos(pos)
      announce()
    },
    [announce, setPos],
  )

  /* ------------------------------------------------------------ channel */
  useEffect(() => {
    const supabase = getSupabase()
    if (!supabase) return

    let disposed = false
    let retryTimer: ReturnType<typeof setTimeout> | undefined
    let attempt = 0

    const handlePresenceSync = (ch: RealtimeChannel) => {
      const state = ch.presenceState<PresenceMeta>()
      const metas = Object.values(state).flat() as unknown as PresenceMeta[]

      // Phone lock: earliest claim among remotes wins (ties → lowest id).
      const claims = metas
        .filter((m) => m.role === 'remote' && m.claimed && typeof m.claimedAt === 'number')
        .sort((a, b) => (a.claimedAt! - b.claimedAt!) || a.controllerId.localeCompare(b.controllerId))
      const holder = claims[0]?.controllerId ?? null
      const nextLock: LockState = { locked: !!holder, controllerId: holder }
      lockRef.current = nextLock
      setLock(nextLock)
      setRemoteCount(new Set(metas.filter((m) => m.role === 'remote').map((m) => m.controllerId)).size)

      if (role === 'remote' && claimRef.current.claimed && holder && holder !== controllerId) {
        claimRef.current = { claimed: false, claimedAt: null }
        safeStorage.set(CLAIM_KEY, null)
        track()
      }

      const screens = metas.filter((m) => m.role === 'screen').sort((a, b) => b.seq - a.seq)
      const freshest = screens[0]

      if (role === 'remote') {
        // Phones only ever follow a screen.
        setScreenOnline(screens.length > 0)
        if (freshest) {
          setKeyboardLockState(screens.some((s) => s.kbLock))
          if (freshest.seq >= seqRef.current) {
            const pos = sanitizePosition(freshest)
            if (pos) {
              seqRef.current = freshest.seq
              setPos(pos)
            }
          }
        }
      } else if (!restoredRef.current) {
        // Screen, once per page load: if another screen tab is already
        // presenting (e.g. this one was reloaded), resume its slide. Never
        // again after that, and never from phones.
        restoredRef.current = true
        const other = screens.find((s) => s.seq > 0)
        const pos = other && sanitizePosition(other)
        if (other && pos && seqRef.current === 0) {
          seqRef.current = other.seq
          setPos(pos)
          announce()
        }
      }
    }

    const connect = () => {
      if (disposed) return
      const ch = supabase.channel(SESSION_ID, {
        config: { broadcast: { self: false, ack: false }, presence: { key: presenceKey } },
      })
      channelRef.current = ch
      const isCurrent = () => !disposed && channelRef.current === ch

      if (role === 'screen') {
        ch.on('broadcast', { event: 'cmd' }, ({ payload }) => {
          if (!isCurrent()) return
          const p = payload as { op?: string; delta?: number; id?: string; controllerId?: string; index?: number; beat?: number }
          if (!p?.id) return
          // A resend of a command we already applied: just confirm again.
          if (seenCmds.current.has(p.id)) {
            announce(p.id)
            return
          }
          seenCmds.current.add(p.id)
          if (seenCmds.current.size > 500) seenCmds.current = new Set([...seenCmds.current].slice(-200))
          // Keyboard lock: phones are ignored completely.
          if (kbLockRef.current) {
            announce(p.id)
            return
          }
          const l = lockRef.current
          if (l.locked && p.controllerId !== l.controllerId) {
            announce(p.id)
            return
          }
          if (p.op === 'step' && (p.delta === 1 || p.delta === -1)) screenMoveTo(stepPosition(positionRef.current, p.delta))
          else if (p.op === 'goto') {
            const pos = sanitizePosition(p)
            if (pos) screenMoveTo(pos)
          }
          // Always answer (with the command id as a receipt), so the phone
          // stops resending and shows exactly where the screen is.
          announce(p.id)
        })
        // A phone that just opened asks where we are.
        ch.on('broadcast', { event: 'hello' }, () => {
          if (isCurrent()) announce()
        })
      } else {
        ch.on('broadcast', { event: 'pos' }, ({ payload }) => {
          if (!isCurrent()) return
          const p = payload as { seq?: number; kbLock?: boolean; ack?: string }
          if (p.ack) {
            const pend = pending.current.get(p.ack)
            if (pend) {
              clearTimeout(pend)
              pending.current.delete(p.ack)
            }
          }
          const pos = sanitizePosition(payload)
          const seq = Number(p.seq) || 0
          setScreenOnline(true)
          setKeyboardLockState(!!p.kbLock)
          if (pos && seq >= seqRef.current) {
            seqRef.current = seq
            setPos(pos)
          }
        })
      }

      ch.on('presence', { event: 'sync' }, () => {
        if (isCurrent()) handlePresenceSync(ch)
      })

      ch.subscribe((status) => {
        // Ignore anything from a channel we have already replaced/removed.
        if (!isCurrent()) return
        if (status === 'SUBSCRIBED') {
          attempt = 0
          setConnected(true)
          track()
          if (role === 'remote') ch.send({ type: 'broadcast', event: 'hello', payload: {} }).catch(() => {})
          else if (restoredRef.current) announce()
        } else if (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT' || status === 'CLOSED') {
          setConnected(false)
          scheduleReconnect()
        }
      })
    }

    const scheduleReconnect = () => {
      if (disposed || retryTimer) return
      const delay = Math.min(1000 * 2 ** attempt, 10000)
      attempt += 1
      retryTimer = setTimeout(() => {
        retryTimer = undefined
        const old = channelRef.current
        // Detach first so the old channel's "CLOSED" is ignored.
        channelRef.current = null
        if (old) supabase.removeChannel(old).catch(() => {})
        connect()
      }, delay)
    }

    // Screen with nobody else around: after a moment, it simply starts at
    // slide 1 and stops looking for a session to resume.
    const restoreTimer = role === 'screen' ? setTimeout(() => (restoredRef.current = true), 2500) : undefined

    connect()

    // Phones sleep; Wi-Fi blips. When the tab comes back, make sure we're live.
    const revive = () => {
      if (document.visibilityState !== 'visible') return
      const ch = channelRef.current
      if (!ch || ch.state === 'closed' || ch.state === 'errored') scheduleReconnect()
      else if (role === 'remote') ch.send({ type: 'broadcast', event: 'hello', payload: {} }).catch(() => {})
      else announce()
    }
    document.addEventListener('visibilitychange', revive)
    window.addEventListener('online', revive)

    const leave = () => {
      const ch = channelRef.current
      if (!ch) return
      channelRef.current = null
      ch.untrack().catch(() => {})
      supabase.removeChannel(ch).catch(() => {})
    }
    window.addEventListener('pagehide', leave)

    return () => {
      disposed = true
      if (retryTimer) clearTimeout(retryTimer)
      if (restoreTimer) clearTimeout(restoreTimer)
      document.removeEventListener('visibilitychange', revive)
      window.removeEventListener('online', revive)
      window.removeEventListener('pagehide', leave)
      const ch = channelRef.current
      channelRef.current = null
      if (ch) supabase.removeChannel(ch).catch(() => {})
    }
  }, [announce, controllerId, presenceKey, role, screenMoveTo, setPos, track])

  /* ------------------------------------------------------------- derived */
  const isHolder = lock.locked && lock.controllerId === controllerId
  const lockedByOther = lock.locked && !isHolder
  const canControl = role === 'remote' && !lockedByOther && !keyboardLock

  /* ------------------------------------------------------------- actions */

  /**
   * Send a command and keep resending it (same id) until the screen sends
   * a receipt. The screen ignores repeats, so a tap moves exactly one step
   * even on a flaky connection.
   */
  const sendCmd = useCallback(
    (payload: Record<string, unknown>) => {
      if (!channelRef.current) return false
      const id = uuid()
      const msg = { ...payload, id, controllerId }
      let tries = 0
      const attemptSend = () => {
        tries += 1
        channelRef.current?.send({ type: 'broadcast', event: 'cmd', payload: msg }).catch(() => {})
        if (tries < 6) pending.current.set(id, setTimeout(attemptSend, 500))
        else pending.current.delete(id)
      }
      attemptSend()
      return true
    },
    [controllerId],
  )

  useEffect(
    () => () => {
      pending.current.forEach((t) => clearTimeout(t))
      pending.current.clear()
    },
    [],
  )

  /**
   * Remote: ask the screen to move one step.
   */
  const navigate = useCallback(
    (delta: 1 | -1) => {
      if (role !== 'remote' || kbLockRef.current) return false
      const l = lockRef.current
      if (l.locked && l.controllerId !== controllerId) return false
      const next = stepPosition(positionRef.current, delta)
      if (next.index === positionRef.current.index && next.beat === positionRef.current.beat) return false
      // No guessing: the phone shows a slide only once the screen confirms it.
      return sendCmd({ op: 'step', delta })
    },
    [controllerId, role, sendCmd],
  )

  /** Remote: jump straight to a position (used by "Restart"). */
  const goTo = useCallback(
    (pos: Position) => {
      if (role !== 'remote' || kbLockRef.current) return false
      const l = lockRef.current
      if (l.locked && l.controllerId !== controllerId) return false
      return sendCmd({ op: 'goto', index: pos.index, beat: pos.beat })
    },
    [controllerId, role, sendCmd],
  )

  /** Screen: keyboard / on-screen button navigation. */
  const navigateLocal = useCallback(
    (delta: 1 | -1) => {
      if (role !== 'screen') return
      screenMoveTo(stepPosition(positionRef.current, delta))
    },
    [role, screenMoveTo],
  )

  /** Screen: turn the keyboard-only lock on/off. */
  const setKeyboardLock = useCallback(
    (on: boolean) => {
      if (role !== 'screen') return
      kbLockRef.current = on
      setKeyboardLockState(on)
      announce()
    },
    [announce, role],
  )

  // Keep the remote's ref in step with what the screen reported.
  useEffect(() => {
    if (role === 'remote') kbLockRef.current = keyboardLock
  }, [keyboardLock, role])

  /** Remote: try to take control. Returns false (with no change) if refused. */
  const claim = useCallback((): { ok: boolean; holder: string | null } => {
    const l = lockRef.current
    if (l.locked && l.controllerId !== controllerId) return { ok: false, holder: l.controllerId }
    const claimedAt = l.controllerId === controllerId && claimRef.current.claimedAt ? claimRef.current.claimedAt : Date.now()
    claimRef.current = { claimed: true, claimedAt }
    safeStorage.set(CLAIM_KEY, JSON.stringify({ claimedAt }))
    const optimistic = { locked: true, controllerId }
    lockRef.current = optimistic
    setLock(optimistic)
    track()
    return { ok: true, holder: controllerId }
  }, [controllerId, track])

  /** Remote: give control back. */
  const release = useCallback(() => {
    claimRef.current = { claimed: false, claimedAt: null }
    safeStorage.set(CLAIM_KEY, null)
    if (lockRef.current.controllerId === controllerId) {
      const cleared = { locked: false, controllerId: null }
      lockRef.current = cleared
      setLock(cleared)
    }
    track()
  }, [controllerId, track])

  return {
    connected,
    position,
    lock,
    controllerId,
    isHolder,
    lockedByOther,
    canControl,
    remoteCount,
    keyboardLock,
    screenOnline,
    navigate,
    navigateLocal,
    goTo,
    claim,
    release,
    setKeyboardLock,
  }
}

export type RealtimeControl = ReturnType<typeof useRealtimeControl>
