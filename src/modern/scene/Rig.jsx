import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { W } from '../warp.js'
import { S, now } from '../../store.js'

// One camera shot per galaxy: [position xyz, look-at xyz, portrait raise, portrait x-shift].
// Landscape layouts put panels at the side; portrait puts them at the bottom, so there
// the subject is raised above the panel and re-centred.
const SHOTS = [
  (t) => [Math.sin(t * 0.05) * 2, 7.5, 19, 0, -0.5, 0, 0, 0],
  (t) => [Math.sin(t * 0.3) * 0.5, 2.2, 8.5, 0, 0, -8, 2.4, 0],
  (t) => [Math.sin(t * 0.2) * 0.8, 0.3, 9, 0, 0, 0, 1.6, -2.2],
  () => [0, -2.6, 23, 0, -2.6, 0, 0.4, 0],
  (t) => [-3.5 + Math.sin(t * 0.1) * 1.5, 3.2, 17, -3.5, 0, 0, 1, 3.5],
  () => [0, 0, 27, 0, 0, 0, 0, 0],
]

const pos = new THREE.Vector3()
const look = new THREE.Vector3()
const curLook = new THREE.Vector3()
const ease = (x) => x * x * (3 - 2 * x)

export function Rig() {
  useFrame(({ camera, size }, dt) => {
    const t = now()
    const e = ease(W.frac)
    const a = SHOTS[W.k](t)
    const b = SHOTS[Math.min(W.k + 1, SHOTS.length - 1)](t)
    const v = a.map((x, j) => x + (b[j] - x) * e)

    // Pull back on portrait screens so everything still fits.
    const aspect = size.width / size.height
    const pull = Math.max(1, 1.15 / aspect)
    look.set(v[3], v[4], v[5])
    pos.set(v[0], v[1], v[2]).sub(look).multiplyScalar(pull).add(look)
    if (aspect < 1) {
      const raise = v[6] * (1 / aspect - 1) * 3
      pos.x += v[7]
      look.x += v[7]
      pos.y -= raise
      look.y -= raise
    }
    pos.x += S.mouse.x * 0.6
    pos.y += S.mouse.y * 0.4

    const shake = S.calm ? 0 : W.J * 0.08
    pos.x += (Math.random() - 0.5) * shake
    pos.y += (Math.random() - 0.5) * shake

    const s = 1 - Math.exp(-dt * 3)
    camera.position.lerp(pos, s)
    curLook.lerp(look, s)
    camera.lookAt(curLook)
    camera.rotateZ(W.J * Math.sin(t * 1.5) * (S.calm ? 0 : 0.08))

    // Warp: the field of view stretches out mid-jump.
    const fov = 48 + W.J * (S.calm ? 8 : 38) + Math.min(S.speed / 150, 10)
    camera.fov += (fov - camera.fov) * Math.min(1, dt * 5)
    camera.updateProjectionMatrix()
    camera.updateMatrixWorld()
  }, -1)
  return null
}
