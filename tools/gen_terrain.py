#!/usr/bin/env python3
"""Bakes the Himalayan terrain used by the site (heightmap, albedo, object-space normal map, AO/roughness, trail).
Pipeline: ridge-network macro layout -> spectral ridged detail -> particle hydraulic erosion + thermal erosion ->
A* ridge trail with carved tread -> baked snow/ice/rock/grass albedo, high-frequency normals, AO.
Usage: pip install numpy scipy pillow numba ; python tools/gen_terrain.py   (about 1-2 minutes)"""
import heapq, json, os, sys
import numpy as np
from numba import njit
from scipy import ndimage as ndi
from scipy.interpolate import PchipInterpolator, splprep, splev
from PIL import Image

OUT = os.path.join(os.path.dirname(__file__), '..', 'src', 'assets', 'terrain')
os.makedirs(OUT, exist_ok=True)
N, S, X0, Z0 = 1024, 2000.0, -1000.0, 400.0   # grid, world size (units), world x of col 0, world z of row 0
CELL = S / (N - 1)
HMAX = 700.0
xs = X0 + np.arange(N) * CELL
zs = Z0 - np.arange(N) * CELL
X, Z = np.meshgrid(xs, zs)
ss = lambda x, a, b: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))

def spectral(n, slope, seed, kmin=0.0):
    r = np.random.default_rng(seed); f = np.fft.fftfreq(n); k = np.sqrt(f[:, None] ** 2 + f[None, :] ** 2); k[0, 0] = 1
    F = np.fft.fft2(r.normal(size=(n, n))) * k ** (-slope) * (k >= kmin); F[0, 0] = 0
    a = np.fft.ifft2(F).real; return (a - a.mean()) / a.std()

def dense(pts, n=140):
    p = np.array(pts, float).T; tck, _ = splprep(p, s=len(pts) * 60.0, k=min(3, len(pts) - 1)); u = np.linspace(0, 1, n); x, z = splev(u, tck)
    return np.stack([x, z], 1)

def ridge(pts, hts, wts, p=1.5, floor=25.0):
    poly = dense(pts); seg = np.diff(poly, axis=0); L = np.hypot(seg[:, 0], seg[:, 1]); cum = np.concatenate([[0], np.cumsum(L)]); tot = cum[-1]
    ctrl = np.array(pts, float); cl = np.concatenate([[0], np.cumsum(np.hypot(*np.diff(ctrl, axis=0).T))]); cl /= cl[-1]
    # control params by nearest dense point
    cs = [cum[np.argmin(np.hypot(poly[:, 0] - c[0], poly[:, 1] - c[1]))] / tot for c in ctrl]
    cs = np.maximum.accumulate(np.array(cs) + np.arange(len(cs)) * 1e-4)
    hf, wf = PchipInterpolator(cs, hts), PchipInterpolator(cs, wts)
    best = np.full(X.shape, 1e9); bs = np.zeros(X.shape)
    for i in range(len(poly) - 1):
        a, ab = poly[i], seg[i]; t = np.clip(((X - a[0]) * ab[0] + (Z - a[1]) * ab[1]) / (ab @ ab), 0, 1)
        d = np.hypot(X - (a[0] + t * ab[0]), Z - (a[1] + t * ab[1])); m = d < best
        best = np.where(m, d, best); bs = np.where(m, (cum[i] + t * L[i]) / tot, bs)
    bs = np.clip(bs, cs[0], cs[-1]); H = hf(bs); W = wf(bs)
    return floor + (H - floor) * np.exp(-(best / W) ** p)

