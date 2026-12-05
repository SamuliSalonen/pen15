import { useRef } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { Environment, Lightformer, Stars } from '@react-three/drei'
import { EffectComposer, Bloom, ChromaticAberration, Vignette } from '@react-three/postprocessing'
import * as THREE from 'three'
import { Galaxy } from './Galaxy.jsx'
import { Stylus } from './Stylus.jsx'
import { Warp } from './Warp.jsx'
import { Rig } from './Rig.jsx'
import { W, jumpState } from '../warp.js'
import { S } from '../../store.js'

// Runs first every frame: derive the jump state everything else reads.
function Director() {
  useFrame(() => Object.assign(W, jumpState(S.formation)), -1)
  return null
}

function Starfield() {
  const ref = useRef()
  useFrame((_, dt) => {
    ref.current.rotation.y += dt * (0.004 + W.J * 0.25)
  })
  return (
    <group ref={ref}>
      <Stars radius={180} depth={80} count={6000} factor={6} saturation={0.6} fade speed={0.6} />
    </group>
  )
}

function Effects() {
  const ca = useRef()
  const bloom = useRef()
  useFrame(() => {
    const amt = 0.0006 + W.J * (S.calm ? 0.002 : 0.006) + Math.min(S.speed / 3000, 1) * 0.003
    ca.current?.offset.set(amt, amt * 0.6)
    if (bloom.current) bloom.current.intensity = 1.3 + W.flash * 2
  })
  return (
    <EffectComposer multisampling={0}>
      <Bloom ref={bloom} mipmapBlur intensity={1.3} luminanceThreshold={0.25} luminanceSmoothing={0.3} />
      <ChromaticAberration ref={ca} radialModulation modulationOffset={0.15} />
      <Vignette eskil={false} offset={0.25} darkness={0.75} />
    </EffectComposer>
  )
}

export default function Space() {
  return (
    <div className="space-canvas" aria-hidden="true">
      <Canvas
        dpr={[1, 1.75]}
        camera={{ position: [0, 7.5, 19], fov: 48, near: 0.1, far: 1200 }}
        gl={{ antialias: false, powerPreference: 'high-performance' }}
        onCreated={({ gl }) => (gl.toneMapping = THREE.ACESFilmicToneMapping)}
      >
        <Director />
        <Rig />
        <color attach="background" args={['#02030a']} />
        <ambientLight intensity={0.25} />
        <directionalLight position={[4, 6, 8]} intensity={1.6} color="#dfe8ff" />
        <pointLight position={[0, 0, 0]} intensity={60} distance={30} color="#9ab8ff" />
        <Environment resolution={256} frames={1}>
          <Lightformer form="rect" color="#cfe0ff" intensity={4} position={[0, 5, -6]} scale={[10, 2, 1]} />
          <Lightformer form="rect" color="#5ef0ff" intensity={3} position={[-7, 1, 3]} rotation-y={Math.PI / 2} scale={[8, 1.2, 1]} />
          <Lightformer form="rect" color="#ff5ad9" intensity={3} position={[7, -1, 3]} rotation-y={-Math.PI / 2} scale={[8, 1.2, 1]} />
          <Lightformer form="ring" color="#ffffff" intensity={2} position={[0, -5, 5]} scale={4} />
        </Environment>
        <Starfield />
        <Galaxy />
        {Array.from({ length: 15 }, (_, i) => (
          <Stylus key={i} i={i} n={15} />
        ))}
        <Warp />
        <Effects />
      </Canvas>
    </div>
  )
}
