import { motion } from 'motion/react'
import { useSkew } from './skew.js'

const REVIEWS = [
  [5, 'I am a pen.', 'Pen #7'],
  [5, 'Finally, a website that understands me.', 'Pen #3'],
  [1, 'Not enough pens. Would prefer 16.', 'Pen #16 (does not exist)'],
  [5, 'My grandmother was a quill. She would be so proud.', 'Pen #11'],
  [5, 'Clicky.', 'Pen #1 (retractable)'],
  [5, "I've been spinning since 1999 and I cannot stop. Please send help.", 'Pen #15 (the golden one)'],
]

export function Testimonials() {
  const skew = useSkew()
  return (
    <section className="testimonials" data-formation="5">
      <motion.h2 className="section-title" style={{ skewY: skew }}>
        WHAT THE PENS ARE SAYING
      </motion.h2>
      <div className="reviews">
        {REVIEWS.map(([stars, quote, who], i) => {
          const side = i % 2 ? 1 : -1
          // The wrapper is the in-view trigger: the card itself starts off-screen.
          return (
            <motion.div key={who} className="review-slot" initial="hidden" whileInView="show" viewport={{ amount: 0.3 }}>
              <motion.figure
                className="review"
                variants={{
                  hidden: { opacity: 0, rotateY: side * 120, rotateZ: side * 30, x: side * 400, scale: 0.3 },
                  show: { opacity: 1, rotateY: 0, rotateZ: side * 2, x: 0, scale: 1 },
                }}
                whileHover={{ scale: 1.08, rotateZ: side * -4, transition: { type: 'spring', stiffness: 400, damping: 6 } }}
                transition={{ type: 'spring', stiffness: 90, damping: 12 }}
              >
                <div className="stars">{'★'.repeat(stars) + '☆'.repeat(5 - stars)}</div>
                <blockquote>“{quote}”</blockquote>
                <figcaption>— {who}</figcaption>
              </motion.figure>
            </motion.div>
          )
        })}
      </div>
    </section>
  )
}
