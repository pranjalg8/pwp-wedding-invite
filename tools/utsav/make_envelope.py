"""Draw the envelope for utsav/: embossed bougainvillea-wine paper in four folds, and a gold wax seal.

Everything is original: a height map is drawn here, then lit like paper. The seal uses our own P&P mark.
Run from the repository root: python3 tools/utsav/make_envelope.py
"""
import cv2, numpy as np
from PIL import Image

W, H = 1000, 2000
OUT = 'utsav/art/'
rng = np.random.default_rng(14)


def petal(img, cx, cy, ang, length, width, s=4):
    """One leaf or petal, pointed at both ends, growing from (cx, cy)."""
    t = np.linspace(0, 1, 40)
    w = np.sin(np.pi * t ** .8) * width / 2
    pts = np.concatenate([np.c_[t * length, w], np.c_[t[::-1] * length, -w[::-1]]])
    a = np.deg2rad(ang)
    r = np.array([[np.cos(a), np.sin(a)], [-np.sin(a), np.cos(a)]])
    cv2.fillPoly(img, [np.int32((pts @ r + [cx, cy]) * s)], 255, cv2.LINE_AA)
    v = np.array([[length * .12, 0], [length * .78, 0]]) @ r + [cx, cy]
    cv2.line(img, *[tuple(int(k) for k in p * s) for p in v], 70, max(2, int(width * .05 * s)), cv2.LINE_AA)


def stroke(img, pts, width, s=4):
    cv2.polylines(img, [np.int32(np.array(pts) * s)], False, 255, int(width * s), cv2.LINE_AA)


def bez(p0, p1, p2, p3, n=40):
    t = np.linspace(0, 1, n)[:, None]
    p0, p1, p2, p3 = map(np.array, (p0, p1, p2, p3))
    return (1 - t) ** 3 * p0 + 3 * (1 - t) ** 2 * t * p1 + 3 * (1 - t) * t * t * p2 + t ** 3 * p3


def flower(img, cx, cy, r, turn=0):
    for k in range(5):
        petal(img, cx, cy, turn + k * 72 - 90, r, r * .74)
    for k in range(5):
        petal(img, cx, cy, turn + k * 72 - 54, r * .62, r * .34)
    cv2.circle(img, (int(cx * 4), int(cy * 4)), int(r * .2 * 4), 0, -1, cv2.LINE_AA)
    cv2.circle(img, (int(cx * 4), int(cy * 4)), int(r * .14 * 4), 255, -1, cv2.LINE_AA)


def tile(tw=250, th=360):
    """An ogee lattice with a flowering sprig in each window (a half-drop repeat)."""
    big = np.zeros((th * 3 * 4, tw * 3 * 4), np.uint8)

    def sprig(x, y):
        stroke(big, bez((x, y + 92), (x - 5, y + 50), (x + 5, y + 20), (x, y - 20)), 3.4)
        flower(big, x, y - 38, 37)
        for sgn in (-1, 1):
            stroke(big, bez((x, y + 58), (x + sgn * 26, y + 48), (x + sgn * 46, y + 28), (x + sgn * 44, y + 6)), 2.8)
            flower(big, x + sgn * 45, y - 4, 17, 20)
            up = -90 + sgn * 48
            petal(big, x + sgn * 2, y + 30, up, 40, 14)
            petal(big, x + sgn * 24, y + 47, -90 + sgn * 98, 34, 13)
            petal(big, x + sgn * 2, y + 76, -90 + sgn * 72, 42, 14)
            petal(big, x + sgn * 2, y + 88, -90 + sgn * 118, 26, 10)
        petal(big, x, y - 76, -90, 24, 11)

    def ogee(x, y):
        for sgn in (-1, 1):
            c = np.concatenate([
                bez((x, y - th / 2), (x + sgn * 6, y - th * .3), (x + sgn * tw / 2, y - th * .3), (x + sgn * tw / 2, y)),
                bez((x + sgn * tw / 2, y), (x + sgn * tw / 2, y + th * .3), (x + sgn * 6, y + th * .3), (x, y + th / 2))])
            stroke(big, c, 3)
            for k in range(6, len(c) - 4, 5):           # small beads inside the line
                q = c[k] * [1, 1] + [-sgn * 8, 0]
                cv2.circle(big, tuple(int(v * 4) for v in q), 8, 255, -1, cv2.LINE_AA)

    for j in range(-1, 5):
        for i in range(-1, 5):
            for ox, oy in ((0, 0), (tw / 2, th / 2)):
                x, y = i * tw + ox, j * th + oy
                ogee(x, y); sprig(x, y)
    a = cv2.resize(big, (tw * 3, th * 3), interpolation=cv2.INTER_AREA)
    return a[th:2 * th, tw:2 * tw]


