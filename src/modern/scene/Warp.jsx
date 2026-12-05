import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { W } from '../warp.js'
import { S } from '../../store.js'

const COUNT = 1400
const DEPTH = 240

// Hyperspace streaks: lines in camera space rushing past during a jump.
const vertexShader = /* glsl */ `
  uniform float uTravel;
  uniform float uLen;
  uniform float uOpacity;
  attribute vec4 aSeed; // x, y, phase, 0 for the head / tail length for the tail
  attribute float aHue;
  varying vec3 vColor;
  varying float vAlpha;
  void main() {
    float z = -${DEPTH + 1}.0 + mod(aSeed.z * ${DEPTH}.0 + uTravel, ${DEPTH}.0);
    z -= aSeed.w * uLen;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(aSeed.x, aSeed.y, z, 1.0);
    vColor = mix(vec3(0.6, 0.8, 1.0), vec3(1.0, 0.5, 1.0), aHue) * 2.0;
    vAlpha = uOpacity * step(aSeed.w, 0.0) * smoothstep(-${DEPTH}.0, -150.0, z);
  }
`
const fragmentShader = /* glsl */ `
  varying vec3 vColor;
  varying float vAlpha;
  void main() {
    gl_FragColor = vec4(vColor * vAlpha, 1.0);
  }
`

export function Warp() {
  const lines = useRef()
  const travel = useRef(0)
  const { geometry, material } = useMemo(() => {
    const seeds = new Float32Array(COUNT * 2 * 4)
    const hues = new Float32Array(COUNT * 2)
    for (let i = 0; i < COUNT; i++) {
      const a = Math.random() * Math.PI * 2
      const r = 1.5 + Math.pow(Math.random(), 0.7) * 16
      const phase = Math.random()
      const len = 0.5 + Math.random()
      const hue = Math.random() < 0.8 ? 0 : Math.random()
      seeds.set([Math.cos(a) * r, Math.sin(a) * r, phase, 0, Math.cos(a) * r, Math.sin(a) * r, phase, len], i * 8)
      hues[i * 2] = hues[i * 2 + 1] = hue
    }
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(COUNT * 2 * 3), 3))
    g.setAttribute('aSeed', new THREE.BufferAttribute(seeds, 4))
    g.setAttribute('aHue', new THREE.BufferAttribute(hues, 1))
    const m = new THREE.ShaderMaterial({
      uniforms: { uTravel: { value: 0 }, uLen: { value: 0 }, uOpacity: { value: 0 } },
      vertexShader,
      fragmentShader,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    })
    return { geometry: g, material: m }
  }, [])

  useFrame(({ camera }, dt) => {
    const drive = Math.min(1, W.J + S.speed / 12000)
    travel.current += dt * (W.J * 420 + S.speed * 0.02)
    const u = material.uniforms
    u.uTravel.value = travel.current
    u.uLen.value = 2 + W.J * 60
    u.uOpacity.value = Math.min(1, drive * 1.5)
    lines.current.visible = drive > 0.01
    // Ride along with the camera.
    lines.current.position.copy(camera.position)
    lines.current.quaternion.copy(camera.quaternion)
  })

  return <lineSegments ref={lines} geometry={geometry} material={material} frustumCulled={false} raycast={() => null} />
}
