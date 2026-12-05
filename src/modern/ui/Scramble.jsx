import { useEffect, useRef } from 'react'

const GLYPHS = '!<>-_/[]{}=+*^?#01ΛΞΣΩ'

// Text that decodes itself out of noise whenever `run` turns on.
export function Scramble({ text, as: Tag = 'span', className, duration = 700, run = true }) {
  const ref = useRef()

  useEffect(() => {
    const el = ref.current
    if (!run) {
      el.textContent = text
      return
    }
    const start = performance.now()
    let raf
    const tick = () => {
      const p = Math.min(1, (performance.now() - start) / duration)
      const done = Math.floor(p * text.length)
      let out = text.slice(0, done)
      for (let i = done; i < text.length; i++) out += text[i] === ' ' ? ' ' : GLYPHS[(Math.random() * GLYPHS.length) | 0]
      el.textContent = out
      if (p < 1) raf = requestAnimationFrame(tick)
    }
    tick()
    return () => cancelAnimationFrame(raf)
  }, [run, text, duration])

  return <Tag ref={ref} className={className} aria-label={text} />
}
