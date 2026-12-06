"""Rebuild the fixed-camera Schwarzschild disk transfer atlas (development only).
Run from this directory or another directory with Python, NumPy and Pillow.
Polar disk coordinates are encoded as radius, cos(azimuth), sin(azimuth).
See THIRD-PARTY-NOTICES.md for the shader-skills study that inspired the geometry.
"""
from pathlib import Path
import numpy as np
from PIL import Image, ImageFilter

WIDTH, HEIGHT = 1152, 576
RADIUS = 24.0
ELEVATION = 0.085
STEP = 0.041
Y, X = np.mgrid[0:HEIGHT, 0:WIDTH]
x = ((X + .5) / WIDTH * 2 - 1) * 2.2
y = (1 - (Y + .5) / HEIGHT * 2) * 1.1
roll = .12
x, y = x * np.cos(roll) + y * np.sin(roll), y * np.cos(roll) - x * np.sin(roll)
xy = np.sqrt(x*x + y*y)
# Camera is on the +z axis, tilted towards the equatorial plane.
side_x = x / xy
side_y = y / xy * np.cos(ELEVATION)
side_z = -y / xy * np.sin(ELEVATION)
crossing = np.mod(np.arctan2(-np.sin(ELEVATION), side_y), np.pi)
u = np.full(x.shape, 1 / RADIUS)
v = 4.5 / xy / RADIUS * np.sqrt(1 - 1/RADIUS)
atlas = np.zeros((HEIGHT, WIDTH, 3), dtype=np.uint8)
active = np.arange(WIDTH * HEIGHT)
u, v, crossing = u.ravel(), v.ravel(), crossing.ravel()
sx, sz = side_x.ravel(), side_z.ravel()
pixels = atlas.reshape(-1, 3)

def acceleration(q):
    return q * (1.5 * q - 1.0)

def advance(q, d, h):
    a1 = acceleration(q)
    d2 = d + .5*h*a1
    a2 = acceleration(q + .5*h*d)
    d3 = d + .5*h*a2
    a3 = acceleration(q + .5*h*d2)
    d4 = d + h*a3
    a4 = acceleration(q + h*d3)
    return q + h/6*(d + 2*d2 + 2*d3 + d4), d + h/6*(a1 + 2*a2 + 2*a3 + a4)

for i in range(260):
    if not len(active):
        break
    phi = i * STEP
    q, d = u[active], v[active]
    nu, nv = advance(q, d, STEP)
    hit = phi + STEP >= crossing[active]
    captured = np.zeros(len(active), dtype=bool)
    if np.any(hit):
        idx = active[hit]
        a = crossing[idx]
        uq, _ = advance(q[hit], d[hit], np.clip(a - phi, 0, STEP))
        emitting = (uq > 1/13.8) & (uq < 1/3)
        receiver = idx[emitting]
        angle = a[emitting]
        r = 1/uq[emitting]
        cos_theta = np.sin(angle)*sx[receiver]
        sin_theta = np.cos(angle)*np.cos(ELEVATION) + np.sin(angle)*sz[receiver]
        pixels[receiver, 0] = np.round(1 + 254*(r-3)/10.8).astype(np.uint8)
        pixels[receiver, 1] = np.round(127.5*(1+np.clip(cos_theta,-1,1))).astype(np.uint8)
        pixels[receiver, 2] = np.round(127.5*(1+np.clip(sin_theta,-1,1))).astype(np.uint8)
        captured[hit] = emitting
        crossing[idx] += np.pi
    u[active], v[active] = nu, nv
    active = active[(nu > 0) & (nu < 1) & ~captured]

target = Path(__file__).resolve().parents[2] / "assets" / "cosmos" / "transfer.png"
target.parent.mkdir(parents=True, exist_ok=True)
# Alpha distinguishes empty sky from the emitting disk at bilinear boundaries.
mask = atlas[:, :, 0] > 0
rgba = np.dstack([atlas, mask.astype(np.uint8)*255])
Image.fromarray(rgba).save(target, optimize=True)

# Approximate wide-angle optical scatter from the stationary mean emission.
# Moving small-scale turbulence is calculated in the fragment program.
radius = 3 + 10.8*(atlas[:, :, 0].astype(float)-1)/254
towards = 1 - .52*(atlas[:, :, 1].astype(float)/127.5-1)
flux = mask * np.clip((radius-3)*2,0,1) * np.clip((13.8-radius)/6,0,1)
flux *= (3.3/radius)**1.4 * towards**2
source = Image.fromarray(np.uint8(np.clip(flux*105,0,255)))
halo = sum(weight*np.asarray(source.filter(ImageFilter.GaussianBlur(width)),dtype=float)
           for width, weight in [(6,.32),(23,.50),(62,.45)])
Image.fromarray(np.uint8(np.clip(halo*1.8,0,255))).resize((576,288)).save(
    target.with_name("scatter.png"), optimize=True)
print(f"{target.name}: {WIDTH} x {HEIGHT}, {(atlas[:,:,0] > 0).mean():.1%} emitting disk")
