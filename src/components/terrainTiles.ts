import * as THREE from 'three'
import { META, type Terrain } from './terrainCore'
export const TILE = 64, TILES = Math.ceil((META.N - 1) / TILE)
// One tile at a given sampling step, with skirts so neighbouring LOD levels never show cracks.
export function tileGeometry(ter: Terrain, ti: number, tj: number, step: number) {
  const { N, h, cell } = ter, { x0, z0, size } = META, m = TILE / step + 1
  const nv = m * m, ev = 4 * m, pos = new Float32Array((nv + ev) * 3), nor = new Float32Array((nv + ev) * 3), uv = new Float32Array((nv + ev) * 2)
  const put = (k: number, ci: number, cj: number, drop: number) => {
    const x = x0 + ci * cell, z = z0 - cj * cell, il = Math.max(ci - 1, 0), ir = Math.min(ci + 1, N - 1), ju = Math.max(cj - 1, 0), jd = Math.min(cj + 1, N - 1)
    const nx = -(h[cj * N + ir] - h[cj * N + il]) / ((ir - il) * cell), nz = (h[jd * N + ci] - h[ju * N + ci]) / ((jd - ju) * cell), l = Math.hypot(nx, 1, nz)
    pos.set([x, h[cj * N + ci] - drop, z], k * 3); nor.set([nx / l, 1 / l, nz / l], k * 3); uv.set([(x - x0) / size, 1 - cj / (N - 1)], k * 2)
  }
  const at = (a: number, b: number) => [Math.min(ti * TILE + b * step, N - 1), Math.min(tj * TILE + a * step, N - 1)]
  for (let a = 0; a < m; a++) for (let b = 0; b < m; b++) { const [ci, cj] = at(a, b); put(a * m + b, ci, cj, 0) }
  const idx: number[] = []
  for (let a = 0; a < m - 1; a++) for (let b = 0; b < m - 1; b++) { const v00 = a * m + b, v10 = v00 + 1, v01 = v00 + m, v11 = v01 + 1; idx.push(v00, v10, v01, v10, v11, v01) }
  let k = nv; const edge: number[][] = [[], [], [], []]
  for (let b = 0; b < m - 1; b++) { edge[0].push(b); edge[1].push((m - 1) * m + b); edge[2].push(b * m); edge[3].push(b * m + (m - 1)) }
  for (const e of edge) {
    const last = e[e.length - 1]; const along = e === edge[0] || e === edge[1] ? 1 : m
    const verts = [...e, last + along]
    const sk = verts.map((v) => { const ci = Math.round((pos[v * 3] - x0) / cell), cj = Math.round((z0 - pos[v * 3 + 2]) / cell); put(k, ci, cj, 14); return k++ })
    for (let i = 0; i < verts.length - 1; i++) { idx.push(verts[i], sk[i], verts[i + 1], verts[i + 1], sk[i], sk[i + 1], verts[i], verts[i + 1], sk[i], verts[i + 1], sk[i + 1], sk[i]) }
  }
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2))
  g.setIndex(new THREE.BufferAttribute(k > 65535 ? new Uint32Array(idx) : new Uint16Array(idx), 1)); return g
}
