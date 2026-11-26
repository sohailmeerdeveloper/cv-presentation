/**
 * react-peeps ships as CommonJS; depending on the bundler its default
 * export can arrive wrapped one level deep. Unwrap it once here.
 */
import * as PeepModule from 'react-peeps'
import type PeepDefault from 'react-peeps'

type PeepComponent = typeof PeepDefault

const mod = PeepModule as unknown as { default?: PeepComponent | { default?: PeepComponent } }
const inner = mod.default as { default?: PeepComponent } | PeepComponent | undefined
const Peep: PeepComponent = (typeof inner === 'function' ? inner : (inner as { default?: PeepComponent })?.default) as PeepComponent

export default Peep
