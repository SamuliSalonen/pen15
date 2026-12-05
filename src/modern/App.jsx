import { Suspense, lazy, useEffect, useState } from 'react'
import { AnimatePresence } from 'motion/react'
import { S, startTracking } from '../store.js'
import { SceneBoundary, hasWebGL } from '../ui/Fallback.jsx'
import { ambience } from './ambience.js'
import { Boot } from './ui/Boot.jsx'
import { Hud } from './ui/Hud.jsx'
import { Sectors } from './ui/Sectors.jsx'
import { Reticle } from './ui/Reticle.jsx'
import { Scans } from './ui/Scans.jsx'
import { SpaceFallback } from './ui/SpaceFallback.jsx'

const Space = lazy(() => import('./scene/Space.jsx'))
const WEBGL = hasWebGL()
const REDUCED = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches

export default function App() {
  const [booted, setBooted] = useState(false)

  // Jumps take the last 45% of each sector, so every jump gets about a screen of scroll.
  useEffect(() => startTracking({ morph: [0.55, 1] }), [])
  useEffect(() => {
    S.calm = REDUCED
  }, [])
  useEffect(() => {
    document.body.classList.toggle('locked', !booted)
  }, [booted])

  return (
    <>
      {WEBGL ? (
        <SceneBoundary fallback={<SpaceFallback />}>
          <Suspense fallback={null}>
            <Space />
          </Suspense>
        </SceneBoundary>
      ) : (
        <SpaceFallback />
      )}
      <Sectors />
      <Hud />
      <Scans />
      <Reticle />
      <AnimatePresence>
        {!booted && (
          <Boot
            onEngage={({ sound, calm }) => {
              if (calm) S.calm = true
              ambience.setMuted(!sound)
              setBooted(true)
            }}
          />
        )}
      </AnimatePresence>
    </>
  )
}
