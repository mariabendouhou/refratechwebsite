"""Create transparent "on dark" versions of the REFRATECH logo and ISO badges
for the dark navbar / mobile menu.

  white background -> transparent   (alpha = 1 - darkest channel)
  black / grey     -> white           (neutral colours are flipped)
  red              -> same red        (coloured pixels keep their colour)

Edges stay smooth because the colour is "un-blended" from the white background.
Usage:  python tools/make_on_dark_logos.py   (needs Pillow; downloads the originals)
Output: assets/img/brand/*.png
"""
import io, os, urllib.request
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "assets", "img", "brand")
MEDIA = "https://refratechalgerie.com/media/"
FILES = {
    "logo-on-dark.png":      ("logo_1788029787_NV_LOGO_REFRATECH.webp", 120),
    "iso-9001-on-dark.png":  ("iso_logo_1781795242_ISO_9001-2015.webp", 96),
    "iso-14001-on-dark.png": ("iso_logo_1781795274_ISO_14001-2015.webp", 96),
    "iso-45001-on-dark.png": ("iso_logo_1781795309_ISO_45001-2018.webp", 96),
    "iso-50001-on-dark.png": ("iso_logo_1781795349_ISO_50001-2018.webp", 96),
}
H = {"User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/130.0", "Accept": "image/webp,image/*,*/*;q=0.8"}


def on_dark(im):
    im = im.convert("RGB")
    out = Image.new("RGBA", im.size)
    src, dst = im.load(), out.load()
    w, h = im.size
    for y in range(h):
        for x in range(w):
            r, g, b = src[x, y]
            a = 1 - min(r, g, b) / 255                    # white -> 0, black/red -> opaque
            if a < 0.02:
                dst[x, y] = (0, 0, 0, 0); continue
            # un-blend from white: original colour before it was drawn on white
            ur, ug, ub = [max(0, min(255, round((c - (1 - a) * 255) / a))) for c in (r, g, b)]
            if max(ur, ug, ub) - min(ur, ug, ub) < 60:    # neutral (black/grey) -> white
                ur = ug = ub = 255
            dst[x, y] = (ur, ug, ub, round(a * 255))
    return out


os.makedirs(OUT, exist_ok=True)
for name, (src, height) in FILES.items():
    data = urllib.request.urlopen(urllib.request.Request(MEDIA + src, headers=H), timeout=30).read()
    im = Image.open(io.BytesIO(data))
    im = im.resize((round(im.width * height / im.height), height), Image.LANCZOS)   # 2x the display height
    res = on_dark(im)
    res = res.crop(res.getbbox())                           # trim empty margins
    res.save(os.path.join(OUT, name), optimize=True)
    print(name, res.size, os.path.getsize(os.path.join(OUT, name)) // 1024, "KB")
