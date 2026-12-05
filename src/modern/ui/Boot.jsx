import { motion } from 'motion/react'

const LINES = ['PEN-15 NAVIGATION SYSTEM v15.0', 'CALIBRATING 15 STYLUSES', 'CHARGING HYPERDRIVE', 'MAPPING 120,000 STARS', 'ALL SYSTEMS NOMINAL']

// Boot sequence. Also the click that lets the browser start audio.
export function Boot({ onEngage }) {
  return (
    <motion.div
      className="boot"
      exit={{ opacity: 0, scale: 1.25, filter: 'blur(14px)' }}
      transition={{ duration: 0.8, ease: [0.7, 0, 0.84, 0] }}
    >
      <div className="boot-inner">
        <div className="boot-logo">
          PEN<span>15</span>
        </div>
        <ol className="boot-log mono">
          {LINES.map((line, i) => (
            <li key={line} style={{ animationDelay: `${0.15 + i * 0.22}s` }}>
              <span>{line}</span>
              <b>OK</b>
            </li>
          ))}
        </ol>
        <div className="boot-bar">
          <i />
        </div>
        <div className="boot-actions">
          <button className="btn-primary" autoFocus onClick={() => onEngage({ sound: true, calm: false })}>
            Engage with sound
          </button>
          <button className="btn-ghost" onClick={() => onEngage({ sound: false, calm: false })}>
            Silent running
          </button>
        </div>
        <button className="boot-calm mono" onClick={() => onEngage({ sound: false, calm: true })}>
          Engage with reduced motion
        </button>
        <p className="boot-note mono">Contains fast camera motion and light flashes.</p>
      </div>
    </motion.div>
  )
}
