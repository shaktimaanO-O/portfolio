import { META } from './terrainCore'
// Altitude <-> trail position. The profile comes from the baked trail, so readout, camps and the 3D height always agree.
export const ALT0 = 3200, ALT1 = 4200
const PROF = META.prof, PN = PROF.length - 1
const clamp01 = (v: number) => Math.min(1, Math.max(0, v))
export const altForT = (t: number) => {
  const f = clamp01(t) * PN, i = Math.min(PN - 1, f | 0)
  return ALT0 + (ALT1 - ALT0) * (PROF[i] + (PROF[i + 1] - PROF[i]) * (f - i))
}
export const tForAlt = (a: number) => {
  const target = clamp01((a - ALT0) / (ALT1 - ALT0))
  if (target >= 1) return 1
  let i = 0; while (i < PN && PROF[i + 1] < target) i++
  const d = PROF[i + 1] - PROF[i]
  return (i + (d > 1e-6 ? (target - PROF[i]) / d : 0)) / PN
}
// Maps page scroll (0..1) to a trail position so the trekker stands at each camp's altitude when you reach that section.
export function progFromScroll(p: number, fr: number[], alts: readonly number[]) {
  let x0 = 0, t0 = 0
  for (let i = 0; i < fr.length; i++) {
    const x1 = fr[i], t1 = tForAlt(alts[i])
    if (p <= x1) return x1 <= x0 ? t1 : t0 + ((t1 - t0) * (p - x0)) / (x1 - x0)
    x0 = x1; t0 = t1
  }
  return t0
}
