import { useEffect, useState } from 'react'

const NAMES = ['VEGA', 'RIGEL', 'ALTAIR', 'DENEB', 'SIRIUS', 'POLARIS', 'ANTARES', 'BETELGEUSE', 'CAPELLA', 'ARCTURUS', 'SPICA', 'PROCYON', 'ALDEBARAN', 'MIRA', 'PRIME']
const MOODS = ['FOCUSED', 'SERENE', 'SMUG', 'CURIOUS', 'INKSPIRED', 'WEIGHTLESS', 'PENSIVE']
let nextId = 0

// Scanner read-outs that pop up where you click a stylus.
export function Scans() {
  const [scans, setScans] = useState([])

  useEffect(() => {
    const onScan = (e) => {
      const { x, y, i } = e.detail
      const id = nextId++
      const scan = {
        id,
        x,
        y,
        i,
        flip: x > innerWidth - 300,
        ink: (90 + Math.random() * 10).toFixed(1),
        mood: MOODS[(Math.random() * MOODS.length) | 0],
      }
      setScans((s) => [...s.slice(-3), scan])
      setTimeout(() => setScans((s) => s.filter((v) => v.id !== id)), 2600)
    }
    addEventListener('pen-scan', onScan)
    return () => removeEventListener('pen-scan', onScan)
  }, [])

  return (
    <div className="scans" aria-live="polite">
      {scans.map((s) => (
        <div key={s.id} className={`scan ${s.flip ? 'flip' : ''}`} style={{ left: s.x, top: s.y }}>
          <span className="scan-ring" />
          <div className="scan-card panel">
            <b className="mono">
              UNIT {String(s.i + 1).padStart(2, '0')} · {NAMES[s.i]}
            </b>
            <span className="mono">
              INK {s.ink}% · MOOD {s.mood}
            </span>
          </div>
        </div>
      ))}
    </div>
  )
}
