"""Bake the trek's elevation-based color map from the existing terrain assets."""
from pathlib import Path
import json

import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter, zoom
from scipy.spatial import cKDTree


def smoothstep(value, low, high):
    t = np.clip((value - low) / (high - low), 0, 1)
    return t * t * (3 - 2 * t)


def mix(a, b, amount):
    weight = amount[..., None]
    return a * (1 - weight) + b * weight


def bake():
    assets = Path(__file__).resolve().parents[1] / 'src' / 'assets' / 'terrain'
    meta = json.loads((assets / 'trail.json').read_text())
    encoded = np.asarray(Image.open(assets / 'height.png'), dtype=np.float32)
    height_grid = (encoded[..., 0] * 256 + encoded[..., 1]) * (meta['hmax'] / 65535)
    size = 1536
    height = zoom(height_grid, size / meta['N'], order=3)
    cell = meta['size'] / (size - 1)
    axis = np.arange(size, dtype=np.float32) * cell
    x, z = np.meshgrid(meta['x0'] + axis, meta['z0'] - axis)
    slope = np.hypot(*np.gradient(gaussian_filter(height, 1.4), cell))

    original = np.asarray(Image.open(assets / 'albedo.webp').convert('L').resize((size, size)), dtype=np.float32)
    detail = original - gaussian_filter(original, 7)
    grain = np.random.default_rng(21).normal(0, 1, height.shape).astype(np.float32)
    patch = np.clip(.5 + .2 * np.sin(x * .032 + np.sin(z * .026) * 2.2)
                    + .17 * np.sin(z * .072 - x * .041 + np.sin(x * .017))
                    + .09 * np.sin(x * .17 + z * .21), 0, 1)

    rock = mix([151, 142, 123], [89, 98, 106], smoothstep(slope, .25, 1.65))
    grass = mix([73, 105, 51], [140, 155, 89], patch)
    meadow = (1 - smoothstep(height + patch * 24, 194, 270)) * (1 - .88 * smoothstep(slope, .48, 1.57))
    color = mix(rock, grass, meadow)

    snow = smoothstep(height + patch * 45, 268, 365) * (1 - .89 * smoothstep(slope, .68, 1.78))
    snow = np.maximum(snow, .95 * smoothstep(height, 352, 415) * (1 - .64 * smoothstep(slope, .82, 1.7)))
    color = mix(color, mix([215, 227, 233], [246, 248, 244], patch), snow)

    trail = cKDTree(np.column_stack([meta['x'], meta['z']]))
    distance, _ = trail.query(np.column_stack([x.ravel(), z.ravel()]), distance_upper_bound=6)
    tread = (1 - smoothstep(distance.reshape(height.shape) + grain * .18, .85, 3.35)) * .93
    color = mix(color, mix([136, 111, 80], [174, 192, 205], snow), tread)

    occlusion = np.asarray(Image.open(assets / 'orm.webp').getchannel('R').resize((size, size)), dtype=np.float32) / 255
    texture = np.clip(detail, -36, 36) * (1.2 - .58 * snow) + grain * (1.5 - snow)
    color = (color + texture[..., None]) * (.68 + .32 * occlusion[..., None])
    Image.fromarray(np.clip(color, 0, 255).astype(np.uint8)).save(assets / 'trek-palette.webp', quality=85, method=6)

    normals = Image.open(assets / 'normal.webp').resize((1024, 1024), Image.Resampling.LANCZOS)
    normals.save(assets / 'trek-normal.webp', quality=91, method=6)

    # A seamless detail tile keeps nearby surfaces crisp without enlarging the full terrain map.
    grit = np.random.default_rng(35).normal(0, 1, (256, 256))
    texture = np.full(grit.shape, .5)
    for scale, weight in [(0.6, .08), (1.8, .11), (4, .13), (10, .11)]:
        band = gaussian_filter(grit, scale, mode='wrap')
        texture += weight * band / band.std()
    detail_tile = np.clip(texture * 255, 0, 255).astype(np.uint8)
    Image.fromarray(detail_tile).save(assets / 'trek-detail.webp', quality=86, method=6)


if __name__ == '__main__':
    bake()
