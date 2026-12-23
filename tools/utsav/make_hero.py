"""Bring the palace painting to life: a 10 second loop with no visible join.

Bougainvillea and roses sway, both waters ripple and glint, petals fall, birds cross, two peacocks breathe.
Every motion runs a whole number of cycles per loop. Needs ffmpeg.
Run from the repository root: python3 tools/utsav/make_hero.py
"""
import cv2, numpy as np, subprocess, sys
from PIL import Image

W, H, FPS, N = 720, 1280, 24, 240
A = 'next/garden-assets/'
TAU = 2 * np.pi
rng = np.random.default_rng(1402)

src = cv2.imread(A + '7db4978bb204497.jpg')
bg = cv2.resize(src, (W, H), interpolation=cv2.INTER_AREA).astype(np.float32)
hsv = cv2.cvtColor(bg.astype(np.uint8), cv2.COLOR_BGR2HSV).astype(np.float32)
yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
Y, X = yy / H, xx / W

# --- where things may move -------------------------------------------------
magenta = ((hsv[..., 0] > 150) & (hsv[..., 0] < 178) & (hsv[..., 1] > 110)).astype(np.float32)
corner = np.clip((.27 - Y) / .05, 0, 1) * np.clip((np.abs(X - .5) - .10 - Y * 1.05) / .05, 0, 1)
sway = cv2.GaussianBlur(cv2.dilate(magenta, np.ones((13, 13))) * corner, (0, 0), 9)
green = ((hsv[..., 0] > 25) & (hsv[..., 0] < 90) & (hsv[..., 1] > 60)).astype(np.float32)
rose = np.maximum(magenta, green)
beds = np.clip((Y - .74) / .02, 0, 1) * np.clip((.815 - Y) / .008, 0, 1) * np.clip((np.abs(X - .5) - .22) / .04, 0, 1)
beds = np.maximum(beds, np.clip((Y - .84) / .02, 0, 1) * np.clip((.925 - Y) / .02, 0, 1) * np.clip((np.abs(X - .5) - .27) / .04, 0, 1))
beds = cv2.GaussianBlur(cv2.dilate(rose, np.ones((7, 7))) * beds, (0, 0), 6)
lake = np.clip((Y - .757) / .006, 0, 1) * np.clip((.806 - Y) / .008, 0, 1) * np.clip((.30 - np.abs(X - .5)) / .04, 0, 1)
teal = ((hsv[..., 0] > 60) & (hsv[..., 0] < 105)).astype(np.float32)
pond = np.clip((Y - .915) / .012, 0, 1)
water = cv2.GaussianBlur(teal * pond, (0, 0), 3)
sky = cv2.GaussianBlur(((hsv[..., 1] < 95) & (hsv[..., 2] > 215)).astype(np.float32), (0, 0), 1.5) \
    * np.clip((.70 - Y) / .03, 0, 1) * np.clip((Y - .20) / .04, 0, 1) * np.clip((.40 - np.abs(X - .5)) / .03, 0, 1)

# --- sprites ---------------------------------------------------------------
def premul(im):
    a = np.array(im.convert('RGBA'), np.float32); a = a[..., [2, 1, 0, 3]]
    a[..., :3] *= a[..., 3:] / 255
    return a

pea = Image.open(A + '7b6b6583944eec3.png').convert('RGBA'); pea = pea.crop(pea.getbbox())
ph = 330; pea = pea.resize((int(pea.width * ph / pea.height), ph), Image.LANCZOS)
pea_r = premul(pea.transpose(Image.FLIP_LEFT_RIGHT)); pea_l = premul(pea)


def over(dst, spr, M):
    s = cv2.warpAffine(spr, M, (W, H), flags=cv2.INTER_LINEAR, borderValue=0)
    dst *= 1 - s[..., 3:] / 255; dst += s[..., :3]


def peacock(dst, spr, x, foot, t, side):
    """Perched: rocks a degree about its feet and breathes a little."""
    h, w = spr.shape[:2]
    ang = np.deg2rad(1.1 * np.sin(TAU * 2 * t + side)); sc = 1 + .006 * np.sin(TAU * 3 * t + side)
    fx, fy = w * (.5), h * .40
    c, s = np.cos(ang) * sc, np.sin(ang) * sc
    M = np.float32([[c, -s, x - c * fx + s * fy], [s, c, foot - s * fx - c * fy]])
    sh = spr.copy(); sh[..., :3] = 0; sh[..., 3] = cv2.GaussianBlur(spr[..., 3], (0, 0), 6) * .22
    over(dst, sh, M + np.float32([[0, 0, 5], [0, 0, 8]])); over(dst, spr, M)


