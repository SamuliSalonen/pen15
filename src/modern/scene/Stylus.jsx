import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { FORMATIONS, jumpFleet, makeOut } from './formations.js'
import { W } from '../warp.js'
import { S, now, hash } from '../../store.js'
import { ambience } from '../ambience.js'

// A stylus pointing up +Y, ~3.1 long: chrome nib, grip, glass plasma chamber,
// titanium body and an engine nozzle with an exhaust plume.
const G = {
  tip: new THREE.ConeGeometry(0.11, 0.45, 32),
  nib: new THREE.SphereGeometry(0.035, 12, 8),
  grip: new THREE.CylinderGeometry(0.12, 0.15, 0.5, 32),
  band: new THREE.TorusGeometry(0.158, 0.014, 8, 48),
  glass: new THREE.CylinderGeometry(0.158, 0.158, 0.9, 32, 1, true),
  core: new THREE.CylinderGeometry(0.05, 0.05, 0.86, 12),
  body: new THREE.CylinderGeometry(0.16, 0.16, 1.1, 32),
  cap: new THREE.CylinderGeometry(0.16, 0.11, 0.12, 32),
  nozzle: new THREE.TorusGeometry(0.1, 0.02, 8, 32),
  // unit-length cone hanging down from y=0, base at the nozzle
  plume: new THREE.ConeGeometry(0.12, 1, 24, 1, true).rotateX(Math.PI).translate(0, -0.5, 0),
}
const M = {
  shell: new THREE.MeshPhysicalMaterial({ color: '#1b1f2a', metalness: 0.85, roughness: 0.28, clearcoat: 1, clearcoatRoughness: 0.08 }),
  chrome: new THREE.MeshPhysicalMaterial({ color: '#ffffff', metalness: 1, roughness: 0.06 }),
  grip: new THREE.MeshStandardMaterial({ color: '#0d0f14', metalness: 0.3, roughness: 0.7 }),
  glass: new THREE.MeshPhysicalMaterial({
    color: '#cfe8ff',
    roughness: 0.05,
    transparent: true,
    opacity: 0.22,
    clearcoat: 1,
    side: THREE.DoubleSide,
    depthWrite: false,
  }),
  nib: new THREE.MeshBasicMaterial({ color: new THREE.Color(4, 4, 4), toneMapped: false }),
}

const plumeMaterial = (color) =>
  new THREE.ShaderMaterial({
    uniforms: { uColor: { value: color }, uIntensity: { value: 1 } },
    vertexShader: /* glsl */ `
      varying float vH;
      void main() {
        vH = -position.y;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }`,
    fragmentShader: /* glsl */ `
      uniform vec3 uColor;
      uniform float uIntensity;
      varying float vH;
      void main() {
        float a = pow(clamp(1.0 - vH, 0.0, 1.0), 2.5);
        gl_FragColor = vec4(uColor * a * uIntensity, 1.0);
      }`,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
  })

const UP = new THREE.Vector3(0, 1, 0)
const A = makeOut()
const B = makeOut()
const C = makeOut()
const qa = new THREE.Quaternion()
const qb = new THREE.Quaternion()
const qc = new THREE.Quaternion()
const tmp = new THREE.Quaternion()

const ease = (x) => x * x * (3 - 2 * x)
const lerp = (a, b, e) => a + (b - a) * e

function toQuat(o, q) {
  q.setFromUnitVectors(UP, o.d.normalize())
  return q.multiply(tmp.setFromAxisAngle(UP, o.spin))
}

