/**
 * useRealtimeControl — the single hook both the projector (SceneManager) and
 * the phone (ControlRemote) use to talk to each other over Supabase Realtime.
 *
 * ─── How it works ────────────────────────────────────────────────────────
 *
 *  • Channel   One fixed channel, `SESSION_ID`. Everyone who opens the site
 *              joins it — there is no pairing step.
 *
 *  • Broadcast Navigation is a low-latency Broadcast event:
 *                { type: 'navigate', index, beat, seq, controllerId }
 *              The phone computes the *absolute* target position and sends
 *              it, so a duplicated or late message can never double-advance.
 *
 *  • Presence  Every client also publishes a small Presence record:
 *                { role, controllerId, claimed, claimedAt, index, beat, seq }
 *              Presence gives us two things with no database at all:
 *                1. The lock. The holder is the `remote` with `claimed: true`
 *                   and the earliest `claimedAt`. Because every client sees
 *                   the same presence state, the lock is consistent across
 *                   networks (mobile data ↔ classroom Wi-Fi).
 *                2. Late-join sync. A device that (re)connects adopts the
 *                   position with the highest `seq` found in presence, so a
 *                   reloaded projector jumps straight back to the live scene.
 *
 *  • Lock rules (enforced client-side, see `claim` / `canControl`):
 *      - nobody holds it  → any phone may navigate, any phone may claim it
 *      - I hold it        → I can release and re-claim freely
 *      - someone else     → my buttons are disabled and claim() is rejected
 *    The projector ignores navigate events from a non-holder while a lock
 *    is held, so a rogue tab can't hijack the presentation.
 *
 *  • Reliability: if the channel errors or times out we tear it down and
 *    rejoin with back-off. The UI never blanks — it just keeps the last known
 *    scene and the status dot turns grey.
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
  /** Unique per tab, so two tabs on one phone are separate presence entries. */
  const presenceKey = useMemo(() => `${role}-${uuid()}`, [role])

  const [connected, setConnected] = useState(false)
  const [position, setPosition] = useState<Position>(START)
  const [lock, setLock] = useState<LockState>({ locked: false, controllerId: null })
  const [remoteCount, setRemoteCount] = useState(0)

  // Mutable mirrors used inside socket callbacks (avoid stale closures).
  const channelRef = useRef<RealtimeChannel | null>(null)
  const positionRef = useRef<Position>(START)
  const seqRef = useRef(0)
  const lockRef = useRef<LockState>(lock)
  /** When this client last (re)joined the channel — see late-join sync. */
  const joinedAtRef = useRef(0)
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

  const applyPosition = useCallback((pos: Position, seq: number) => {
    seqRef.current = Math.max(seqRef.current, seq)
    positionRef.current = pos
    setPosition(pos)
  }, [])

  /** Publish this client's presence record (position + claim state). */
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
    }
    ch.track(meta).catch(() => {
      /* will be retried on the next sync / reconnect */
    })
  }, [controllerId, role])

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

      // 1) Lock: earliest claim among remotes wins (ties → lowest id).
      const claims = metas
        .filter((m) => m.role === 'remote' && m.claimed && typeof m.claimedAt === 'number')
        .sort((a, b) => (a.claimedAt! - b.claimedAt!) || a.controllerId.localeCompare(b.controllerId))
      const holder = claims[0]?.controllerId ?? null
      const nextLock: LockState = { locked: !!holder, controllerId: holder }
      lockRef.current = nextLock
      setLock(nextLock)
      setRemoteCount(new Set(metas.filter((m) => m.role === 'remote').map((m) => m.controllerId)).size)

      // A stale claim of mine (e.g. restored from storage) never queues up
      // behind someone else's lock — drop it so control can't silently jump.
      if (role === 'remote' && claimRef.current.claimed && holder && holder !== controllerId) {
        claimRef.current = { claimed: false, claimedAt: null }
        safeStorage.set(CLAIM_KEY, null)
        track()
      }

      // 2) Late-join sync: adopt the freshest position anyone knows about.
      //    The projector only does this right after (re)joining — mid-talk
      //    it follows live broadcasts, so a lingering record from a closed
      //    tab can never yank the scene backwards. Phones keep adopting so
      //    their counter also follows the projector's arrow-key fallback.
      const adopt = role === 'remote' || Date.now() - joinedAtRef.current < 4000
      let best: PresenceMeta | null = null
      for (const m of metas) if (!best || m.seq > best.seq) best = m
      if (adopt && best && best.seq > seqRef.current) {
        const pos = sanitizePosition(best)
        if (pos) applyPosition(pos, best.seq)
      }
    }

    const connect = () => {
      if (disposed) return
      const ch = supabase.channel(SESSION_ID, {
        config: { broadcast: { self: false, ack: false }, presence: { key: presenceKey } },
      })
      channelRef.current = ch

      ch.on('broadcast', { event: 'navigate' }, ({ payload }) => {
        const pos = sanitizePosition(payload)
        if (!pos) return
        const sender = (payload as { controllerId?: string }).controllerId ?? null
        const currentLock = lockRef.current
        // While a lock is held, only the holder's events count.
        if (currentLock.locked && sender !== currentLock.controllerId) return
        const seq = Number((payload as { seq?: number }).seq) || seqRef.current + 1
        applyPosition(pos, seq)
        // The projector echoes its position into presence for late joiners.
        if (role === 'screen') track()
      })

      ch.on('presence', { event: 'sync' }, () => handlePresenceSync(ch))

      ch.subscribe((status) => {
        if (disposed) return
        if (status === 'SUBSCRIBED') {
          attempt = 0
          joinedAtRef.current = Date.now()
          setConnected(true)
          track()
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
      retryTimer = setTimeout(async () => {
        retryTimer = undefined
        const old = channelRef.current
        channelRef.current = null
        if (old) {
          try {
            await supabase.removeChannel(old)
          } catch {
            /* ignore */
          }
        }
        connect()
      }, delay)
    }

    connect()

    // Phones sleep; Wi-Fi blips. When the tab comes back, make sure we're live.
    const revive = () => {
      if (document.visibilityState !== 'visible') return
      const ch = channelRef.current
      if (!ch || ch.state === 'closed' || ch.state === 'errored') scheduleReconnect()
      else track()
    }
    document.addEventListener('visibilitychange', revive)
    window.addEventListener('online', revive)

    // Leave cleanly on reload/close so our presence record disappears now,
    // not after the server's timeout.
    const leave = () => {
      const ch = channelRef.current
      if (!ch) return
      ch.untrack().catch(() => {})
      supabase.removeChannel(ch)
    }
    window.addEventListener('pagehide', leave)

    return () => {
      disposed = true
      if (retryTimer) clearTimeout(retryTimer)
      document.removeEventListener('visibilitychange', revive)
      window.removeEventListener('online', revive)
      window.removeEventListener('pagehide', leave)
      const ch = channelRef.current
      channelRef.current = null
      if (ch) supabase.removeChannel(ch)
    }
  }, [applyPosition, presenceKey, role, track])

  /* ------------------------------------------------------------- derived */
  const isHolder = lock.locked && lock.controllerId === controllerId
  const lockedByOther = lock.locked && !isHolder
  const canControl = role === 'remote' && !lockedByOther

  /* ------------------------------------------------------------- actions */

  /** Remote: move one beat forward/back and broadcast the absolute target. */
  const navigate = useCallback(
    (delta: 1 | -1) => {
      if (role !== 'remote') return false
      const l = lockRef.current
      if (l.locked && l.controllerId !== controllerId) return false
      const next = stepPosition(positionRef.current, delta)
      if (next.index === positionRef.current.index && next.beat === positionRef.current.beat) return false
      const seq = seqRef.current + 1
      applyPosition(next, seq)
      channelRef.current
        ?.send({
          type: 'broadcast',
          event: 'navigate',
          payload: { type: 'navigate', index: next.index, beat: next.beat, seq, controllerId },
        })
        .catch(() => {})
      track()
      return true
    },
    [applyPosition, controllerId, role, track],
  )

  /** Remote: jump straight to a position (used by "Restart"). */
  const goTo = useCallback(
    (pos: Position) => {
      if (role !== 'remote') return false
      const l = lockRef.current
      if (l.locked && l.controllerId !== controllerId) return false
      const seq = seqRef.current + 1
      applyPosition(pos, seq)
      channelRef.current
        ?.send({
          type: 'broadcast',
          event: 'navigate',
          payload: { type: 'navigate', index: pos.index, beat: pos.beat, seq, controllerId },
        })
        .catch(() => {})
      track()
      return true
    },
    [applyPosition, controllerId, role, track],
  )

  /**
   * Screen: local-only navigation for the keyboard fallback. It also updates
   * the projector's presence record so phone counters stay in sync.
   */
  const navigateLocal = useCallback(
    (delta: 1 | -1) => {
      const next = stepPosition(positionRef.current, delta)
      if (next.index === positionRef.current.index && next.beat === positionRef.current.beat) return
      applyPosition(next, seqRef.current + 1)
      track()
    },
    [applyPosition, track],
  )

  /** Remote: try to take control. Returns false (with no change) if refused. */
  const claim = useCallback((): { ok: boolean; holder: string | null } => {
    const l = lockRef.current
    if (l.locked && l.controllerId !== controllerId) return { ok: false, holder: l.controllerId }
    // Reclaiming your own lock keeps your original timestamp (and priority).
    const claimedAt = l.controllerId === controllerId && claimRef.current.claimedAt ? claimRef.current.claimedAt : Date.now()
    claimRef.current = { claimed: true, claimedAt }
    safeStorage.set(CLAIM_KEY, JSON.stringify({ claimedAt }))
    // Optimistic local update; the presence sync will confirm it.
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
    navigate,
    navigateLocal,
    goTo,
    claim,
    release,
  }
}

export type RealtimeControl = ReturnType<typeof useRealtimeControl>
