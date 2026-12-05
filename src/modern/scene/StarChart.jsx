import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { FIFTEEN_STROKES } from '../../shared/fifteen.js'
import { W } from '../warp.js'

const additive = { transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }

// Star-chart overlay for the constellation: the 15 figure, its stars and a coordinate grid.
export function StarChart() {
  const group = useRef()
  const parts = useMemo(() => {
    const figure = []
    for (const s of FIFTEEN_STROKES) {
      for (let k = 0; k < s.length - 1; k++) figure.push(s[k][0], s[k][1], -0.4, s[k + 1][0], s[k + 1][1], -0.4)
    }
    const grid = []
    const z = -6
    for (const r of [4, 8, 13]) {
      for (let a = 0; a < 96; a++) {
        const a0 = (a / 96) * Math.PI * 2
        const a1 = ((a + 1) / 96) * Math.PI * 2
        grid.push(Math.cos(a0) * r, Math.sin(a0) * r, z, Math.cos(a1) * r, Math.sin(a1) * r, z)
      }
    }
    for (let a = 0; a < 12; a++) {
      const ang = (a / 12) * Math.PI * 2
      grid.push(Math.cos(ang) * 2, Math.sin(ang) * 2, z, Math.cos(ang) * 15, Math.sin(ang) * 15, z)
    }
    const stars = FIFTEEN_STROKES.flat().flatMap(([x, y]) => [x, y, -0.4])
    const geo = (arr) => new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(arr, 3))
    return {
      figure: geo(figure),
      grid: geo(grid),
      stars: geo(stars),
      figureMat: new THREE.LineBasicMaterial({ color: new THREE.Color(0.4, 0.9, 1.4), ...additive }),
      gridMat: new THREE.LineBasicMaterial({ color: new THREE.Color(0.4, 0.6, 1.2), ...additive }),
      starMat: new THREE.PointsMaterial({ color: new THREE.Color(2, 2, 2.4), size: 0.3, ...additive }),
    }
  }, [])

  useFrame(() => {
    const o = W.shape === 3 ? W.fade : 0
    group.current.visible = o > 0.01
    parts.figureMat.opacity = o * 0.8
    parts.gridMat.opacity = o * 0.16
    parts.starMat.opacity = o
  })

  return (
    <group ref={group} visible={false}>
      <lineSegments geometry={parts.grid} material={parts.gridMat} raycast={() => null} />
      <lineSegments geometry={parts.figure} material={parts.figureMat} raycast={() => null} />
      <points geometry={parts.stars} material={parts.starMat} raycast={() => null} />
    </group>
  )
}