@njit(cache=True)
def erode(h, flow, iters, seed):
    np.random.seed(seed); n = h.shape[0]; R = 3
    offs = []; ws = []; tot = 0.0
    for dy in range(-R, R + 1):
        for dx in range(-R, R + 1):
            d = np.sqrt(dx * dx + dy * dy)
            if d < R:
                offs.append((dy, dx)); ws.append(R - d); tot += R - d
    for it in range(iters):
        px = np.random.uniform(R + 2, n - R - 3); py = np.random.uniform(R + 2, n - R - 3)
        dx = 0.0; dy = 0.0; speed = 1.0; water = 1.0; sed = 0.0
        for life in range(80):
            ix = int(px); iy = int(py); fx = px - ix; fy = py - iy
            h00 = h[iy, ix]; h10 = h[iy, ix + 1]; h01 = h[iy + 1, ix]; h11 = h[iy + 1, ix + 1]
            gx = (h10 - h00) * (1 - fy) + (h11 - h01) * fy; gy = (h01 - h00) * (1 - fx) + (h11 - h10) * fx
            hc = h00 * (1 - fx) * (1 - fy) + h10 * fx * (1 - fy) + h01 * (1 - fx) * fy + h11 * fx * fy
            dx = dx * 0.05 - gx * 0.95; dy = dy * 0.05 - gy * 0.95; ln = np.sqrt(dx * dx + dy * dy)
            if ln < 1e-9:
                a = np.random.uniform(0, 6.283); dx = np.cos(a); dy = np.sin(a)
            else:
                dx /= ln; dy /= ln
            npx = px + dx; npy = py + dy
            if npx < R + 2 or npx >= n - R - 3 or npy < R + 2 or npy >= n - R - 3: break
            jx = int(npx); jy = int(npy); gx2 = npx - jx; gy2 = npy - jy
            hn = h[jy, jx] * (1 - gx2) * (1 - gy2) + h[jy, jx + 1] * gx2 * (1 - gy2) + h[jy + 1, jx] * (1 - gx2) * gy2 + h[jy + 1, jx + 1] * gx2 * gy2
            delta = hn - hc; cap = max(-delta, 0.01) * speed * water * 7.0
            if sed > cap or delta > 0:
                dep = min(delta, sed) if delta > 0 else (sed - cap) * 0.3
                sed -= dep
                h[iy, ix] += dep * (1 - fx) * (1 - fy); h[iy, ix + 1] += dep * fx * (1 - fy); h[iy + 1, ix] += dep * (1 - fx) * fy; h[iy + 1, ix + 1] += dep * fx * fy
            else:
                amt = min((cap - sed) * 0.35, -delta)
                for k in range(len(offs)):
                    yy = iy + offs[k][0]; xx = ix + offs[k][1]; h[yy, xx] -= amt * ws[k] / tot
                sed += amt
            speed = np.sqrt(max(0.0, speed * speed - delta * 4.0)); water *= 0.99
            flow[iy, ix] += water; px = npx; py = npy

def thermal(H, iters, talus, k=0.5):
    for _ in range(iters):
        for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            nb = np.roll(H, (-dy, -dx), (0, 1)); m = np.where(H - nb > talus, (H - nb - talus) * k / 4, 0)
            H -= m; H += np.roll(m, (dy, dx), (0, 1))
    return H

def bil(A, x, z):
    fi = (np.asarray(x) - X0) / CELL; fj = (Z0 - np.asarray(z)) / CELL
    return ndi.map_coordinates(A, [fj, fi], order=1, mode='nearest')

