/**
 * The ordered list of the 14 scenes, as data.
 *
 * Kept free of React so both the big screen (SceneManager) and the phone
 * remote (ControlRemote) can share it: the phone uses it to label progress
 * ("Scene 6 / 14 • 2 of 3") and to compute the next position before
 * broadcasting it.
 */
export interface SceneMeta {
  /** Short human title, shown on the phone so the presenter knows what's up. */
  title: string
  /** Number of internal beats. Most scenes have 1; "Why does it matter?" has 3. */
  beats: number
  /** Presenter attribution for the corner label (Scenes 4–7 and 9–12). */
  presenter?: 'Sohail' | 'Asim'
}

export const SCENES: SceneMeta[] = [
  { title: 'Title: Sohail and Asim', beats: 1 },
  { title: 'Dive into the globe: CV', beats: 1 },
  { title: '"Hi! I need a job."', beats: 1, presenter: 'Sohail' },
  { title: 'What does CV actually mean?', beats: 1, presenter: 'Sohail' },
  { title: 'CV vs. Resume', beats: 1, presenter: 'Sohail' },
  { title: 'Why does it matter?', beats: 3, presenter: 'Sohail' },
  { title: 'Where are CVs used?', beats: 1, presenter: 'Sohail' },
  { title: 'Handoff: how do you build one?', beats: 1 },
  { title: "Let's build one together", beats: 1, presenter: 'Asim' },
  { title: '1. Personal details', beats: 1, presenter: 'Asim' },
  { title: '2. Profile summary', beats: 1, presenter: 'Asim' },
  { title: '3. Education', beats: 1, presenter: 'Asim' },
  { title: '4. Experience', beats: 1, presenter: 'Asim' },
  { title: '5. Projects', beats: 1, presenter: 'Asim' },
  { title: '6. Skills & languages', beats: 1, presenter: 'Asim' },
  { title: 'Final check: ready to send', beats: 1, presenter: 'Asim' },
  { title: 'Back to the globe', beats: 1 },
  { title: 'Thank You!', beats: 1 },
]

export const SCENE_COUNT = SCENES.length

export interface Position {
  /** 0-based scene index. */
  index: number
  /** 0-based beat inside the scene (only Scene 6 uses >0). */
  beat: number
}

export const START: Position = { index: 0, beat: 0 }

/** Compare two positions: negative if a is before b. */
export const comparePositions = (a: Position, b: Position) =>
  a.index !== b.index ? a.index - b.index : a.beat - b.beat

/** Step one beat forward/backward. Returns the same position at the ends. */
export const stepPosition = (pos: Position, delta: 1 | -1): Position => {
  const scene = SCENES[pos.index]
  if (delta === 1) {
    if (pos.beat < scene.beats - 1) return { index: pos.index, beat: pos.beat + 1 }
    if (pos.index < SCENE_COUNT - 1) return { index: pos.index + 1, beat: 0 }
    return pos
  }
  if (pos.beat > 0) return { index: pos.index, beat: pos.beat - 1 }
  if (pos.index > 0) {
    const prev = SCENES[pos.index - 1]
    return { index: pos.index - 1, beat: prev.beats - 1 }
  }
  return pos
}

export const isFirst = (pos: Position) => pos.index === 0 && pos.beat === 0
export const isLast = (pos: Position) =>
  pos.index === SCENE_COUNT - 1 && pos.beat === SCENES[SCENE_COUNT - 1].beats - 1

/** Clamp anything that arrives over the network into a valid position. */
export const sanitizePosition = (raw: unknown): Position | null => {
  if (!raw || typeof raw !== 'object') return null
  const { index, beat } = raw as Record<string, unknown>
  if (typeof index !== 'number' || !Number.isInteger(index)) return null
  if (index < 0 || index >= SCENE_COUNT) return null
  const b = typeof beat === 'number' && Number.isInteger(beat) ? beat : 0
  return { index, beat: Math.max(0, Math.min(SCENES[index].beats - 1, b)) }
}
