export const clip = (t: number, lo = 0, hi = 1) => Math.max(lo, Math.min(hi, t))
export function ease(t: number) {
  t = clip(t)
  return t * t * (3 - 2 * t)
}
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t
export const round = (v: number) => Math.round(v * 1000) / 1000
export const decimal = (value: number) => String(round(value))