def field():
    t = tile()
    reps = np.tile(t, (H // t.shape[0] + 2, W // t.shape[1] + 2))
    x0 = (-W // 2) % t.shape[1]                          # a sprig on the centre line
    return reps[100:100 + H, x0:x0 + W]


def emboss_height(mask):
    m = mask.astype(np.float32) / 255
    dome = np.sqrt(np.clip(cv2.distanceTransform((mask > 110).astype(np.uint8), cv2.DIST_L2, 5) / 7, 0, 1))
    return cv2.GaussianBlur(m * .45 + dome * .75, (0, 0), 1.3)


def paper():
    """Cotton-paper tooth: fine grain, soft fibres and slow undulation."""
    n = rng.standard_normal((H, W)).astype(np.float32)
    g = cv2.GaussianBlur(n, (0, 0), .8) * .5
    f = cv2.GaussianBlur(rng.standard_normal((H, W)).astype(np.float32), (0, 0), sigmaX=6, sigmaY=.9) * 1.1
    slow = cv2.resize(rng.standard_normal((16, 8)).astype(np.float32), (W, H), interpolation=cv2.INTER_CUBIC)
    return g * .10 + f * .07, slow


def light(h, k=2.4, dir=(-.45, -.62, .64)):
    gx, gy = cv2.Sobel(h, cv2.CV_32F, 1, 0, scale=.25), cv2.Sobel(h, cv2.CV_32F, 0, 1, scale=.25)
    n = np.dstack([-gx * k, -gy * k, np.ones_like(h)]); n /= np.linalg.norm(n, axis=2, keepdims=True)
    d = np.array(dir, np.float32); d /= np.linalg.norm(d)
    half = d + [0, 0, 1]; half /= np.linalg.norm(half)
    return np.clip(n @ d, 0, 1), np.clip(n @ half, 0, 1)


def shape(points, r=26):
    """Anti-aliased polygon with rounded corners."""
    m = np.zeros((H * 2, W * 2), np.uint8)
    cv2.fillPoly(m, [np.int32(np.array(points) * 2)], 255)
    pad = cv2.copyMakeBorder(m, 120, 120, 120, 120, cv2.BORDER_REPLICATE)
    b = cv2.GaussianBlur(pad, (0, 0), r)
    b = np.clip((b.astype(np.float32) - 127.5) * r / 40 + 127.5, 0, 255)[120:-120, 120:-120]
    return cv2.resize(b, (W, H), interpolation=cv2.INTER_AREA) / 255


def fold(points, tone, name, emb, tooth, slow, inner=(20, 27)):
    a = shape(points)
    # Distance from the cut edge only: the screen edges are not paper edges.
    solid = cv2.copyMakeBorder((a > .5).astype(np.uint8), 200, 200, 200, 200, cv2.BORDER_REPLICATE)
    dist = cv2.distanceTransform(solid, cv2.DIST_L2, 5)[200:-200, 200:-200]
    keep = np.clip((dist - 50) / 14, 0, 1)               # the pattern stops short of the edge
    line = np.exp(-((dist - 26) / 2.6) ** 2)              # a gold foil rule
    line2 = np.exp(-((dist - 36) / 1.2) ** 2)
    edge = np.clip(dist / 5, 0, 1)
    h = emb * keep * 2.6 + tooth * 1.6 + edge * 3 + (line + line2 * .6) * 1.3
    diff, spec = light(h)
    base = np.array(tone, np.float32)
    shade = .42 + .92 * diff + slow * .018
    occ = 1 - .16 * np.clip(cv2.GaussianBlur(emb * keep, (0, 0), 7) - emb * keep * .8, 0, 1)
    rgb = base * (shade * occ)[..., None] + (spec ** 26)[..., None] * np.array([120, 64, 74]) * .32
    foil = np.array([226, 178, 96], np.float32) * (.45 + .7 * diff)[..., None] + (spec ** 12)[..., None] * 70
    g = np.clip(line + line2 * .7, 0, 1)[..., None]
    rgb = rgb * (1 - g) + foil * g
    yy = np.linspace(0, 1, H)[:, None]; xx = np.linspace(-1, 1, W)[None]
    rgb *= (1.06 - .20 * np.abs(yy - .42) - .10 * xx ** 2)[..., None]
    out = np.dstack([np.clip(rgb, 0, 255), a * 255]).astype(np.uint8)
    Image.fromarray(out, 'RGBA').save(OUT + name, quality=76, method=6)
    return out


def seal(size=560):
    s = size
    y, x = np.mgrid[0:s, 0:s].astype(np.float32); c = s / 2
    r, th = np.hypot(x - c, y - c), np.arctan2(y - c, x - c)
    rim = s * .435 + sum(amp * np.sin(k * th + ph) for k, amp, ph in
                         ((2, 5, .4), (3, 6, 1.9), (5, 5, 3.1), (7, 3.4, .8), (11, 1.8, 2.2)))
    inside = np.clip((rim - r) / 1.6 + .5, 0, 1)
    d = rim - r
    h = 26 * np.sqrt(np.clip(1 - (1 - np.clip(d / 34, 0, 1)) ** 2, 0, 1))     # a fat rounded edge
    well = s * .335
    h -= 13 * (1 / (1 + np.exp((r - well) / 3.2)))                              # pressed by the stamp
    h += 4 * np.exp(-((r - well + 15) / 2.6) ** 2)
    beads = (np.cos(th * 60) > .1) * np.exp(-((r - well + 27) / 3.4) ** 2)
    h += 3.2 * cv2.GaussianBlur(beads.astype(np.float32), (0, 0), 1.2)
    mark = Image.open('seal-v3/pp-seal.webp').convert('RGBA').getchannel('A')
    m = int(s * .50); mark = mark.crop(mark.getbbox()); mark.thumbnail((m, m), Image.LANCZOS)
    mk = np.zeros((s, s), np.float32); q = np.array(mark, np.float32) / 255
    oy, ox = (s - q.shape[0]) // 2, (s - q.shape[1]) // 2; mk[oy:oy + q.shape[0], ox:ox + q.shape[1]] = q
    h += 7 * cv2.GaussianBlur(mk, (0, 0), 1.7) + 2 * mk
    slow = cv2.resize(rng.standard_normal((9, 9)).astype(np.float32), (s, s), interpolation=cv2.INTER_CUBIC)
    h += slow * .9
    h = cv2.GaussianBlur(h.astype(np.float32), (0, 0), 1.1)
    diff, spec = light(h, 3.0); _, spec2 = light(h, 3.0, (.6, .5, .5))
    base = np.array([196, 142, 62], np.float32)
    rgb = base * (.30 + 1.02 * diff)[..., None] + np.array([255, 232, 178]) * (spec ** 20 * .62 + spec2 ** 40 * .14)[..., None]
    rgb *= (1 - .16 * (mk * 0 + 1 / (1 + np.exp((r - well) / 5))) * (1 - cv2.GaussianBlur(mk, (0, 0), 2)))[..., None]
    out = np.dstack([np.clip(rgb, 0, 255), inside * 255]).astype(np.uint8)
    im = Image.fromarray(out, 'RGBA'); im.save(OUT + 'seal.webp', quality=90, method=6)
    im.resize((220, 220), Image.LANCZOS).save(OUT + 'seal-small.webp', quality=88, method=6)
    return out


if __name__ == '__main__':
    emb = emboss_height(field()); tooth, slow = paper()
    M = 960                                               # where the four folds meet
    wine = (112, 22, 54)
    L = fold([(-9, 0), (560, M), (-9, H)], wine, 'env-left.webp', emb, tooth, slow)
    R = fold([(W + 9, 0), (440, M), (W + 9, H)], wine, 'env-right.webp', emb, tooth, slow)
    B = fold([(-300, H + 9), (-60, 1530), (430, 900), (570, 900), (1060, 1530), (1300, H + 9)], (118, 24, 58), 'env-bottom.webp', emb, tooth, slow)
    F = fold([(-300, -9), (-40, 330), (425, 1020), (500, 1062), (575, 1020), (1040, 330), (1300, -9)], (127, 27, 63), 'env-flap.webp', emb, tooth, slow)
    s = seal()
    # A flat proof, for checking the layers against each other.
    p = Image.new('RGBA', (W, H), (70, 12, 34, 255))
    for l in (L, R, B, F):
        sh = np.zeros_like(l); sh[..., 3] = cv2.GaussianBlur(np.roll(l[..., 3], 10, 0), (0, 0), 16) * .55
        p.alpha_composite(Image.fromarray(sh, 'RGBA')); p.alpha_composite(Image.fromarray(l, 'RGBA'))
    q = Image.fromarray(s, 'RGBA').resize((310, 310), Image.LANCZOS); p.alpha_composite(q, (345, 860))
    import sys
    if len(sys.argv) > 1: p.convert('RGB').save(sys.argv[1])
