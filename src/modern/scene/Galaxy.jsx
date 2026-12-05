import { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { W } from '../warp.js'
import { now } from '../../store.js'
import { BlackHole } from './BlackHole.jsx'
import { StarChart } from './StarChart.jsx'

const COUNT = typeof innerWidth !== 'undefined' && innerWidth < 768 ? 60000 : 120000

// Every star gets four random numbers; each galaxy is a different procedural
// placement of the same stars, so one draw call covers all six galaxies.
const vertexShader = /* glsl */ `
  uniform float uTime;
  uniform float uShape;
  uniform float uFade;
  uniform float uSwirl;
  uniform float uPixelRatio;
  attribute vec4 aRand;
  attribute vec3 aText;
  varying vec3 vColor;
  varying float vAlpha;

  const float TAU = 6.28318530718;

  float hash(float n) { return fract(sin(n) * 43758.5453123); }

  vec3 rotY(vec3 p, float a) {
    float c = cos(a), s = sin(a);
    return vec3(c * p.x + s * p.z, p.y, -s * p.x + c * p.z);
  }

  vec3 sphereDir(float u, float v) {
    float th = u * TAU;
    float z = v * 2.0 - 1.0;
    float r = sqrt(1.0 - z * z);
    return vec3(r * cos(th), z, r * sin(th));
  }

  // 0 — three-armed spiral with a warm bulge
  void spiral(out vec3 p, out vec3 c) {
    float h = hash(aRand.x * 91.7 + aRand.z * 13.1);
    if (h < 0.16) {
      p = sphereDir(aRand.z, aRand.w) * pow(aRand.x, 2.0) * 2.4;
      p.y *= 0.6;
      c = vec3(1.0, 0.78, 0.5);
    } else {
      float r = 0.6 + pow(aRand.x, 1.4) * 14.0;
      float arm = floor(aRand.y * 3.0);
      float ang = arm / 3.0 * TAU + r * 0.42 - uTime * 0.35 / (0.6 + r * 0.12);
      float spread = pow(aRand.z, 2.5) * (0.4 + r * 0.12);
      float sa = aRand.w * TAU;
      float hy = hash(aRand.y * 57.3 + aRand.w * 7.1) - 0.5;
      p = vec3(cos(ang) * r + cos(sa) * spread, hy * (0.25 + 1.2 * exp(-r * 0.3)), sin(ang) * r + sin(sa) * spread);
      c = mix(vec3(1.0, 0.8, 0.6), mix(vec3(0.3, 0.5, 1.0), vec3(0.75, 0.35, 1.0), aRand.y), smoothstep(1.0, 7.0, r));
      c = mix(c, vec3(1.0, 0.45, 0.8), step(0.985, h));
    }
  }

  // 1 — clumpy emission nebula
  void nebula(out vec3 p, out vec3 c) {
    float lump = floor(aRand.y * 9.0);
    vec3 center = (vec3(hash(lump * 3.1), hash(lump * 5.7), hash(lump * 9.3)) - 0.5) * vec3(22.0, 9.0, 26.0) - vec3(0.0, 0.0, 10.0);
    float size = 2.5 + hash(lump * 2.3) * 4.5;
    p = center + sphereDir(aRand.z, aRand.w) * pow(aRand.x, 0.6) * size;
    p += vec3(sin(p.y * 0.35 + uTime * 0.15), sin(p.z * 0.3 + uTime * 0.11), cos(p.x * 0.3 + uTime * 0.13)) * 1.4;
    c = mix(vec3(1.0, 0.3, 0.65), vec3(0.2, 0.85, 1.0), hash(lump * 7.7));
    c = mix(c, vec3(0.55, 0.35, 1.0), smoothstep(0.6, 1.0, aRand.x) * 0.6);
    c = mix(c, vec3(1.0), pow(1.0 - aRand.x, 10.0));
  }

  // 2 — giant gold elliptical with globular clusters, set back behind the flagship
  void elliptical(out vec3 p, out vec3 c) {
    float h = hash(aRand.y * 77.7 + aRand.x * 3.3);
    if (h < 0.1) {
      float cl = floor(aRand.y * 8.0);
      vec3 center = rotY(sphereDir(hash(cl * 1.7), hash(cl * 4.1)) * (9.0 + hash(cl * 6.3) * 6.0), uTime * 0.04);
      p = center + sphereDir(aRand.z, aRand.w) * pow(aRand.x, 2.0) * 0.8;
      c = vec3(1.0, 0.9, 0.75);
    } else {
      p = sphereDir(aRand.z, aRand.w) * pow(aRand.x, 2.2) * 13.0;
      p.y *= 0.7;
      p = rotY(p, uTime * 0.04);
      c = mix(vec3(1.0, 0.88, 0.6), vec3(1.0, 0.5, 0.22), smoothstep(0.0, 10.0, length(p)));
    }
    p.z -= 14.0;
  }

  // 3 — a ring galaxy facing the camera, framing the 15
  void ring(out vec3 p, out vec3 c) {
    float h = hash(aRand.x * 41.3 + aRand.w * 17.9);
    if (h < 0.12) {
      p = sphereDir(aRand.z, aRand.w) * pow(aRand.x, 2.0) * 1.6 + vec3(0.0, 0.0, -6.0);
      c = vec3(1.0, 0.85, 0.55);
    } else {
      float r = 11.5 + (aRand.x - 0.5) * 3.0 * aRand.z;
      float ang = aRand.y * TAU + uTime * 0.06;
      p = vec3(cos(ang) * r, sin(ang) * r, (aRand.w - 0.5) * 1.4 - 6.0);
      c = mix(vec3(0.45, 0.7, 1.0), vec3(0.85, 0.95, 1.0), aRand.z);
      c = mix(c, vec3(1.0, 0.5, 0.9), step(0.97, h));
    }
  }

  // 4 — accretion disk with relativistic jets
  void disk(out vec3 p, out vec3 c) {
    float h = hash(aRand.z * 63.1 + aRand.y * 9.7);
    if (h < 0.06) {
      float side = aRand.w < 0.5 ? -1.0 : 1.0;
      float y = 2.0 + pow(aRand.x, 0.8) * 22.0;
      float w = (0.1 + y * 0.05) * aRand.z;
      float a = aRand.y * TAU + uTime * 2.0;
      p = vec3(cos(a) * w, side * y, sin(a) * w);
      c = vec3(0.45, 0.65, 1.0) * (1.2 - aRand.x * 0.8);
    } else {
      float r = 2.6 + pow(aRand.x, 1.7) * 12.0;
      float ang = aRand.y * TAU + uTime * 8.8 / pow(r, 1.5);
      p = vec3(cos(ang) * r, (aRand.w - 0.5) * 0.05 * r, sin(ang) * r);
      float heat = 1.0 - smoothstep(2.6, 11.0, r);
      c = mix(vec3(0.85, 0.22, 0.06), vec3(1.0, 0.78, 0.45), heat);
      c = mix(c, vec3(1.0, 0.97, 0.9), pow(heat, 5.0));
    }
  }

  // 5 — the stars spell PEN 15, inside a faint halo
  void words(out vec3 p, out vec3 c) {
    float h = hash(aRand.y * 23.9 + aRand.z * 5.1);
    if (h < 0.3) {
      float r = 17.0 + pow(aRand.x, 0.5) * 10.0;
      float ang = aRand.w * TAU + uTime * 0.03;
      p = vec3(cos(ang) * r, sin(ang) * r * 0.55, (aRand.z - 0.5) * 3.0 - 4.0);
      c = mix(vec3(0.35, 0.45, 1.0), vec3(0.8, 0.4, 1.0), aRand.y) * 0.7;
    } else {
      p = aText + vec3(sin(uTime * 1.7 + aRand.x * 50.0), cos(uTime * 1.3 + aRand.y * 50.0), sin(uTime * 1.1 + aRand.z * 50.0)) * 0.05;
      c = mix(vec3(0.35, 0.85, 1.0), vec3(1.0, 0.4, 0.95), smoothstep(-10.0, 10.0, aText.x));
    }
  }

  void main() {
    vec3 p;
    vec3 c;
    int s = int(uShape + 0.5);
    if (s == 0) spiral(p, c);
    else if (s == 1) nebula(p, c);
    else if (s == 2) elliptical(p, c);
    else if (s == 3) ring(p, c);
    else if (s == 4) disk(p, c);
    else words(p, c);

    // Arriving galaxies spin down into place.
    p = rotY(p, uSwirl / (1.0 + length(p) * 0.15));

    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;
    float depth = -mv.z;
    float size = mix(0.5, 1.6, pow(hash(aRand.x * 17.3 + aRand.w * 3.7), 3.0));
    gl_PointSize = min(size * uPixelRatio * 55.0 / max(depth, 0.1), 42.0);
    float twinkle = 0.75 + 0.25 * sin(uTime * (1.5 + aRand.y * 3.0) + aRand.x * 80.0);
    vAlpha = uFade * twinkle * smoothstep(0.5, 5.0, depth);
    vColor = c;
  }
`

const fragmentShader = /* glsl */ `
  varying vec3 vColor;
  varying float vAlpha;
  void main() {
    float a = smoothstep(0.5, 0.0, length(gl_PointCoord - 0.5));
    gl_FragColor = vec4(vColor * a * a * vAlpha, 1.0);
  }
`

// Rasterise "PEN 15" and give every star a spot inside the letters.
function writeTextTargets(array, font) {
  const ctx = document.createElement('canvas').getContext('2d')
  ctx.font = font
  const textWidth = Math.ceil(ctx.measureText('PEN 15').width)
  const w = textWidth + 40
  const h = 300
  ctx.canvas.width = w
  ctx.canvas.height = h
  ctx.font = font // resizing the canvas resets the context
  ctx.fillStyle = '#fff'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillText('PEN 15', w / 2, h / 2)
  const data = ctx.getImageData(0, 0, w, h).data
  const pts = []
  for (let y = 0; y < h; y += 2) for (let x = 0; x < w; x += 2) if (data[(y * w + x) * 4 + 3] > 128) pts.push(x, y)
  if (!pts.length) return false
  const scale = 22 / textWidth
  for (let i = 0; i < array.length / 3; i++) {
    const j = Math.floor(Math.random() * (pts.length / 2)) * 2
    array[i * 3] = (pts[j] + Math.random() * 2 - w / 2) * scale
    array[i * 3 + 1] = -(pts[j + 1] + Math.random() * 2 - h / 2) * scale
    array[i * 3 + 2] = (Math.random() - 0.5) * 0.8
  }
  return true
}

export function Galaxy() {
  const group = useRef()
  const { geometry, material } = useMemo(() => {
    const g = new THREE.BufferGeometry()
    const rand = new Float32Array(COUNT * 4)
    for (let i = 0; i < rand.length; i++) rand[i] = Math.random()
    // Positions are computed in the shader; this attribute only sets the draw count.
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(COUNT * 3), 3))
    g.setAttribute('aRand', new THREE.BufferAttribute(rand, 4))
    g.setAttribute('aText', new THREE.BufferAttribute(new Float32Array(COUNT * 3), 3))
    const m = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uShape: { value: 0 },
        uFade: { value: 1 },
        uSwirl: { value: 0 },
        uPixelRatio: { value: 1 },
      },
      vertexShader,
      fragmentShader,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    })
    return { geometry: g, material: m }
  }, [])

  useEffect(() => {
    let live = true
    const font = '700 200px Unbounded'
    const ready = document.fonts ? document.fonts.load(font).catch(() => {}) : Promise.resolve()
    ready.then(() => {
      if (live && writeTextTargets(geometry.attributes.aText.array, `${font}, sans-serif`)) {
        geometry.attributes.aText.needsUpdate = true
      }
    })
    return () => {
      live = false
    }
  }, [geometry])

  useFrame(({ camera, gl }) => {
    const u = material.uniforms
    u.uTime.value = now()
    u.uShape.value = W.shape
    u.uFade.value = W.fade
    u.uSwirl.value = W.incoming * 3
    u.uPixelRatio.value = gl.getPixelRatio()
    // The old galaxy rushes past the camera; the new one arrives from deep space.
    group.current.position.copy(camera.position).normalize().multiplyScalar(W.away * 180 - W.incoming * 260)
  })

  return (
    <group ref={group}>
      <points geometry={geometry} material={material} frustumCulled={false} />
      <BlackHole />
      <StarChart />
    </group>
  )
}