export function Stylus({ i, n }) {
  const ref = useRef()
  const inner = useRef()
  const plume = useRef()
  const kick = useRef(0)
  const extraSpin = useRef(0)
  const hovered = useRef(false)
  const hover = useRef(0)
  const target = useMemo(() => ({ p: new THREE.Vector3(), q: new THREE.Quaternion(), s: 1, stretch: 1, thrust: 0 }), [])
  const mats = useMemo(() => {
    // Cyan → violet → magenta across the fleet; the flagship gets gold.
    const accent = new THREE.Color().setHSL(i === n - 1 ? 0.11 : 0.5 + (i / (n - 2)) * 0.36, 1, 0.6)
    return {
      accent,
      band: new THREE.MeshBasicMaterial({ color: accent.clone().multiplyScalar(3), toneMapped: false }),
      core: new THREE.MeshBasicMaterial({ color: accent.clone(), toneMapped: false }),
      plume: plumeMaterial(accent.clone().multiplyScalar(1.5)),
    }
  }, [i, n])
  const damp = 2.5 + hash(i) * 3

  useFrame(({ camera }, dt) => {
    const g = ref.current
    const t = now()
    const e = ease(W.frac)
    FORMATIONS[W.k](i, n, t, A)
    FORMATIONS[Math.min(W.k + 1, FORMATIONS.length - 1)](i, n, t, B)
    target.p.lerpVectors(A.p, B.p, e)
    target.q.slerpQuaternions(toQuat(A, qa), toQuat(B, qb), e)
    target.s = lerp(A.scale, B.scale, e)
    target.stretch = lerp(A.stretch, B.stretch, e)
    target.thrust = lerp(A.thrust, B.thrust, e)

    // Mid-jump the whole fleet flies with the camera.
    if (W.J > 0.001) {
      jumpFleet(i, n, t, C)
      C.p.applyMatrix4(camera.matrixWorld)
      C.d.transformDirection(camera.matrixWorld)
      target.p.lerp(C.p, W.J)
      target.q.slerp(toQuat(C, qc), W.J)
      target.s = lerp(target.s, C.scale, W.J)
      target.stretch = lerp(target.stretch, 1, W.J)
      target.thrust = lerp(target.thrust, 1, W.J)
    }

    const d = damp + W.J * 25
    g.position.lerp(target.p, 1 - Math.exp(-dt * d))
    g.quaternion.slerp(target.q, 1 - Math.exp(-dt * d * 1.3))

    kick.current *= Math.exp(-dt * 2)
    extraSpin.current += kick.current * dt * 30
    inner.current.rotation.y = extraSpin.current
    hover.current += ((hovered.current ? 1 : 0) - hover.current) * Math.min(1, dt * 10)
    const s = target.s * (1 + kick.current * 0.3 + hover.current * 0.12)
    g.scale.set(s, s * target.stretch, s)

    mats.core.color.copy(mats.accent).multiplyScalar(1.4 + Math.sin(t * 3 + i) * 0.5 + kick.current * 5)
    const thrust = target.thrust + kick.current
    plume.current.scale.set(1 + thrust * 0.4, 0.3 + thrust * 2.4 + W.J * 3, 1 + thrust * 0.4)
    mats.plume.uniforms.uIntensity.value = 0.5 + thrust * 1.2 + W.J
  })

  return (
    <group
      ref={ref}
      onClick={(e) => {
        e.stopPropagation()
        kick.current = 1
        ambience.blip(i)
        dispatchEvent(new CustomEvent('pen-scan', { detail: { x: e.nativeEvent.clientX, y: e.nativeEvent.clientY, i } }))
      }}
      onPointerOver={(e) => {
        e.stopPropagation()
        hovered.current = true
        S.hoverPen = true
      }}
      onPointerOut={() => {
        hovered.current = false
        S.hoverPen = false
      }}
    >
      <group ref={inner}>
        <mesh geometry={G.tip} material={M.chrome} position-y={1.375} />
        <mesh geometry={G.nib} material={M.nib} position-y={1.6} />
        <mesh geometry={G.grip} material={M.grip} position-y={0.9} />
        <mesh geometry={G.band} material={mats.band} position-y={0.62} rotation-x={Math.PI / 2} />
        <mesh geometry={G.glass} material={M.glass} position-y={0.15} />
        <mesh geometry={G.core} material={mats.core} position-y={0.15} />
        <mesh geometry={G.band} material={mats.band} position-y={-0.3} rotation-x={Math.PI / 2} />
        <mesh geometry={G.body} material={M.shell} position-y={-0.85} />
        <mesh geometry={G.cap} material={M.shell} position-y={-1.46} />
        <mesh geometry={G.nozzle} material={mats.band} position-y={-1.53} rotation-x={Math.PI / 2} />
        <group ref={plume} position-y={-1.53}>
          <mesh geometry={G.plume} material={mats.plume} raycast={() => null} />
        </group>
      </group>
    </group>
  )
}
