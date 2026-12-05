import { useEffect, useRef } from 'react'
import { S } from '../../store.js'

const FINE_POINTER = typeof matchMedia !== 'undefined' && matchMedia('(pointer: fine)').matches

// A targeting reticle in place of the cursor. Mouse only.
export function Reticle() {
  return FINE_POINTER ? <Crosshair /> : null
}

function Crosshair() {
  const dot = useRef()
  const ring = useRef()
  const label = useRef()

  useEffect(() => {
    document.body.classList.add('reticle-on')
    let x = -100
    let y = -100
    let rx = x
    let ry = y
    let over = false
    let raf
    const move = (e) => {
      x = e.clientX
      y = e.clientY
      over = !!e.target.closest?.('a, button')
    }
    const tick = () => {
      rx += (x - rx) * 0.22
      ry += (y - ry) * 0.22
      const lock = S.hoverPen
      dot.current.style.transform = `translate(${x}px, ${y}px)`
      ring.current.style.transform = `translate(${rx}px, ${ry}px) rotate(${lock ? performance.now() / 6 : 45}deg) scale(${lock ? 1.6 : over ? 1.35 : 1})`
      ring.current.classList.toggle('lock', lock)
      label.current.style.transform = `translate(${rx + 28}px, ${ry + 16}px)`
      label.current.style.opacity = lock ? 1 : 0
      raf = requestAnimationFrame(tick)
    }
    addEventListener('pointermove', move, { passive: true })
    raf = requestAnimationFrame(tick)
    return () => {
      cancelAnimationFrame(raf)
      removeEventListener('pointermove', move)
      document.body.classList.remove('reticle-on')
    }
  }, [])

  return (
    <div className="reticle" aria-hidden="true">
      <div ref={ring} className="reticle-ring" />
      <div ref={dot} className="reticle-dot" />
      <div ref={label} className="reticle-label mono">
        TARGET LOCK · CLICK TO SCAN
      </div>
    </div>
  )
}
