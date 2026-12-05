import { smoothstep } from '../store.js'

// The six galaxies, in scroll order. `id` doubles as the section anchor.
export const SECTORS = [
  { id: 'origin', name: 'Origin', place: 'Spiral galaxy PN-15', dist: '0 ly' },
  { id: 'fleet', name: 'The Fleet', place: 'Nebula NGC-1515', dist: '1.5 Mly' },
  { id: 'flagship', name: 'Flagship', place: 'Elliptical M-15', dist: '15 Mly' },
  { id: 'constellation', name: 'Constellation', place: "Hoag's Ring", dist: '150 Mly' },
  { id: 'horizon', name: 'Event Horizon', place: 'Black hole PEN-A*', dist: '1.5 Gly' },
  { id: 'home', name: 'Home', place: 'The pen-iverse', dist: '15 Gly' },
]
export const LAST = SECTORS.length - 1

const easeIn = (x) => x * x * x
const easeOut = (x) => 1 - (1 - x) ** 3

// A hyperjump between galaxy k and k+1, derived from the scroll formation float.
//   J         warp intensity: 0 at rest, 1 mid-jump
//   shape     which galaxy is on screen (swaps at the midpoint, hidden by `fade`)
//   away      the old galaxy rushing past the camera, 0 → 1
//   incoming  the new galaxy arriving from deep space, 1 → 0
export function jumpState(f) {
  const c = Math.min(Math.max(f, 0), LAST)
  const k = Math.min(Math.floor(c), LAST)
  const frac = c - k
  const J = smoothstep(0, 0.3, frac) * (1 - smoothstep(0.7, 1, frac))
  return {
    k,
    frac,
    J,
    shape: frac < 0.5 ? k : k + 1,
    away: frac < 0.5 ? easeIn(frac * 2) : 0,
    incoming: frac < 0.5 ? 0 : 1 - easeOut((frac - 0.5) * 2),
    fade: smoothstep(0.02, 0.12, Math.abs(frac - 0.5)),
    flash: J * (1 - smoothstep(0, 0.07, Math.abs(frac - 0.5))),
  }
}

// Written once per frame by the scene's Director, read by everything 3D.
export const W = jumpState(0)
