import * as THREE from 'three'
import { NEXT_PEAK } from './trekCamera'
import { META, trailTan, trailXZ, type Terrain } from './terrainCore'

function ridgeHeight(x: number, z: number, width: number, depth: number, top: number, seed: number) {
  const across = (x + z * .17) / width, along = z / depth
  const angle = Math.atan2(along, across), spread = Math.hypot(across, along)
  const bend = angle + .24 * Math.sin(spread * 4 + seed)
  const ribs = 1 + .18 * Math.cos(bend * 3 + seed) + .19 * Math.abs(Math.sin(bend * 4 - seed))
    - .1 * Math.abs(Math.cos(bend * 11 + seed))
  const radius = spread / ribs
  const slope = Math.max(0, 1 - radius) ** 1.24
  const gullies = 1 - Math.abs(Math.sin(bend * 7 + spread * 3))
  const fractures = Math.sin(x * .039 + Math.sin(z * .019) * 2) + .52 * Math.sin(z * .079 - x * .064)
  const relief = (fractures * 17 - gullies * 96) * Math.sin(Math.PI * Math.min(radius, 1))
  return Math.min(top, -90 + (top + 90) * slope + relief)
}

export function buildHigherRange() {
  const { x, y, z, dx, dz } = NEXT_PEAK
  const geometry = new THREE.PlaneGeometry(4100, 2800, 168, 112).rotateX(-Math.PI / 2)
  const positions = geometry.attributes.position
  for (let i = 0; i < positions.count; i++) {
    const across = positions.getX(i), depth = positions.getZ(i)
    const height = Math.max(
      ridgeHeight(across, depth, 1120, 1030, y, 2.3),
      ridgeHeight(across + 390, depth + 125, 725, 720, 755, 3.8),
      ridgeHeight(across + 1030, depth + 180, 810, 900, 630, .7),
      ridgeHeight(across - 880, depth + 295, 1040, 750, 712, 1.5),
    )
    positions.setXYZ(i, x - dz * across - dx * depth, height, z + dx * across - dz * depth)
  }

  geometry.computeVertexNormals()
  const normals = geometry.attributes.normal
  const colors = new Float32Array(positions.count * 3)
  const rock = new THREE.Color('#66747d'), snow = new THREE.Color('#e8f2f9'), color = new THREE.Color()
  for (let i = 0; i < positions.count; i++) {
    const y = positions.getY(i)
    const strata = Math.sin(positions.getX(i) * .021 + positions.getZ(i) * .027 + y * .054)
    const snowCover = THREE.MathUtils.smoothstep(y + strata * 56, 340, 675)
    const face = THREE.MathUtils.smoothstep(normals.getY(i), .35, .79)
    color.lerpColors(rock, snow, snowCover * (.27 + .73 * face)).multiplyScalar(.92 + .08 * strata).toArray(colors, i * 3)
  }
  geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3))
  return new THREE.Mesh(geometry, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .98 }))
}

export function buildPines(terrain: Terrain, low: boolean) {
  const count = low ? 230 : 470
  const pineProfile = [[0, .23], [.21, .24], [.12, .39], [.20, .37], [.10, .55], [.16, .51], [.07, .71], [.11, .67], [0, 1]]
  const foliage = new THREE.LatheGeometry(pineProfile.map(([radius, height]) => new THREE.Vector2(radius, height)), 9)
  const branchTips = foliage.attributes.position
  for (let i = 0; i < branchTips.count; i++) {
    const x = branchTips.getX(i), y = branchTips.getY(i), z = branchTips.getZ(i)
    const angle = Math.atan2(z, x), radius = Math.hypot(x, z)
    const variation = 1 + .22 * Math.sin(angle * 4 + y * 23) + .11 * Math.cos(angle * 3 - y * 12)
    branchTips.setXYZ(i, x * variation + y * y * .06, y + radius * .24 * Math.sin(angle * 3 + y * 5), z * variation)
  }
  foliage.computeVertexNormals()
  const canopy = new THREE.InstancedMesh(
    foliage, new THREE.MeshLambertMaterial(), count,
  )
  const trunk = new THREE.InstancedMesh(
    new THREE.CylinderGeometry(.026, .045, .31, 5).translate(0, .15, 0),
    new THREE.MeshLambertMaterial({ color: '#6b5541' }), count,
  )
  const tree = new THREE.Object3D(), color = new THREE.Color()
  let seed = 9547, placed = 0
  const random = () => {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0
    return seed / 4294967296
  }

  for (let i = 0; i < count * 8 && placed < count; i++) {
    const s = 24 + 670 * random() ** 1.6
    const [tx, tz] = trailXZ(s), [dx, dz] = trailTan(s)
    const offset = (15 + 225 * random() ** 1.6) * (random() < .5 ? -1 : 1)
    const x = tx - dz * offset, z = tz + dx * offset
    if (z > META.z0 - 8) continue
    const y = terrain.height(x, z)
    const slope = Math.hypot(terrain.height(x + 2, z) - terrain.height(x - 2, z), terrain.height(x, z + 2) - terrain.height(x, z - 2)) / 4
    if (y > 223 || slope > .77 || META.x.some((px, j) => (px - x) ** 2 + (META.z[j] - z) ** 2 < 110)) continue
    const height = 2.2 + 5 * random()
    tree.position.set(x, y - .1, z)
    tree.rotation.set((random() - .5) * .13, random() * Math.PI * 2, (random() - .5) * .13)
    const width = .65 + random() * .33
    tree.scale.set(height * width, height, height * width)
    tree.updateMatrix()
    canopy.setMatrixAt(placed, tree.matrix)
    canopy.setColorAt(placed, color.setHSL(.25 + .09 * random(), .26 + .16 * random(), .30 + .10 * random(), THREE.SRGBColorSpace))
    trunk.setMatrixAt(placed, tree.matrix)
    placed++
  }

  canopy.count = trunk.count = placed
  const forest = new THREE.Group()
  forest.add(canopy, trunk)
  return forest
}
