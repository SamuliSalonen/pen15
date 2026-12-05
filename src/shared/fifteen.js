// The digits "15" as polylines (shifted to sit centred), shared by both pages.
export const FIFTEEN_STROKES = [
  [[-5, 2.6], [-3.6, 4], [-3.6, -4]],
  [[4.5, 4], [0.6, 4], [0.6, 0.6], [2.6, 0.9], [4, 0], [4.4, -1.8], [3.8, -3.3], [2.4, -4], [0.4, -3.6]],
].map((stroke) => stroke.map(([x, y]) => [x + 0.25, y]))

// Flattened segments with cumulative arc length.
export const SEGS = []
let length = 0
FIFTEEN_STROKES.forEach((s, stroke) => {
  for (let k = 0; k < s.length - 1; k++) {
    const [ax, ay] = s[k]
    const [bx, by] = s[k + 1]
    const len = Math.hypot(bx - ax, by - ay)
    SEGS.push({ stroke, ax, ay, dx: (bx - ax) / len, dy: (by - ay) / len, len, start: length })
    length += len
  }
})
export const FIFTEEN_LENGTH = length

// The segment containing arc length s.
export function segmentAt(s) {
  let seg = SEGS[SEGS.length - 1]
  for (const g of SEGS) if (s >= g.start && s < g.start + g.len) seg = g
  return seg
}