print('1/6 macro layout'); sys.stdout.flush()
H = 30 + 14 * spectral(N, 1.6, 3)
ridges = [
 ([(0,280),(-50,80),(40,-140),(-30,-360),(90,-560),(30,-760),(-70,-930),(20,-1080),(130,-1250),(70,-1450)], [110,135,185,240,300,370,455,395,360,400], [215,205,190,170,150,130,92,120,150,170], 1.5),
 ([(-30,-360),(-420,-520),(-640,-760),(-760,-920)], [240,300,360,390], [150,145,140,140], 1.6),
 ([(90,-560),(380,-650),(560,-840),(700,-1100)], [300,330,370,395], [150,145,140,140], 1.6),
 ([(-50,80),(-380,-60),(-650,-300)], [135,200,300], [170,160,150], 1.6),
 ([(40,-140),(360,-260),(620,-480)], [185,235,320], [170,160,150], 1.6),
 ([(-70,-930),(-300,-1120),(-560,-1350)], [455,400,405], [120,140,150], 1.5),
 ([(130,-1250),(300,-1450),(420,-1580)], [360,385,405], [150,150,150], 1.6),
 ([(-760,-920),(-880,-1250),(-700,-1500)], [390,330,380], [150,150,150], 1.6),
]
for pts, hts, wts, p in ridges: H = np.maximum(H, ridge(pts, hts, wts, p))
H = ndi.gaussian_filter(H, 2.5)
edge = np.minimum.reduce([X - X0, X0 + S - X, Z - (Z0 - S), Z0 - Z]); H += 90 * (1 - ss(edge, 0, 220))   # foothills ring hides the boundary

print('2/6 ridged detail + domain warp'); sys.stdout.flush()
wx = spectral(N, 1.8, 5, 0.004) * 55 / CELL; wz = spectral(N, 1.8, 6, 0.004) * 55 / CELL
JJ, II = np.meshgrid(np.arange(N, dtype=float), np.arange(N, dtype=float), indexing='ij')
H = ndi.map_coordinates(H, [JJ + wz, II + wx], order=1, mode='nearest')
rid = (1 - np.abs(np.tanh(spectral(N, 1.1, 11, 0.012) * 0.95))) ** 2; rid -= rid.mean()
rid2 = (1 - np.abs(np.tanh(spectral(N, 1.0, 12, 0.02) * 0.95))) ** 2; rid2 -= rid2.mean()
hi = ss(H, 90, 430)
H += (5 + 34 * hi) * rid + (2 + 11 * hi) * rid2 + 5 * spectral(N, 1.5, 13, 0.01) * ss(H, 50, 300)

print('3/6 erosion (hydraulic + thermal)'); sys.stdout.flush()
Hn = (H / HMAX).astype(np.float64); flow = np.zeros((N, N))
erode(Hn, flow, 420000, 1)
H = thermal(Hn * HMAX, 18, CELL * 1.7)
H = ndi.gaussian_filter(H, 0.6)
H = np.maximum(H, 4)
flow = ndi.gaussian_filter(flow, 1.2)
_r = np.hypot(X - (-70), Z - (-930))   # keep the route's summit the highest point of the local massif
H = np.where(_r > 160, np.where(H > 360, 360 + 30 * np.tanh((H - 360) / 30), H), H)

