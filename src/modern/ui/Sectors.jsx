import { createContext, useContext, useEffect, useRef, useState } from 'react'
import { animate, motion, useMotionValueEvent, useScroll, useTransform } from 'motion/react'
import { SECTORS } from '../warp.js'
import { Scramble } from './Scramble.jsx'
import { jumpTo } from './Hud.jsx'

// Whether the current sector's content is on screen; drives the reveal animations.
const Shown = createContext(false)

function Sector({ index, height = '230vh', align = 'left', panel = false, children }) {
  const ref = useRef()
  const first = index === 0
  const last = index === SECTORS.length - 1
  const [shown, setShown] = useState(first)
  const { scrollYProgress: p } = useScroll({ target: ref, offset: ['start start', 'end end'] })
  // Content fades out before the jump starts and back in after we arrive.
  const opacity = useTransform(
    p,
    first ? [0, 0.42, 0.56] : last ? [0, 0.15] : [0, 0.12, 0.42, 0.56],
    first ? [1, 1, 0] : last ? [0, 1] : [0, 1, 1, 0],
  )
  const y = useTransform(p, [0, 1], last ? [80, 0] : [70, -120])
  const filter = useTransform(opacity, (v) => `blur(${(1 - v) * 14}px)`)
  const visibility = useTransform(opacity, (v) => (v < 0.02 ? 'hidden' : 'visible'))
  useMotionValueEvent(opacity, 'change', (v) => setShown(v > 0.6))
  const s = SECTORS[index]

  return (
    <section ref={ref} id={s.id} className={`sector sector-${align}`} data-formation={index} style={{ height }}>
      <div className="sector-sticky">
        <motion.div className={`sector-content ${panel ? 'panel' : ''}`} style={{ opacity, y, filter, visibility }}>
          <Shown.Provider value={shown}>
            <div className="kicker mono">
              <span>{String(index).padStart(2, '0')}</span> {s.place.toUpperCase()}
            </div>
            {children}
          </Shown.Provider>
        </motion.div>
      </div>
    </section>
  )
}

function Heading({ text }) {
  return <Scramble as="h2" className="heading" text={text} run={useContext(Shown)} duration={900} />
}

function CountUp({ to, suffix = '' }) {
  const ref = useRef()
  const shown = useContext(Shown)
  useEffect(() => {
    const el = ref.current
    if (!shown) {
      el.textContent = `0${suffix}`
      return
    }
    const run = animate(0, to, { duration: 1.6, ease: [0.16, 1, 0.3, 1], onUpdate: (v) => (el.textContent = `${Math.round(v)}${suffix}`) })
    return () => run.stop()
  }, [shown, to, suffix])
  return <b ref={ref} />
}

function Stats({ items }) {
  return (
    <dl className="stats">
      {items.map(([value, label, suffix]) => (
        <div key={label}>
          <dt className="mono">{label}</dt>
          <dd>
            <CountUp to={value} suffix={suffix} />
          </dd>
        </div>
      ))}
    </dl>
  )
}

const SPECS = [
  ['Model', 'PN-15 “Prime”'],
  ['Nib', '0.15 nm quantum point'],
  ['Ink', 'Dark matter, self-replenishing'],
  ['Body', 'Monocrystalline titanium'],
  ['Grip', 'Zero-G adaptive polymer'],
  ['Range', '15 light-years per refill'],
  ['Click', 'Silent (vacuum-rated)'],
]

function SpecSheet() {
  const shown = useContext(Shown)
  return (
    <motion.dl className="specs" initial="hidden" animate={shown ? 'show' : 'hidden'} transition={{ staggerChildren: 0.07 }}>
      {SPECS.map(([k, v]) => (
        <motion.div key={k} className="spec" variants={{ hidden: { opacity: 0, x: 30 }, show: { opacity: 1, x: 0 } }}>
          <dt className="mono">{k}</dt>
          <dd>{v}</dd>
        </motion.div>
      ))}
    </motion.dl>
  )
}

export function Sectors() {
  return (
    <main className="sectors">
      <Sector index={0} align="center">
        <h1 className="title">
          <span className="title-fill">PEN</span>
          <span className="title-outline">15</span>
        </h1>
        <p className="lede">Fifteen pens. Six galaxies. One hyperdrive.</p>
        <div className="actions">
          <button className="btn-primary" onClick={() => jumpTo(1)}>
            Engage hyperdrive
          </button>
          <a className="btn-ghost" href="/">
            Back to 1999
          </a>
        </div>
      </Sector>

      <Sector index={1} panel>
        <Heading text="The Fleet" />
        <p className="copy">
          Fifteen precision instruments flying in formation through a stellar nursery. Not one of them has ever run out of
          ink.
        </p>
        <Stats items={[[15, 'In formation'], [0, 'Ink spilled'], [100, 'Vacuum-rated', '%']]} />
      </Sector>

      <Sector index={2} align="right" panel>
        <Heading text="The Flagship" />
        <SpecSheet />
      </Sector>

      <Sector index={3} align="bottom">
        <Heading text="Written in the stars" />
        <p className="copy">Ancient astronomers saw hunters and bears. Look closer. It was always fifteen pens.</p>
      </Sector>

      <Sector index={4} panel>
        <Heading text="Event Horizon" />
        <p className="copy">Not even light escapes. The pens are fine. Mostly.</p>
        <Stats items={[[15, 'Time dilation', '×'], [1, 'Lost (briefly)'], [0, 'Regrets']]} />
      </Sector>

      <Sector index={5} height="170vh" align="split">
        <div className="home-top">
          <Heading text="Edge of the pen-iverse" />
          <p className="copy">Fifteen pens, all accounted for. The stars spelled it out for you.</p>
        </div>
        <div className="home-bottom">
          <div className="actions">
            <button className="btn-primary" onClick={() => scrollTo({ top: 0, behavior: 'smooth' })}>
              Jump back to origin
            </button>
            <a className="btn-ghost" href="/">
              Return to 1999
            </a>
          </div>
          <a className="partner" href="https://umlaut.fyi" target="_blank" rel="noopener">
            <span className="mono">Mission partner</span> UMLAUT.FYI
          </a>
          <p className="fine mono">© 1999–{new Date().getFullYear()} PEN 15 · All pens reserved</p>
        </div>
      </Sector>
    </main>
  )
}
