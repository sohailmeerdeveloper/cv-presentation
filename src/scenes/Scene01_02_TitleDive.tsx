/**
 * Scenes 1 + 2 — Title → dive through the "o" → land on the CV signpost.
 *
 * For navigation they are two scenes (index 0 and 1); for the audience they
 * are one unbroken camera move. SceneManager keeps this component mounted
 * across both indices, so changing `index` simply retargets the zoom:
 *
 *   Scene 1 (index 0)  title at rest, glow drifting, faint ring on the "o"
 *   Next               2.2 s continuous zoom through space and sky
 *   Scene 2 (index 1)  landed: sign lettering enters, hills drift slowly
 *   Back               the same zoom, played in reverse
 */
import { useRef } from 'react'
import { ZoomWorld } from '../components/ZoomWorld'

export function TitleDiveSequence({ index }: { index: number }) {
  // Arriving via Back from Scene 3 mounts directly in the landed state.
  const mountedLanded = useRef(index === 1).current
  return <ZoomWorld initial={mountedLanded ? 1 : 0} target={index === 1 ? 1 : 0} titleEntrance />
}
