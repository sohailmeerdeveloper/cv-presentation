/**
 * Tiny module-level store for the current navigation direction.
 *
 * Motion variants are resolved at animation time, so reading the direction
 * from here (instead of passing it through props) means even components that
 * are already exiting animate the correct way when the presenter presses Back.
 */
export type Direction = 1 | -1

let current: Direction = 1

export const setDirection = (dir: Direction) => {
  current = dir
}

export const getDirection = (): Direction => current