print('4/6 trail (A* along the ridge)'); sys.stdout.flush()
# round the summit pyramid into a broad snowy crown so the final approach is a climbable ridge, not a spire
_w = 1 - ss(_r, 40, 190); H = H * (1 - _w) + ndi.gaussian_filter(H, 14) * _w + 78 * np.exp(-(_r / 100) ** 2)
H = np.minimum(H, np.where(_r < 190, 478, 1e9))
F = 4; Hs = H[::F, ::F]; n4 = Hs.shape[0]; c4 = CELL * F
ridgeness = Hs - ndi.gaussian_filter(Hs, 6)
sx, sz = 0.0, 280.0
si, sj = int(round((sx - X0) / c4)), int(round((Z0 - sz) / c4))
reg = (np.hypot(X - (-70), Z - (-930)) < 190); sj_f, si_f = np.unravel_index(np.argmax(np.where(reg, H, -1)), H.shape)
summit = (float(xs[si_f]), float(zs[sj_f])); # sj_f is the row, si_f the column of the full-res argmax
goal = (int(si_f // F), int(sj_f // F)); start = (si, sj)
def cost(a, b):
    d = np.hypot(b[0] - a[0], b[1] - a[1]) * c4; dh = Hs[b[1], b[0]] - Hs[a[1], a[0]]; sl = abs(dh) / d
    return d * (1 + 9 * sl * sl + 3.0 * max(0, -dh) / d) * (1 - 0.45 * np.clip(ridgeness[b[1], b[0]] / 14, 0, 1))
pq = [(0.0, start)]; g = {start: 0.0}; came = {}
while pq:
    _, cur = heapq.heappop(pq)
    if cur == goal: break
    for di in (-1, 0, 1):
        for dj in (-1, 0, 1):
            if di == dj == 0: continue
            nb = (cur[0] + di, cur[1] + dj)
            if not (2 <= nb[0] < n4 - 2 and 2 <= nb[1] < n4 - 2): continue
            ng = g[cur] + cost(cur, nb)
            if ng < g.get(nb, 1e18):
                g[nb] = ng; came[nb] = cur; heapq.heappush(pq, (ng + 0.6 * np.hypot(goal[0] - nb[0], goal[1] - nb[1]) * c4, nb))
path = [goal]
while path[-1] != start: path.append(came[path[-1]])
path = path[::-1]
px = np.array([X0 + p[0] * c4 for p in path]); pz = np.array([Z0 - p[1] * c4 for p in path])
px = ndi.gaussian_filter1d(px, 3, mode='nearest'); pz = ndi.gaussian_filter1d(pz, 3, mode='nearest')
px[-1], pz[-1] = summit
d = np.concatenate([[0], np.cumsum(np.hypot(np.diff(px), np.diff(pz)))]); tl = np.linspace(0, d[-1], int(d[-1] / 3))
px, pz = np.interp(tl, d, px), np.interp(tl, d, pz)
hp = ndi.gaussian_filter1d(bil(H, px, pz), 12, mode='nearest'); hp[-10:] = np.linspace(hp[-10], bil(H, px[-1:], pz[-1:])[0], 10)
print('   path length %.0f u, %d pts, start y %.0f, summit y %.0f' % (tl[-1], len(px), hp[0], hp[-1]))

# carve a graded tread so the route sits on the mountain, not on a spike
best = np.full((N, N), 1e9); tgt = np.zeros((N, N)); R = 18.0; rc = int(R / CELL) + 2
for x, z, hh in zip(px, pz, hp):
    ci, cj = int(round((x - X0) / CELL)), int(round((Z0 - z) / CELL))
    j0, j1, i0, i1 = max(cj - rc, 0), min(cj + rc + 1, N), max(ci - rc, 0), min(ci + rc + 1, N)
    dd = np.hypot(X[j0:j1, i0:i1] - x, Z[j0:j1, i0:i1] - z); m = dd < best[j0:j1, i0:i1]
    best[j0:j1, i0:i1] = np.where(m, dd, best[j0:j1, i0:i1]); tgt[j0:j1, i0:i1] = np.where(m, hh, tgt[j0:j1, i0:i1])
w = 1 - ss(best, 3.0, R); H = H * (1 - w) + (tgt + 0.35 * spectral(N, 1.2, 31, 0.03)) * w
H += 9.0 * np.exp(-(np.hypot(X - px[-1], Z - pz[-1]) / 9) ** 2)   # makes the route's end the true highest point
hp[-6:] = bil(H, px[-6:], pz[-6:])
H = np.clip(H, 0, HMAX - 1)

print('5/6 height + trail export'); sys.stdout.flush()
v = np.round(H / HMAX * 65535).astype(np.uint32)
Image.fromarray(np.stack([(v >> 8).astype(np.uint8), (v & 255).astype(np.uint8), np.zeros_like(v, dtype=np.uint8)], -1), 'RGB').save(os.path.join(OUT, 'height.png'), optimize=True)
hfinal = bil(H, px, pz); run = np.maximum.accumulate(hfinal); prof = np.clip((run - run[0]) / (run[-1] - run[0]), 0, 1)
tt = np.linspace(0, 1, 257); prof_s = np.interp(tt, np.linspace(0, 1, len(prof)), prof)
json.dump({'N': N, 'size': S, 'x0': X0, 'z0': Z0, 'hmax': HMAX, 'length': float(tl[-1]),
           'x': [round(float(a), 2) for a in px], 'z': [round(float(a), 2) for a in pz], 'prof': [round(float(a), 4) for a in prof_s],
           'summit': [round(summit[0], 2), round(summit[1], 2), round(float(hfinal[-1]), 2)]}, open(os.path.join(OUT, 'trail.json'), 'w'))
np.save('/tmp/H.npy', H); np.save('/tmp/path.npy', np.stack([px, pz, hfinal], 1)); np.save('/tmp/flow.npy', flow)

print('6/6 bake albedo / normal / AO'); sys.stdout.flush()
T = 2048; cT = S / (T - 1)
Hd = ndi.zoom(H, T / N, order=3)[:T, :T]; fl = ndi.zoom(np.log1p(flow), T / N, order=1)[:T, :T]
xT = X0 + np.arange(T) * cT; zT = Z0 - np.arange(T) * cT; XT, ZT = np.meshgrid(xT, zT)
hi = ss(Hd, 90, 430); det = (spectral(T, 1.05, 21, 0.01) * 0.6 + ((1 - np.abs(np.tanh(spectral(T, 1.0, 22, 0.02))))**2 - 0.45) * 1.8)
Hn_ = Hd + det * (0.25 + 1.9 * hi) * (0.5 + 0.5 * ss(np.hypot(*np.gradient(Hd, cT)), 0.3, 1.2))
gz_, gx_ = np.gradient(Hn_, cT); dhdx = gx_; dhdz = -gz_
nrm = np.stack([-dhdx, np.ones_like(dhdx), -dhdz], -1); nrm /= np.linalg.norm(nrm, axis=-1, keepdims=True)
slope = np.arctan(np.hypot(dhdx, dhdz))
gz2, gx2 = np.gradient(Hd, cT); slope_s = np.arctan(np.hypot(gx2, gz2))
n1, n2, n3, n4_ = [spectral(T, s, 40 + i, 0.004) for i, s in enumerate((1.3, 1.1, 1.6, 2.0))]
curv = ndi.gaussian_filter(Hd, 3) - ndi.gaussian_filter(Hd, 12)           # >0 convex ridge, <0 concave
ao = np.clip(1 + 0.8 * np.clip((ndi.gaussian_filter(Hd, 6) - Hd) / 14, 0, 1) * -1 - 0.35 * np.clip(-curv / 6, 0, 1), 0.3, 1)
ao = np.clip(0.55 + 0.45 * (ao - ao.min()) / (1 - ao.min()), 0, 1) ** 0.9
hexc = lambda h: np.array([int(h[i:i + 2], 16) for i in (1, 3, 5)]) / 255.0
rockA, rockB, rockC, dark = hexc('#7d776e'), hexc('#5d5852'), hexc('#8f8372'), hexc('#3d3935')
band = 0.5 + 0.5 * np.sin(Hd * 0.45 + 5 * n1)
rock = rockA * (1 - band[..., None]) + rockB * band[..., None]; rock = rock * (1 - 0.45 * ss(n2, 0, 1.5)[..., None]) + rockC * (0.45 * ss(n2, 0, 1.5)[..., None])
rock *= (0.85 + 0.12 * n3[..., None]); rock = rock * (1 - 0.5 * ss(slope_s, 0.9, 1.4)[..., None]) + dark * (0.5 * ss(slope_s, 0.9, 1.4)[..., None])
grass_c, grass_d, scree = hexc('#7b7a4c'), hexc('#5f6a44'), hexc('#8a857b')
veg = ss(200 - Hd + 25 * n4_, 0, 70) * (1 - ss(slope_s, 0.55, 1.0)) * (0.55 + 0.45 * ss(n2, -1, 1))
col = rock * (1 - veg[..., None]) + (grass_c * (1 - ss(n3, -.5, 1)[..., None]) + grass_d * ss(n3, -.5, 1)[..., None]) * veg[..., None]
sc = ss(200 - Hd, -20, 60) * ss(slope_s, 0.5, 0.9) * (1 - veg) * 0.5; col = col * (1 - sc[..., None]) + scree * sc[..., None]
snowline = 310 + 26 * n4_ - 28 * nrm[..., 2]                              # north-facing (-z) slopes keep snow lower
sn = ss(Hd, snowline - 45, snowline + 40) * (1 - ss(slope_s, 1.1, 1.55)) * (1 - 0.3 * ss(curv, 2, 8)) * (0.8 + 0.2 * ss(n1, -1, 1))
sn = np.clip(sn + ss(Hd, snowline + 60, snowline + 120) * (1 - ss(slope_s, 1.3, 1.65)) * 0.85, 0, 1)
snow_c = hexc('#f2f6fb'); snow_s = hexc('#d6e2ee'); sn_col = snow_c * (1 - 0.3 * ss(-n3, 0, 1.5)[..., None]) + snow_s * (0.3 * ss(-n3, 0, 1.5)[..., None])
col = col * (1 - sn[..., None]) + sn_col * sn[..., None]
gl = ss(fl, np.percentile(fl, 82), np.percentile(fl, 97)) * (1 - ss(slope_s, 0.28, 0.55)) * ss(Hd, 220, 320) * (1 - ss(Hd, 470, 560))
stripe = 0.5 + 0.5 * np.sin(n2 * 14 + n1 * 5); ice_c = hexc('#b4d2e6') * (0.82 + 0.18 * stripe[..., None])
col = col * (1 - gl[..., None] * 0.9) + ice_c * (gl[..., None] * 0.9)
# trail tread (dirt below the snowline, packed snow above)
tm = np.zeros((T, T)); P = np.stack([px, pz], 1)
from scipy.spatial import cKDTree
dist, _ = cKDTree(P).query(np.stack([XT.ravel(), ZT.ravel()], 1), distance_upper_bound=6); dist = dist.reshape(T, T); dist[~np.isfinite(dist)] = 99
tm = (1 - ss(dist, 0.9, 2.6)) * (0.75 + 0.25 * ss(n3, -1, 1))
trail_c = np.where((Hd < snowline + 30)[..., None], hexc('#6d5f4f'), hexc('#9aa9b6')); col = col * (1 - tm[..., None] * 0.85) + trail_c * tm[..., None] * 0.85
col *= (0.93 + 0.1 * n3[..., None] * 0.5)
rough = np.clip(0.93 - 0.1 * sn + 0.07 * veg - 0.65 * gl * (1 - sn * 0.4), 0.25, 1)
Image.fromarray((np.clip(col, 0, 1) * 255).astype(np.uint8)).save(os.path.join(OUT, 'albedo.webp'), quality=84, method=6)
Image.fromarray(((nrm * 0.5 + 0.5) * 255).astype(np.uint8)).save(os.path.join(OUT, 'normal.webp'), quality=92, method=6)
Image.fromarray(np.stack([(ao * 255), (rough * 255), np.zeros_like(ao)], -1).astype(np.uint8)).save(os.path.join(OUT, 'orm.webp'), quality=82, method=6)
np.save('/tmp/albedo.npy', (np.clip(col, 0, 1) * 255).astype(np.uint8)); np.save('/tmp/nrm.npy', nrm.astype(np.float32))
print('done; summit', summit, 'y', float(hfinal[-1]), 'max terrain', float(H.max()))
for f in os.listdir(OUT): print(f, os.path.getsize(os.path.join(OUT, f)) // 1024, 'KB')
