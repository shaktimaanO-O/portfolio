import * as THREE from 'three'
// Canvas-generated sky pieces (no external assets): night dome with stars + Milky Way, day clouds, distant-range ring.
const hash = (x: number, y: number) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s) }
const vn = (x: number, y: number) => { const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi, u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf); const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1); return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v }
const fbm = (x: number, y: number, o = 5) => { let a = 0.5, s = 0, f = 1; for (let i = 0; i < o; i++) { s += a * vn(x * f, y * f); a *= 0.5; f *= 2.03 } return s }
const cvs = (w: number, h: number) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c }
const tex = (c: HTMLCanvasElement, srgb = true) => { const t = new THREE.CanvasTexture(c); t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace; return t }

export function makeNightDome() {
  const W = 2048, H = 1024, c = cvs(W, H), g = c.getContext('2d')!
  const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#02040d'); gr.addColorStop(0.5, '#0a1534'); gr.addColorStop(1, '#16284f'); g.fillStyle = gr; g.fillRect(0, 0, W, H)
  const proj = (x: number, y: number, z: number) => [((Math.atan2(z, x) / (2 * Math.PI) + 0.5) * W) % W, (Math.acos(Math.max(-1, Math.min(1, y))) / Math.PI) * H]
  const tilt = 1.05, ct = Math.cos(tilt), st = Math.sin(tilt)
  const band = (lam: number, off: number) => { const x = Math.cos(lam) * Math.cos(off), y0 = Math.sin(off), z = Math.sin(lam) * Math.cos(off); return proj(x, y0 * ct - z * st, y0 * st + z * ct) }
  g.globalCompositeOperation = 'lighter'
  for (let i = 0; i < 260; i++) { const [px, py] = band(Math.random() * 6.283, (Math.random() - 0.5) * 0.35); const r = 20 + Math.random() * 60, rg = g.createRadialGradient(px, py, 0, px, py, r); rg.addColorStop(0, 'rgba(150,170,230,0.05)'); rg.addColorStop(1, 'rgba(150,170,230,0)'); g.fillStyle = rg; g.fillRect(px - r, py - r, 2 * r, 2 * r) }
  for (let i = 0; i < 45000; i++) { const lam = Math.random() * 6.283, off = (Math.random() + Math.random() + Math.random() - 1.5) * 0.2 * (0.6 + 0.8 * vn(lam * 2, 3)); const [px, py] = band(lam, off); g.fillStyle = `rgba(210,222,255,${0.06 + Math.random() * 0.2})`; g.fillRect(px, py, 1.2, 1.2) }
  g.globalCompositeOperation = 'source-over'
  for (let i = 0; i < 90; i++) { const [px, py] = band(Math.random() * 6.283, (Math.random() - 0.5) * 0.12), r = 8 + Math.random() * 26, rg = g.createRadialGradient(px, py, 0, px, py, r); rg.addColorStop(0, 'rgba(6,12,30,0.35)'); rg.addColorStop(1, 'rgba(6,12,30,0)'); g.fillStyle = rg; g.fillRect(px - r, py - r, 2 * r, 2 * r) }
  for (let i = 0; i < 3200; i++) { const u = Math.random() * W, v = Math.acos(1 - Math.random() * 1.1) / Math.PI * H * 0.98, b = Math.pow(Math.random(), 4); g.fillStyle = `rgba(${210 + Math.random() * 45},${220 + Math.random() * 35},255,${0.35 + b * 0.65})`; const s = 0.8 + b * 1.8; g.fillRect(u, v, s, s) }
  return tex(c)
}
export function makeClouds() {
  const W = 1024, H = 512, c = cvs(W, H), g = c.getContext('2d')!, img = g.createImageData(W, H)
  for (let y = 0; y < H; y++) {
    const e = y < H / 2 ? 1 - y / (H / 2) : 0
    for (let x = 0; x < W; x++) {
      const th = (x / W) * 6.2832, r = 2.2 + (1 - e) * 5, d = fbm(Math.cos(th) * r + 11, Math.sin(th) * r + e * 6)
      const a = Math.max(0, Math.min(1, (d - 0.5) / 0.2)) * Math.min(1, e * 4) * 0.9, sh = 255 - (1 - d) * 70, k = (y * W + x) * 4
      img.data[k] = sh; img.data[k + 1] = sh + 2; img.data[k + 2] = 255; img.data[k + 3] = a * 255
    }
  }
  g.putImageData(img, 0, 0); return tex(c)
}
// Seamless 360° ring of far snow giants + mist below them; its lower fill uses the fog colour so the terrain edge dissolves into haze.
export function makeRing(fog: string, night: boolean) {
  const W = 4096, H = 1024, Y0 = 1400, SPAN = 2900, c = cvs(W, H), g = c.getContext('2d')!
  const row = (y: number) => ((Y0 - y) / SPAN) * H
  const layers = night
    ? [{ base: 560, amp: 330, col: '#1d2a52', snow: '#6f86bd', seed: 3, mix: 0.35 }, { base: 420, amp: 300, col: '#18224a', snow: '#5d73ab', seed: 8, mix: 0.55 }]
    : [{ base: 560, amp: 330, col: '#8ea4be', snow: '#f1f6fb', seed: 3, mix: 0.4 }, { base: 420, amp: 300, col: '#7b91ad', snow: '#eef4fa', seed: 8, mix: 0.6 }]
  for (const L of layers) {
    const tops: number[] = []
    for (let x = 0; x < W; x++) { const th = (x / W) * 6.2832, a = Math.cos(th) * 2.4 + L.seed, b = Math.sin(th) * 2.4; let s = 0, amp = 1, f = 1; for (let o = 0; o < 6; o++) { s += amp * (1 - Math.abs(2 * vn(a * f, b * f) - 1)); amp *= 0.5; f *= 2.1 } tops.push(L.base + (s - 1) * L.amp * 0.9) }
    for (let x = 0; x < W; x++) {
      const yt = row(tops[x]), grd = g.createLinearGradient(0, yt, 0, row(-100)); grd.addColorStop(0, L.snow); grd.addColorStop(0.12, L.snow); grd.addColorStop(0.3, L.col); grd.addColorStop(1, fog)
      g.fillStyle = grd; g.fillRect(x, yt, 1, H - yt)
    }
  }
  g.fillStyle = fog; g.fillRect(0, row(-60), W, H - row(-60))
  const hz = g.createLinearGradient(0, row(150), 0, row(-60)); hz.addColorStop(0, 'rgba(0,0,0,0)'); const m = fog; hz.addColorStop(1, m); g.fillStyle = hz; g.fillRect(0, row(150), W, row(-60) - row(150))
  const t = tex(c); t.wrapS = THREE.RepeatWrapping; return t
}
export function makeGlow() {
  const c = cvs(256, 256), g = c.getContext('2d')!, r = g.createRadialGradient(128, 128, 0, 128, 128, 128)
  r.addColorStop(0, 'rgba(210,225,255,0.9)'); r.addColorStop(0.15, 'rgba(170,195,255,0.35)'); r.addColorStop(1, 'rgba(120,150,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 256, 256); return tex(c)
}
