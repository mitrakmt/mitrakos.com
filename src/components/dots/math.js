/** The turn between seeds in a sunflower: spreads points evenly round a centre. */
export const GOLDEN_ANGLE = Math.PI * (3 - Math.sqrt(5))

/** Small seeded generator, so every visit scatters the dots the same way. */
export function seededRandom(seed) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}
