import { Vector3 } from 'three'
import { FIFTEEN_LENGTH, segmentAt } from '../../shared/fifteen.js'
import { smoothstep } from '../../store.js'

// One formation per galaxy. Each places stylus i of n at time t, writing into `o`:
//   p, d     position and the direction the nib points
//   spin     roll around the stylus's own axis
//   scale    size; stretch elongates along the axis
//   thrust   engine glow, 0..1

export const STYLUS_LEN = 3.1
const TAU = Math.PI * 2

export const makeOut = () => ({ p: new Vector3(), d: new Vector3(0, 1, 0), spin: 0, scale: 1, stretch: 1, thrust: 0 })

// 0 — orbiting the galactic core
function orbit(i, n, t, o) {
  const a = (i / n) * TAU + t * 0.3
  const r = 6.5 + Math.sin(i * 1.7) * 0.7
  o.p.set(Math.cos(a) * r, Math.sin(t * 0.8 + i) * 0.3, Math.sin(a) * r)
  o.d.set(-Math.sin(a), 0, Math.cos(a))
  o.spin = t * 0.8 + i
  o.scale = 0.7
  o.stretch = 1
  o.thrust = 0.35
}

// 1 — a V formation flying into the nebula, leader furthest ahead
function fleet(i, n, t, o) {
  const k = Math.ceil(i / 2)
  const side = i % 2 ? -1 : 1
  o.p.set(side * k * 0.62, -k * 0.16 + Math.sin(t * 1.3 + k * 0.7) * 0.15, k * 0.9 - 5)
  o.d.set(Math.sin(t * 0.5 + k) * 0.05, 0.03, -1)
  o.spin = side * Math.sin(t * 0.9 + k) * 0.35
  o.scale = 0.7
  o.stretch = 1
  o.thrust = 1
}

// 2 — the flagship up close, the rest of the fleet circling far behind
function flagship(i, n, t, o) {
  if (i === n - 1) {
    o.p.set(-2.2, Math.sin(t * 0.8) * 0.15, 1.5)
    o.d.set(1, Math.sin(t * 0.4) * 0.08, Math.sin(t * 0.25) * 0.3)
    o.spin = t * 0.5
    o.scale = 1.5
    o.thrust = 0.15
  } else {
    const a = (i / (n - 1)) * TAU + t * 0.12
    o.p.set(Math.cos(a) * 10, Math.sin(a) * 5, -9 + Math.sin(a * 2 + t) * 0.6)
    o.d.set(-Math.sin(a), Math.cos(a), 0)
    o.spin = t + i
    o.scale = 0.55
    o.thrust = 0.6
  }
  o.stretch = 1
}

// 3 — the styluses are the stars of a constellation shaped like 15
function constellation(i, n, t, o) {
  const s = ((i + 0.5) / n) * FIFTEEN_LENGTH
  const seg = segmentAt(s)
  const l = s - seg.start
  o.p.set(seg.ax + seg.dx * l, seg.ay + seg.dy * l, Math.sin(t * 0.7 + i) * 0.2)
  o.d.set(seg.dx, seg.dy, 0)
  o.spin = t * 1.5 + i
  o.scale = (FIFTEEN_LENGTH / n / STYLUS_LEN) * 0.8
  o.stretch = 1
  o.thrust = 0
}

// 4 — spiralling into the black hole, spaghettified on the way down
function horizon(i, n, t, o) {
  const u = (i / n + t * 0.035) % 1 // 0 at the outer edge, 1 at the horizon
  const r = 10.5 - u * 7.8
  const a = i * 2.39996 + t * 0.2 + 9 * u * u
  const fall = u * u
  o.p.set(Math.cos(a) * r, Math.sin(t * 2 + i) * 0.08, Math.sin(a) * r)
  o.d.set(-Math.sin(a) * (1 - fall) - Math.cos(a) * fall, 0, Math.cos(a) * (1 - fall) - Math.sin(a) * fall)
  o.spin = t * 3
  o.scale = 0.6 * smoothstep(0, 0.08, u) * (1 - smoothstep(0.88, 1, u)) + 1e-4
  o.stretch = 1 + u ** 3 * 4
  o.thrust = 0.6
}

// 5 — a ring of styluses around the star-written PEN 15
function halo(i, n, t, o) {
  const a = (i / n) * TAU + t * 0.25
  o.p.set(Math.cos(a) * 15, Math.sin(a) * 7.5, Math.sin(a * 2 + t) * 0.6)
  o.d.set(-Math.sin(a) * 15, Math.cos(a) * 7.5, 0)
  o.spin = t * 1.2 + i
  o.scale = 0.75
  o.stretch = 1
  o.thrust = 0.3
}

// Mid-jump: a V formation flying just ahead of the camera, in camera space.
export function jumpFleet(i, n, t, o) {
  const k = Math.ceil(i / 2)
  const side = i % 2 ? -1 : 1
  o.p.set(side * k * 0.55, -1.3 - k * 0.12 + Math.sin(t * 7 + i) * 0.03, -12 + k * 0.8)
  o.d.set(0, 0, -1)
  o.spin = side * Math.sin(t * 2 + k) * 0.25
  o.scale = 0.55
  o.stretch = 1
  o.thrust = 1
}

export const FORMATIONS = [orbit, fleet, flagship, constellation, horizon, halo]
