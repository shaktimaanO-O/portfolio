import trail from '../assets/terrain/trail.json'
// Pure terrain + trail helpers (no three.js) so the same code runs in the browser and in tools/verify.ts.
export type Meta = { N: number; size: number; x0: number; z0: number; hmax: number; length: number; x: number[]; z: number[]; prof: number[]; summit: number[] }
export const META = trail as unknown as Meta
export type Terrain = { N: number; cell: number; h: Float32Array; height: (x: number, z: number) => number }

export function heightFromRGB(rgb: ArrayLike<number>, stride: number): Float32Array {
  const n = META.N * META.N, out = new Float32Array(n)
  for (let i = 0; i < n; i++) out[i] = ((rgb[i * stride] * 256 + rgb[i * stride + 1]) / 65535) * META.hmax
  return out
}
export function makeTerrain(h: Float32Array): Terrain {
  const { N, size, x0, z0 } = META, cell = size / (N - 1)
  const height = (x: number, z: number) => {
    const fi = Math.min(N - 1.001, Math.max(0, (x - x0) / cell)), fj = Math.min(N - 1.001, Math.max(0, (z0 - z) / cell))
    const i = fi | 0, j = fj | 0, a = fi - i, b = fj - j, k = j * N + i
    return h[k] * (1 - a) * (1 - b) + h[k + 1] * a * (1 - b) + h[k + N] * (1 - a) * b + h[k + N + 1] * a * b
  }
  return { N, cell, h, height }
}
const TX = Float64Array.from(META.x), TZ = Float64Array.from(META.z), NP = TX.length
export const TRAIL_LEN = META.length
/** Position on the trail at arc length s (units). Extrapolates along the end tangents outside [0, length]. */
export function trailXZ(s: number): [number, number] {
  const f = (s / TRAIL_LEN) * (NP - 1)
  if (f <= 0) { const dx = TX[1] - TX[0], dz = TZ[1] - TZ[0], l = Math.hypot(dx, dz); return [TX[0] + (dx / l) * s, TZ[0] + (dz / l) * s] }
  if (f >= NP - 1) { const dx = TX[NP - 1] - TX[NP - 2], dz = TZ[NP - 1] - TZ[NP - 2], l = Math.hypot(dx, dz), e = s - TRAIL_LEN; return [TX[NP - 1] + (dx / l) * e, TZ[NP - 1] + (dz / l) * e] }
  const i = f | 0, a = f - i
  return [TX[i] + (TX[i + 1] - TX[i]) * a, TZ[i] + (TZ[i + 1] - TZ[i]) * a]
}
export function trailTan(s: number): [number, number] {
  const a = trailXZ(s - 3), b = trailXZ(s + 3), dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz) || 1
  return [dx / l, dz / l]
}
