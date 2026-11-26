/**
 * Chooses the view for this device:
 *   width <= 768px (or a sideways phone) → phone remote (ControlRemote)
 *   otherwise      → projector (SceneManager)
 * Detection is by viewport width, not user-agent. For testing, append
 * `?view=remote` or `?view=screen` to force either view.
 */
import { useEffect, useState } from 'react'
import { useRealtimeControl, type Role } from './hooks/useRealtimeControl'
import { SceneManager } from './components/SceneManager'
import { ControlRemote } from './components/ControlRemote'

const REMOTE_MAX_WIDTH = 768

const detectRole = (): Role => {
  const forced = new URLSearchParams(window.location.search).get('view')
  if (forced === 'remote' || forced === 'screen') return forced
  if (window.innerWidth <= REMOTE_MAX_WIDTH) return 'remote'
  // a phone turned sideways is still a phone
  const coarse = window.matchMedia?.('(pointer: coarse)').matches
  return coarse && Math.min(window.innerWidth, window.innerHeight) <= 520 ? 'remote' : 'screen'
}

function View({ role }: { role: Role }) {
  const control = useRealtimeControl(role)
  return role === 'remote' ? <ControlRemote control={control} /> : <SceneManager control={control} />
}

export default function App() {
  const [role, setRole] = useState<Role>(detectRole)

  useEffect(() => {
    const onResize = () => setRole(detectRole())
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [])

  // `key` remounts the realtime hook cleanly if the role ever flips.
  return <View key={role} role={role} />
}