def petal_sprite(col, s=64):
    m = np.zeros((s * 4, s * 4), np.uint8); t = np.linspace(0, 1, 60)
    w = np.sin(np.pi * t ** .72) ** .85 * .36
    p = np.concatenate([np.c_[.5 + w, .06 + t * .88], np.c_[.5 - w[::-1], .06 + t[::-1] * .88]])
    cv2.fillPoly(m, [np.int32(p * s * 4)], 255, cv2.LINE_AA)
    a = cv2.resize(m, (s, s), interpolation=cv2.INTER_AREA).astype(np.float32) / 255
    gy, gx = np.mgrid[0:s, 0:s] / s
    v = .78 + .36 * gy - .22 * np.exp(-((gx - .5) / .025) ** 2) * (gy < .8) - .1 * np.abs(gx - .5)
    rgb = np.clip(np.array(col[::-1], np.float32) * v[..., None], 0, 255)
    return np.dstack([rgb * a[..., None], a * 255]).astype(np.float32)

cols = [(224, 30, 104), (236, 64, 130), (204, 20, 86), (243, 112, 158), (240, 150, 40)]
petals = [petal_sprite(c) for c in cols]
drops = [dict(x=rng.uniform(.03, .97), p=rng.uniform(), k=int(rng.choice([1, 1, 2])), s=rng.uniform(.17, .36),
              sw=rng.uniform(14, 46), f=int(rng.integers(1, 4)), r=int(rng.choice([-3, -2, 2, 3])),
              tum=int(rng.integers(2, 6)), c=int(rng.choice(5, p=[.3, .25, .2, .17, .08])), ph=rng.uniform(0, TAU)) for _ in range(30)]
birds = [dict(d=i * .016 + rng.uniform(0, .008), y=.672 + dy, s=s, f=f, ph=rng.uniform(0, TAU))
         for i, (dy, s, f) in enumerate([(0, 10, 19), (.012, 8.6, 21), (-.013, 8.6, 20), (.024, 7.4, 22), (-.021, 7, 23)])]
glints = [(int(x), int(y), int(rng.integers(2, 5)), rng.uniform(0, TAU)) for y, x in
          rng.permutation(np.argwhere((water > .55) & (bg.mean(2) < 170)))[:70]]
lakeg = [(int(x), int(y), int(rng.integers(2, 6)), rng.uniform(0, TAU)) for y, x in rng.permutation(np.argwhere(lake > .8))[:60]]


