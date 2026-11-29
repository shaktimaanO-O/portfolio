import * as THREE from 'three'
// A small, proportioned trekker: capsule limbs with knees and elbows, daypack with sleeping mat, beanie, goggles and two poles.
export const TREKKER_SCALE = 1.9
export type Trekker = { root: THREE.Group; lean: THREE.Group; body: THREE.Group; legs: THREE.Group[]; shins: THREE.Group[]; arms: THREE.Group[]; fore: THREE.Group[]; lamp: THREE.PointLight; phase: number }
const mat = (c: string, r = 0.85) => new THREE.MeshStandardMaterial({ color: c, roughness: r, metalness: 0 })
const cap = (r: number, l: number, m: THREE.Material, y: number) => { const o = new THREE.Mesh(new THREE.CapsuleGeometry(r, l, 4, 10), m); o.position.y = y; o.castShadow = true; return o }
export function buildTrekker(): Trekker {
  const jacket = mat('#c4472b'), pants = mat('#2a2f38'), pack = mat('#2f5f7c'), dark = mat('#1d1d20'), skin = mat('#d9a98a', 0.7), boot = mat('#2b211b'), metal = mat('#c6cbd3', 0.4), mat_ = mat('#e0902e')
  const root = new THREE.Group(), lean = new THREE.Group(), body = new THREE.Group(); root.add(lean); lean.add(body); body.position.y = 0.98
  const torso = cap(0.17, 0.4, jacket, 0.3); torso.scale.z = 0.7; body.add(torso)
  const hips = cap(0.15, 0.12, pants, 0.0); hips.scale.z = 0.7; body.add(hips)
  const bp = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.5, 0.22), pack); bp.position.set(0, 0.32, -0.22); bp.castShadow = true; body.add(bp)
  const roll = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.4, 10), mat_); roll.rotation.z = Math.PI / 2; roll.position.set(0, 0.62, -0.22); roll.castShadow = true; body.add(roll)
  const neck = cap(0.05, 0.04, skin, 0.58); body.add(neck)
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.115, 14, 12), skin); head.position.y = 0.72; head.castShadow = true; body.add(head)
  const hat = new THREE.Mesh(new THREE.SphereGeometry(0.125, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.55), dark); hat.position.y = 0.745; hat.castShadow = true; body.add(hat)
  const gog = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.05, 0.05), mat('#0e1014', 0.2)); gog.position.set(0, 0.72, 0.1); body.add(gog)
  const lamp = new THREE.PointLight('#fff1c9', 0, 14); lamp.position.set(0, 0.78, 0.15); body.add(lamp)
  const legs: THREE.Group[] = [], shins: THREE.Group[] = [], arms: THREE.Group[] = [], fore: THREE.Group[] = []
  for (const sx of [-1, 1]) {
    const th = new THREE.Group(); th.position.set(sx * 0.1, -0.02, 0); th.add(cap(0.075, 0.3, pants, -0.23)); body.add(th); legs.push(th)
    const sh = new THREE.Group(); sh.position.y = -0.47; sh.add(cap(0.063, 0.3, pants, -0.22)); th.add(sh); shins.push(sh)
    const ft = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.09, 0.27), boot); ft.position.set(0, -0.47, 0.06); ft.castShadow = true; sh.add(ft)
    const ar = new THREE.Group(); ar.position.set(sx * 0.235, 0.46, 0); ar.add(cap(0.055, 0.22, jacket, -0.17)); body.add(ar); arms.push(ar)
    const fr = new THREE.Group(); fr.position.y = -0.36; fr.add(cap(0.047, 0.2, jacket, -0.15)); ar.add(fr); fore.push(fr)
    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 8), dark); hand.position.y = -0.33; fr.add(hand)
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 1.3, 6), metal); pole.position.set(0, -0.62, 0.18); pole.rotation.x = 0.28; pole.castShadow = true; fr.add(pole)
  }
  root.scale.setScalar(TREKKER_SCALE)
  return { root, lean, body, legs, shins, arms, fore, lamp, phase: 0 }
}
/** speed in trail-units per second; legs and poles swing in proportion to it, idle breathing otherwise. */
export function animateTrekker(t: Trekker, dt: number, time: number, speed: number) {
  const amp = Math.min(1, speed / 3.5)
  t.phase += Math.min(8.5, speed / 1.0) * dt * Math.PI * 0.62
  for (let i = 0; i < 2; i++) {
    const ph = t.phase + i * Math.PI, sw = Math.sin(ph), fw = Math.cos(ph)
    t.legs[i].rotation.x = -(sw * 0.62 * amp)
    t.shins[i].rotation.x = Math.max(0, fw) * 0.95 * amp + 0.06
    t.arms[i].rotation.x = sw * 0.5 * amp - 0.12
    t.fore[i].rotation.x = -0.35 - Math.max(0, -fw) * 0.25 * amp
  }
  t.body.position.y = 0.98 - 0.035 * amp * (1 + Math.cos(2 * t.phase)) * 0.5 + Math.sin(time * 1.7) * 0.004 * (1 - amp)
  t.body.rotation.z = Math.sin(t.phase) * 0.035 * amp
}
