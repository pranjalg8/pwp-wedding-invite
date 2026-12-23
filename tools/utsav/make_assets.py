"""Phone-sized copies of the invite's own art, a seamless paper tile, the share picture and a lighter music file.
Run from the repository root: python3 tools/utsav/make_assets.py
"""
import subprocess, sys
import cv2, numpy as np
from PIL import Image
sys.path.insert(0, 'tools/utsav')
import make_envelope as e

A, O = 'next/garden-assets/', 'utsav/art/'
small = {
    'tilak': '20eb62ab7429693.webp', 'sangeet': '9e928294736c58b.webp', 'holi': '5e2e3d6fcb34500.webp', 'varmala': '39469efc7b6698c.webp',
    'pheras': '4ac61e45990197a.webp', 'baraat': '27a01cd27e72b14.webp', 'dress-sangeet': '9177b7eedb35ea3.webp',
    'dress-holi': '150ffb0196bdfe0.webp', 'dress-wedding': '2f094959880918c.webp', 'travel': '584d150e9e4dfd1.webp',
    'peas': 'a86c66acc169c83.png', 'canopy': 'b695b5dca3b7fd5.png'}
for name, f in small.items():
    im = Image.open(A + f).convert('RGBA'); im = im.crop(im.getchannel('A').point(lambda v: 255 * (v > 12)).getbbox())
    im.thumbnail((1000 if name == 'canopy' else 800, 700), Image.LANCZOS); im.save(O + name + '.webp', quality=80, method=6)
for name, f, w in (('us-1', 'seal-v3/us-main-1200.jpg', 760), ('us-2', A + 'b9f05de120dbfbf.jpg', 760), ('us-3', 'seal-v3/us-second-1300.jpg', 760)):
    im = Image.open(f).convert('RGB'); im = im.resize((w, round(im.height * w / im.width)), Image.LANCZOS); im.save(O + name + '.jpg', quality=82, progressive=True, optimize=True)
pal = Image.open(A + '21eddc89682bde7.jpg').convert('RGB'); pal.resize((1100, 619), Image.LANCZOS).save(O + 'palace.jpg', quality=80, progressive=True, optimize=True)

# Wine paper, quietly embossed: tiles without a seam because everything is computed on a 3 x 3 repeat.
t = e.tile(); th, tw = t.shape
n = e.rng.standard_normal((th, tw)).astype(np.float32)
h = np.tile(e.emboss_height(np.tile(t, (3, 3)))[th:2 * th, tw:2 * tw] * 1.0 + cv2.GaussianBlur(np.tile(n, (3, 3)), (0, 0), 1)[th:2 * th, tw:2 * tw] * .1, (3, 3))
d, s = e.light(h.astype(np.float32), 1.3)
rgb = np.array([104, 20, 50], np.float32) * (.42 + .92 * d)[..., None] + (s ** 26)[..., None] * np.array([26, 10, 14])
Image.fromarray(np.clip(rgb, 0, 255).astype(np.uint8)[th:2 * th, tw:2 * tw]).save(O + 'wine.webp', quality=70, method=6)

# The framed monogram without its line of text: the page prints the hashtag itself, as #TwoPsInAPod.
m = np.array(Image.open('seal-v3/pp-logo.webp').convert('RGBA')); y, x = np.mgrid[0:560, 0:560]; r = np.hypot(x - 280, y - 278)
m[(r > 143) & (r < 200) & (y > 355)] = 0
Image.fromarray(m).save(O + 'monogram.webp', quality=90, method=6)

og = pal.resize((1200, 675), Image.LANCZOS).crop((0, 0, 1200, 630)); m = Image.open(O + 'monogram.webp').convert('RGBA'); m.thumbnail((250, 250), Image.LANCZOS)
og.paste(m, (600 - m.width // 2, 190), m); og.save(O + 'og.jpg', quality=84, optimize=True)
if '--no-music' not in sys.argv: subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', 'next/wedding-celebration.mp3', '-map', '0:a', '-map_metadata', '-1', '-b:a', '112k', O + 'music.mp3'], check=True)
