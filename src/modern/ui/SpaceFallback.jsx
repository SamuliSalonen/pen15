import { useMemo } from 'react'

// No WebGL: a CSS galaxy and a box-shadow starfield.
export function SpaceFallback() {
  const stars = useMemo(
    () =>
      Array.from({ length: 260 }, () => {
        const a = (0.3 + Math.random() * 0.7).toFixed(2)
        return `${(Math.random() * 100).toFixed(2)}vw ${(Math.random() * 100).toFixed(2)}vh 0 ${Math.random() < 0.1 ? 1 : 0}px rgba(220, 230, 255, ${a})`
      }).join(','),
    [],
  )
  return (
    <div className="space-fallback" aria-hidden="true">
      <div className="fallback-stars" style={{ boxShadow: stars }} />
      <div className="fallback-galaxy" />
    </div>
  )
}
