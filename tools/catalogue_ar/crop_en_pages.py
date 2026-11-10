"""Crop the photos the Arabic catalogue reuses from the English FlipHTML5 catalogue
(https://online.fliphtml5.com/refratechalgerie/zkqc/, 64 pages of 2200 x 811 px).

Usage: python tools/catalogue_ar/crop_en_pages.py <folder with p01.webp … p64.webp>
Writes catalogue-ar/img/*.webp. Boxes are (left, top, right, bottom) in page pixels.
"""
import os, sys
from PIL import Image

SRC = sys.argv[1]
OUT = os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))), "catalogue-ar", "img")
os.makedirs(OUT, exist_ok=True)

CROPS = {
    # page, box, output name
    "team":        (2,  (420, 0, 1060, 440)),
    "training-1":  (5,  (900, 110, 1470, 700)),
    "training-2":  (5,  (1600, 80, 2140, 560)),
    "sector-oil":  (6,  (717, 160, 958, 620)),
    "sector-cement": (6,  (1207, 160, 1448, 620)),
    "sector-steel": (6,  (1567, 160, 1778, 620)),
    "sector-others": (6,  (1902, 160, 2138, 620)),
    "div-oil":     (7,  (330, 0, 820, 490)),
    "div-cement":  (20, (400, 0, 1080, 450)),
    "div-gypsum":  (37, (420, 0, 1100, 470)),
    "div-steel":   (44, (330, 0, 1000, 420)),
    "div-others":  (50, (360, 0, 920, 470)),
    "person-cerine":(64, (640, 330, 890, 600)),
    "person-salah": (64, (40, 560, 250, 780)),
    "qr":          (64, (1575, 205, 1950, 525)),
}

for name, (page, box) in CROPS.items():
    im = Image.open(os.path.join(SRC, "p%02d.webp" % page)).convert("RGB").crop(box)
    im.save(os.path.join(OUT, name + ".webp"), "WEBP", quality=84, method=6)
    print(name, im.size)
