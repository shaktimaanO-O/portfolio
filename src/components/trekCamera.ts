import { TRAIL_LEN, trailTan, trailXZ, type Terrain } from './terrainCore'
// All camera / trekker / summit-flag placement lives here (pure math) so tools/verify.ts can prove it never clips the terrain.
const BACK = 18, SIDE = 3.5, UP = 8, AHEAD = 48
const sm = (x: number, a: number, b: number) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t) }
const [summitX, summitZ] = trailXZ(TRAIL_LEN)
const [summitDX, summitDZ] = trailTan(TRAIL_LEN)
export const NEXT_PEAK = {
  x: summitX + summitDX * 1800,
  y: 960,
  z: summitZ + summitDZ * 1800,
  dx: summitDX,
  dz: summitDZ,
}
export type Pose = {
  cam: [number, number, number]; look: [number, number, number]
  trekker: { x: number; y: number; z: number; yaw: number; pitch: number }
  flag: [number, number, number]
}
export function trekPose(u: number, ter: Terrain, px = 0, py = 0): Pose {
  const H = ter.height, s = Math.min(1, Math.max(0, u)) * TRAIL_LEN
  const [tx, tz] = trailXZ(s), [dx, dz] = trailTan(s), ty = H(tx, tz)
  const slope = (H(...trailXZ(s + 3)) - H(...trailXZ(s - 3))) / 6
  // follow-camera: behind and slightly right of the trekker, always above the ground under it
  const cs = s - BACK, [cpx, cpz] = trailXZ(cs), [cdx, cdz] = trailTan(cs)
  let cx = cpx - cdz * SIDE + px * 2.5, cz = cpz + cdx * SIDE
  let cy = Math.max(H(cx, cz) + 6, ty + UP + py * 1.5)
  const [lpx, lpz] = trailXZ(s + AHEAD)
  let lx = lpx, lz = lpz, ly = Math.max(H(lx, lz) + 12, ty + 4) - 5 * (1 - sm(u, 0, .18))
  // Keep the flag in the foreground as the view opens onto the higher peak.
  const b = sm(u, 0.9, 1)
  const sx = summitX, sz = summitZ, vx = summitDX, vz = summitDZ, sy = H(sx, sz)
  if (b > 0) {
    const fx = sx - vx * 22 - vz * 3.6, fz = sz - vz * 22 + vx * 3.6, fy = Math.max(sy + 9, H(fx, fz) + 6)
    const horizonY = sy + (NEXT_PEAK.y - sy) * 0.22
    cx += (fx - cx) * b; cz += (fz - cz) * b; cy += (fy - cy) * b
    lx += (NEXT_PEAK.x - lx) * b; lz += (NEXT_PEAK.z - lz) * b; ly += (horizonY - ly) * b
  }
  // never clip: stay above the ground and keep the trekker's head in clear line of sight
  for (let k = 0; k < 6; k++) {
    cy = Math.max(cy, H(cx, cz) + 4)
    let deficit = 0
    for (let i = 1; i < 16; i++) { const f = i / 16, x = cx + (tx - cx) * f, z = cz + (tz - cz) * f, y = cy + (ty + 2 - cy) * f; deficit = Math.max(deficit, H(x, z) + 1.2 - y) }
    if (deficit <= 0) break
    cy += deficit + 0.5
  }
  return {
    cam: [cx, cy, cz], look: [lx, ly, lz],
    trekker: { x: tx, y: ty, z: tz, yaw: Math.atan2(dx, dz), pitch: Math.atan(slope) * 0.6 },
    flag: [sx - vz * 3.5, H(sx - vz * 3.5, sz + vx * 3.5), sz + vx * 3.5],
  }
}
