import { useEffect, useRef, useState, useSyncExternalStore } from 'react'
import { S, smoothstep } from '../../store.js'
import { SECTORS, jumpState } from '../warp.js'
import { ambience } from '../ambience.js'
import { Scramble } from './Scramble.jsx'

const pad = (n) => String(n).padStart(2, '0')

export function jumpTo(i) {
  document.getElementById(SECTORS[i].id)?.scrollIntoView({ behavior: 'smooth' })
}

function useMuted() {
  return useSyncExternalStore(ambience.subscribe, () => ambience.muted)
}

// Fixed cockpit chrome: top bar, sector rail, telemetry, jump overlay and flash.
export function Hud() {
  const [sector, setSector] = useState(0)
  const [dest, setDest] = useState(1)
  const muted = useMuted()
  const vel = useRef()
  const drive = useRef()
  const coord = useRef()
  const jump = useRef()
  const flash = useRef()
  const cue = useRef()

  useEffect(() => {
    let raf
    const tick = () => {
      const st = jumpState(S.formation)
      setSector(Math.round(S.formation))
      if (st.J > 0.02) setDest(S.vel < 0 ? st.k : Math.min(st.k + 1, SECTORS.length - 1))
      vel.current.textContent = st.J > 0.05 ? `WARP ${(1 + st.J * 8.9).toFixed(1)}` : `${(S.speed / 9000).toFixed(3)} c`
      drive.current.style.transform = `scaleX(${Math.min(1, st.J + S.speed / 9000)})`
      coord.current.textContent = `${(S.progress * 15).toFixed(3)} · ${(Math.sin(S.progress * 9) * 15).toFixed(3)}`
      jump.current.style.opacity = smoothstep(0.2, 0.55, st.J)
      flash.current.style.opacity = S.calm ? 0 : st.flash * 0.55
      cue.current.style.opacity = 1 - smoothstep(20, 200, S.y)
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [])

  const here = SECTORS[sector]
  return (
    <>
      <header className="hud-top">
        <a className="hud-logo" href="#origin" onClick={(e) => (e.preventDefault(), jumpTo(0))}>
          PEN<b>15</b>
          <span className="mono">MODERN</span>
        </a>
        <div className="hud-sector mono">
          <span>SECTOR {pad(sector)}</span>
          <Scramble key={sector} text={`${here.name} · ${here.place}`.toUpperCase()} />
        </div>
        <div className="hud-actions">
          <a className="hud-link mono" href="/">
            1999 ↗
          </a>
          <button
            className={`hud-sound ${muted ? '' : 'on'}`}
            onClick={() => ambience.setMuted(!muted)}
            aria-label={muted ? 'Turn sound on' : 'Turn sound off'}
            title={muted ? 'Sound on' : 'Sound off'}
          >
            <i />
            <i />
            <i />
            <i />
          </button>
        </div>
      </header>

      <nav className="rail" aria-label="Sectors">
        {SECTORS.map((s, i) => (
          <button key={s.id} className={i === sector ? 'active' : ''} onClick={() => jumpTo(i)} aria-label={`Jump to ${s.name}`}>
            <span className="mono">
              {pad(i)} {s.name}
            </span>
          </button>
        ))}
      </nav>

      <div className="readout mono" aria-hidden="true">
        <div>
          <span>VELOCITY</span>
          <b ref={vel}>0.000 c</b>
        </div>
        <div className="drive">
          <span>DRIVE</span>
          <i>
            <em ref={drive} />
          </i>
        </div>
        <div className="coord">
          <span>COORD</span>
          <b ref={coord} />
        </div>
        <div>
          <span>DIST</span>
          <b>{here.dist}</b>
        </div>
      </div>

      <div ref={jump} className="jump" aria-hidden="true">
        <div className="jump-ring" />
        <div className="jump-text">
          <div className="jump-label mono">HYPERJUMP</div>
          <Scramble key={dest} className="jump-dest mono" text={`→ ${SECTORS[dest].place.toUpperCase()}`} />
        </div>
      </div>
      <div ref={flash} className="flash" aria-hidden="true" />
      <div ref={cue} className="scroll-cue mono" aria-hidden="true">
        SCROLL TO ENGAGE
        <i />
      </div>
    </>
  )
}
