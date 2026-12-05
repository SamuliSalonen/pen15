import { S } from '../store.js'
import { jumpState } from './warp.js'

// Deep-space ambience in WebAudio: a slow pad through a long reverb, a sub drone,
// sonar pings, and a warp roar that rises with every hyperjump.

const BAR = 8 // seconds per chord
const CHORDS = [
  [45, 52, 55, 59, 64], // Am9
  [41, 48, 52, 55, 60], // Fmaj7
  [48, 55, 59, 62, 67], // Cmaj7
  [43, 50, 54, 57, 62], // G6/9
]
const PINGS = [69, 72, 74, 76, 79, 81, 84, 86]
const VOLUME = 0.5

let ctx, master, wet, padBus, padFilter, warpGain, warpFilter, whine, timer
let muted = true
let nextChord = 0
let chordIndex = 0
let nextPing = 0
const listeners = new Set()

const midi = (n) => 440 * 2 ** ((n - 69) / 12)

function impulse(seconds, decay) {
  const len = Math.floor(ctx.sampleRate * seconds)
  const buf = ctx.createBuffer(2, len, ctx.sampleRate)
  for (let c = 0; c < 2; c++) {
    const d = buf.getChannelData(c)
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len) ** decay
  }
  return buf
}

function pad(notes, t) {
  notes.forEach((n, j) => {
    for (const detune of [-8, 8]) {
      const o = ctx.createOscillator()
      const g = ctx.createGain()
      o.type = 'sawtooth'
      o.frequency.value = midi(n)
      o.detune.value = detune + (j % 2 ? 3 : -3)
      g.gain.setValueAtTime(0.0001, t)
      g.gain.exponentialRampToValueAtTime(0.03, t + 3)
      g.gain.setValueAtTime(0.03, t + BAR - 1)
      g.gain.exponentialRampToValueAtTime(0.0001, t + BAR + 3)
      o.connect(g).connect(padBus)
      o.start(t)
      o.stop(t + BAR + 3.1)
    }
  })
}

function ping(t, note, gain = 0.05) {
  const o = ctx.createOscillator()
  const g = ctx.createGain()
  o.type = 'sine'
  o.frequency.value = midi(note)
  g.gain.setValueAtTime(0.0001, t)
  g.gain.exponentialRampToValueAtTime(gain, t + 0.01)
  g.gain.exponentialRampToValueAtTime(0.0001, t + 1.6)
  o.connect(g)
  g.connect(wet)
  g.connect(master)
  o.start(t)
  o.stop(t + 1.7)
}

function tick() {
  const t = ctx.currentTime
  if (t + 0.5 > nextChord) {
    pad(CHORDS[chordIndex++ % CHORDS.length], nextChord)
    nextChord += BAR
  }
  if (t > nextPing) {
    ping(t + 0.05, PINGS[(Math.random() * PINGS.length) | 0], 0.025)
    nextPing = t + 1.5 + Math.random() * 3
  }
  const drive = Math.min(1, jumpState(S.formation).J + S.speed / 6000)
  warpGain.gain.setTargetAtTime(drive * 0.35, t, 0.1)
  warpFilter.frequency.setTargetAtTime(250 + drive * 3200, t, 0.1)
  whine.frequency.setTargetAtTime(60 + drive * 340, t, 0.15)
  padFilter.frequency.setTargetAtTime(700 + drive * 2500, t, 0.2)
}

function ensure() {
  if (ctx) return true
  const AC = window.AudioContext || window.webkitAudioContext
  if (!AC) return false
  ctx = new AC()

  master = ctx.createGain()
  master.gain.value = 0
  master.connect(ctx.createDynamicsCompressor()).connect(ctx.destination)

  const verb = ctx.createConvolver()
  verb.buffer = impulse(4, 2.5)
  wet = ctx.createGain()
  wet.gain.value = 0.8
  wet.connect(verb).connect(master)

  padFilter = ctx.createBiquadFilter()
  padFilter.type = 'lowpass'
  padFilter.frequency.value = 900
  padFilter.Q.value = 2
  padBus = ctx.createGain()
  padBus.connect(padFilter)
  padFilter.connect(master)
  padFilter.connect(wet)

  const sub = ctx.createOscillator()
  const subGain = ctx.createGain()
  sub.frequency.value = 55
  subGain.gain.value = 0.08
  sub.connect(subGain).connect(master)
  sub.start()

  const noise = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate)
  const d = noise.getChannelData(0)
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1
  const rush = ctx.createBufferSource()
  rush.buffer = noise
  rush.loop = true
  warpFilter = ctx.createBiquadFilter()
  warpFilter.type = 'bandpass'
  warpFilter.Q.value = 1.2
  warpGain = ctx.createGain()
  warpGain.gain.value = 0
  rush.connect(warpFilter).connect(warpGain)
  warpGain.connect(master)
  warpGain.connect(wet)
  rush.start()

  whine = ctx.createOscillator()
  whine.type = 'triangle'
  const whineGain = ctx.createGain()
  whineGain.gain.value = 0.12
  whine.connect(whineGain).connect(warpGain)
  whine.start()

  nextChord = ctx.currentTime + 0.1
  nextPing = ctx.currentTime + 2
  timer = setInterval(tick, 50)
  return true
}

export const ambience = {
  get muted() {
    return muted
  },
  subscribe(fn) {
    listeners.add(fn)
    return () => listeners.delete(fn)
  },
  setMuted(m) {
    muted = m
    if (!m && !ensure()) return
    if (ctx) {
      ctx.resume()
      master.gain.setTargetAtTime(m ? 0 : VOLUME, ctx.currentTime, 0.3)
    }
    listeners.forEach((fn) => fn(m))
  },
  // A two-note scanner chirp when you click a stylus.
  blip(i = 0) {
    if (muted || !ctx) return
    const t = ctx.currentTime
    ping(t, 84 + (i % 5) * 2, 0.08)
    ping(t + 0.08, 91 + (i % 5) * 2, 0.06)
  },
  dispose() {
    clearInterval(timer)
  },
}