def frame(i):
    t = i / N; s = np.sin
    # one warp for the whole painting, so nothing looks cut out
    dx = sway * (4.2 * s(TAU * 2 * t + yy * .012 + xx * .006) + 1.7 * s(TAU * 5 * t + xx * .05 + yy * .02))
    dy = sway * (1.9 * s(TAU * 3 * t + xx * .016))
    dx += beds * (2.0 * s(TAU * 3 * t + yy * .03 + xx * .02) + .8 * s(TAU * 7 * t + xx * .09))
    dx += water * (2.6 * s(TAU * 4 * t + yy * .34) + 1.4 * s(-TAU * 3 * t + yy * .16 + xx * .03))
    dy += pond * 1.5 * s(TAU * 2 * t + xx * .017)             # the lotuses bob
    dx += lake * (1.5 * s(TAU * 5 * t + yy * .8) + .8 * s(-TAU * 4 * t + yy * .43 + xx * .05))
    f = cv2.remap(bg, xx + dx, yy + dy, cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE)
    # evening light breathing in the arch
    glow = np.exp(-(((X - .5) / .36) ** 2 + ((Y - .66) / .20) ** 2)) * (.045 + .035 * s(TAU * t))
    f += (np.array([150, 215, 255], np.float32) - f * .35) * glow[..., None]

    layer = np.zeros((H, W), np.float32)
    for x, y, k, ph in glints:
        a = max(0, s(TAU * k * t + ph)) ** 6
        if a > .03: cv2.line(layer, (x - 4, y), (x + 4, y), float(a), 1, cv2.LINE_AA)
    for x, y, k, ph in lakeg:
        a = max(0, s(TAU * k * t + ph)) ** 5
        if a > .03: cv2.line(layer, (x - 6, y), (x + 6, y), float(a * .8), 1, cv2.LINE_AA)
    layer = np.clip(cv2.GaussianBlur(layer, (0, 0), .8) * 1.5 + cv2.GaussianBlur(layer, (0, 0), 3), 0, 1)
    f += (np.array([225, 248, 255], np.float32) - f) * (layer * .75)[..., None]

    # birds, only against the sky
    m = np.zeros((H * 2, W * 2), np.uint8)
    for b in birds:
        u = ((t - b['d'] + .0) % 1) * 1.55 - .2
        if not 0 < u < 1: continue
        x, y = (.08 + .84 * u) * W, (b['y'] - .022 * u + .008 * s(TAU * 2 * u + b['ph'])) * H
        w = s(TAU * b['f'] * t + b['ph']); k = b['s']
        pts = [(x - k, y - k * .55 * w), (x - k * .45, y - k * .30 * w - k * .12), (x, y), (x + k * .45, y - k * .30 * w - k * .12), (x + k, y - k * .55 * w)]
        cv2.polylines(m, [np.int32(np.array(pts) * 2)], False, 255, 3, cv2.LINE_AA)
    a = cv2.resize(m, (W, H), interpolation=cv2.INTER_AREA).astype(np.float32) / 255 * sky * .62
    f += (np.array([72, 92, 128], np.float32) - f) * a[..., None]

    peacock(f, pea_l, 0.148 * W, .842 * H, t, 0); peacock(f, pea_r, .852 * W, .842 * H, t, 1.7)

    for d in drops:
        u = (t * d['k'] + d['p']) % 1
        x = d['x'] * W + d['sw'] * s(TAU * d['f'] * u + d['ph']); y = (-.05 + 1.1 * u) * H
        flip = .28 + .72 * abs(np.cos(TAU * d['tum'] * u / 2 + d['ph']))
        ang = TAU * d['r'] * u * .5 * 2 + d['ph']; sc = d['s']
        c, q = np.cos(ang) * sc, np.sin(ang) * sc
        R = np.float32([[c * flip, -q], [q * flip, c]]); o = np.float32([x, y]) - R @ np.float32([32, 32])
        x0, y0 = int(max(0, x - 20)), int(max(0, y - 20)); x1, y1 = int(min(W, x + 20)), int(min(H, y + 20))
        if x1 <= x0 or y1 <= y0: continue
        sp = cv2.warpAffine(petals[d['c']], np.float32([[R[0, 0], R[0, 1], o[0] - x0], [R[1, 0], R[1, 1], o[1] - y0]]), (x1 - x0, y1 - y0), flags=cv2.INTER_AREA)
        fade = np.clip((.90 - u) / .05, 0, 1); lit = .84 + .24 * flip
        reg = f[y0:y1, x0:x1]; reg *= 1 - sp[..., 3:] / 255 * fade; reg += sp[..., :3] * fade * lit
    return np.clip(f, 0, 255).astype(np.uint8)


if __name__ == '__main__':
    out = 'utsav/art/hero.mp4'
    if len(sys.argv) > 1:
        cv2.imwrite(sys.argv[1], np.hstack([frame(int(k)) for k in (0, 90, 170)])); sys.exit()
    p = subprocess.Popen(['ffmpeg', '-y', '-v', 'error', '-f', 'rawvideo', '-pix_fmt', 'bgr24', '-s', f'{W}x{H}', '-r', str(FPS), '-i', '-',
                          '-c:v', 'libx264', '-preset', 'slow', '-crf', '23', '-tune', 'animation', '-g', '60', '-pix_fmt', 'yuv420p', '-profile:v', 'high', '-movflags', '+faststart', '-an', out], stdin=subprocess.PIPE)
    for i in range(N):
        fr = frame(i); p.stdin.write(fr.tobytes())
        if i == 0: cv2.imwrite('utsav/art/hero-poster.jpg', fr, [cv2.IMWRITE_JPEG_QUALITY, 82, cv2.IMWRITE_JPEG_PROGRESSIVE, 1])
    p.stdin.close(); sys.exit(p.wait())
