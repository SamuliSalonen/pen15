import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { Billboard } from '@react-three/drei'
import * as THREE from 'three'
import { W } from '../warp.js'
import { now } from '../../store.js'

// The shadow, plus a camera-facing photon ring and the lensed far side of the disk.
const ringMaterial = () =>
  new THREE.ShaderMaterial({
    uniforms: { uOpacity: { value: 1 }, uTime: { value: 0 } },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }`,
    fragmentShader: /* glsl */ `
      uniform float uOpacity;
      uniform float uTime;
      varying vec2 vUv;
      void main() {
        vec2 p = (vUv - 0.5) * 14.0;
        float r = length(p);
        float photon = exp(-pow((r - 2.12) / 0.05, 2.0)) * 3.0;
        float lensed = exp(-pow((r - 2.75) / 0.42, 2.0));
        float doppler = 0.55 + 0.45 * (-p.x / max(r, 0.001));
        float flicker = 0.9 + 0.1 * sin(uTime * 3.0 + atan(p.y, p.x) * 6.0);
        float glow = exp(-r * 0.55) * 0.25;
        vec3 col = vec3(1.0, 0.85, 0.65) * photon
          + vec3(1.0, 0.55, 0.22) * lensed * doppler * flicker * 1.3
          + vec3(1.0, 0.5, 0.25) * glow;
        gl_FragColor = vec4(col * uOpacity, 1.0);
      }`,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  })

export function BlackHole() {
  const group = useRef()
  const ring = useMemo(ringMaterial, [])

  useFrame(() => {
    const on = W.shape === 4
    group.current.visible = on
    ring.uniforms.uOpacity.value = W.fade
    ring.uniforms.uTime.value = now()
  })

  return (
    <group ref={group} visible={false}>
      <mesh>
        <sphereGeometry args={[2, 48, 32]} />
        <meshBasicMaterial color="#000000" />
      </mesh>
      <Billboard>
        <mesh material={ring} raycast={() => null}>
          <planeGeometry args={[14, 14]} />
        </mesh>
      </Billboard>
    </group>
  )
}
