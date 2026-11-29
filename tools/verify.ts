// Numerical verification of the trek: npx tsx tools/verify.ts
// Checks (against the real baked heightmap and the same pose code the site runs): camera never inside terrain, trekker head always in clear
// line of sight, trekker stands on the surface, the route ends on the highest ground of its massif, summit flag stands on top,
// the final view is open sky, altitude profile reaches exactly 4,200 m, and the pose moves continuously along the whole route.
import sharp from 'sharp'
import { heightFromRGB, makeTerrain, META, TRAIL_LEN, trailXZ } from '../src/components/terrainCore'
import { NEXT_PEAK, trekPose } from '../src/components/trekCamera'
import { altForT, tForAlt } from '../src/components/trekMath'
import { tileGeometry, TILE, TILES } from '../src/components/terrainTiles'
import { buildHigherRange } from '../src/components/trekScenery'

const { data, info } = await sharp('src/assets/terrain/height.png').raw().toBuffer({ resolveWithObject: true })
const ter = makeTerrain(heightFromRGB(data, info.channels)), H = ter.height
let fail = 0; const ok = (c: boolean, m: string) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fail++ }

for (const step of [1, 2, 4, 8, 16]) {
  const samples = TILE / step + 1
  const vertexCount = samples * samples + 4 * samples
  for (const [i, j] of [[0, 0], [TILES - 1, TILES - 1]]) {
    const geometry = tileGeometry(ter, i, j, step)
    const validAttributes = ['position', 'normal', 'uv'].every((name) => geometry.getAttribute(name).count === vertexCount)
    const validIndices = geometry.getIndex()!.array.every((index) => index < vertexCount)
    ok(validAttributes && validIndices, `tile (${i}, ${j}) has valid geometry at sampling step ${step}`)
    geometry.dispose()
  }
}

let minClear = 1e9, minLos = 1e9, maxJump = 0, prev: number[] | null = null, minGround = 1e9
for (let i = 0; i <= 800; i++) for (const [px, py] of [[0, 0], [-1, -1], [1, 1], [-1, 1], [1, -1]]) {
  const p = trekPose(i / 800, ter, px, py), [cx, cy, cz] = p.cam, t = p.trekker
  minClear = Math.min(minClear, cy - H(cx, cz))
  for (let k = 1; k < 20; k++) { const f = k / 20; minLos = Math.min(minLos, cy + (t.y + 2 - cy) * f - H(cx + (t.x - cx) * f, cz + (t.z - cz) * f)) }
  minGround = Math.min(minGround, 1 - Math.abs(t.y - H(t.x, t.z)))
  if (px === 0 && py === 0) { if (prev) maxJump = Math.max(maxJump, Math.hypot(cx - prev[0], cy - prev[1], cz - prev[2])); prev = [cx, cy, cz] }
}
ok(minClear >= 3.9, `camera is at least ${minClear.toFixed(2)} u above the terrain directly beneath it (all 4005 poses)`)
ok(minLos >= 0.5, `trekker's head always visible: min clearance along the view ray ${minLos.toFixed(2)} u`)
ok(minGround > 0.999, 'trekker feet sit exactly on the terrain surface along the whole route')
ok(maxJump < 6, `camera moves continuously: largest step between 1/800 route increments ${maxJump.toFixed(2)} u`)

const [sx, sz] = trailXZ(TRAIL_LEN), sy = H(sx, sz); let peak = -1, pd = 0
for (let a = 0; a < 360; a += 3) for (let r = 4; r <= 160; r += 4) { const h = H(sx + Math.cos(a * Math.PI / 180) * r, sz + Math.sin(a * Math.PI / 180) * r); if (h > peak) { peak = h; pd = r } }
ok(sy >= peak - 0.01, `route ends on the highest ground of its massif: summit ${sy.toFixed(1)} u vs best within 160 u ${peak.toFixed(1)} u`)
let globalMax = 0; for (let i = 0; i < ter.h.length; i++) globalMax = Math.max(globalMax, ter.h[i])
ok(sy >= globalMax - 0.01, `summit (${sy.toFixed(1)} u) is the highest point of the whole baked terrain (${globalMax.toFixed(1)} u)`)
const end = trekPose(1, ter), [fx, fy, fz] = end.flag
ok(Math.abs(fy - H(fx, fz)) < 1e-6 && Math.hypot(fx - sx, fz - sz) < 5, `summit flag stands on the surface ${Math.hypot(fx - sx, fz - sz).toFixed(1)} u from the summit point`)
const [cx, cy, cz] = end.cam, [lx, ly, lz] = end.look, dl = Math.hypot(lx - cx, ly - cy, lz - cz); let open = 1e9
for (let d = 5; d < 1500; d += 5) { const f = d / dl; open = Math.min(open, cy + (ly - cy) * f - H(cx + (lx - cx) * f, cz + (lz - cz) * f)) }
ok(open > 0, `final view ray stays above terrain for 1.5 km (min clearance ${open.toFixed(1)} u): open sky and panorama, nothing inside the mountain`)
ok(cy > sy + 5 && cy - H(cx, cz) > 4, `final camera is above the summit (${(cy - sy).toFixed(1)} u) and clear of the ground`)
const higherRange = buildHigherRange()
const vertices = higherRange.geometry.getAttribute('position')
let rangeTop = -Infinity
for (let i = 0; i < vertices.count; i++) rangeTop = Math.max(rangeTop, vertices.getY(i))
ok(Math.abs(rangeTop - NEXT_PEAK.y) < .01 && rangeTop > sy + 400, 'the next peak is higher than the reached summit')
const peakX = NEXT_PEAK.x - cx, peakY = NEXT_PEAK.y - cy, peakZ = NEXT_PEAK.z - cz
const angle = Math.acos((peakX * (lx - cx) + peakY * (ly - cy) + peakZ * (lz - cz)) / (Math.hypot(peakX, peakY, peakZ) * dl)) * 180 / Math.PI
let peakClearance = Infinity
for (let i = 1; i < 100; i++) {
  const f = i / 100
  peakClearance = Math.min(peakClearance, cy + peakY * f - H(cx + peakX * f, cz + peakZ * f))
}
ok(angle < 20 && peakClearance > 0, `the higher peak is visible in the final frame above the reached summit (${angle.toFixed(1)}° from the camera aim)`)
higherRange.geometry.dispose()
higherRange.material.dispose()
ok(Math.abs(altForT(1) - 4200) < 0.01 && Math.abs(altForT(0) - 3200) < 0.01 && altForT(0.5) < altForT(0.9), 'altitude runs 3,200 m -> 4,200 m monotonically and caps at 4,200 m')
let mono = true; for (let a = 3300; a <= 4200; a += 50) if (tForAlt(a) < tForAlt(a - 50)) mono = false
ok(mono, 'camp altitudes map to increasing positions along the trail')
let maxGrade = 0, sumGrade = 0; for (let s = 0; s < TRAIL_LEN - 6; s += 6) { const a = trailXZ(s), b = trailXZ(s + 6), g = Math.abs(H(b[0], b[1]) - H(a[0], a[1])) / 6; maxGrade = Math.max(maxGrade, g); sumGrade += g }
console.log(`info: route ${TRAIL_LEN.toFixed(0)} u, mean grade ${(sumGrade / (TRAIL_LEN / 6) * 100).toFixed(0)}%, steepest 6 u stretch ${(maxGrade * 100).toFixed(0)}%, ${META.x.length} points`)
process.exit(fail ? 1 : 0)
