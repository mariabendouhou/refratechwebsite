"""Export the Arabic catalogue as a PDF (one 2200 × 811 spread per page) — the
file to upload to FlipHTML5 if the client wants it hosted there like the
English and French catalogues.

Needs the dev server running (python tools/devserver.py) and Google Chrome.
Usage: python tools/catalogue_ar/export_pdf.py [scale]      (scale 1 or 1.5, default 1.5)
Writes catalogue-ar/REFRATECH-Catalogue-2026-AR.pdf
"""
import json, os, subprocess, sys, tempfile
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
CHROME = r"C:\Program Files\Google\Chrome\Application\chrome.exe"
URL = "http://localhost:5173/catalogue-ar/index.html?shot={}"
scale = float(sys.argv[1]) if len(sys.argv) > 1 else 1.5

src = open(os.path.join(ROOT, "catalogue-ar", "data.js"), encoding="utf-8").read()
n = len(json.JSONDecoder().raw_decode(src, src.index("{"))[0]["pages"])

tmp = tempfile.mkdtemp(prefix="rt_cat_")
shots = []
for i in range(1, n + 1):
    out = os.path.join(tmp, f"p{i:02d}.png")
    subprocess.run([CHROME, "--headless=new", "--disable-gpu", "--hide-scrollbars", "--window-size=2200,811",
                    f"--force-device-scale-factor={scale}", "--virtual-time-budget=8000",
                    f"--screenshot={out}", URL.format(i)], check=True, capture_output=True)
    shots.append(Image.open(out).convert("RGB"))
    print(f"page {i}/{n}", end="\r")

pdf = os.path.join(ROOT, "catalogue-ar", "REFRATECH-Catalogue-2026-AR.pdf")
shots[0].save(pdf, "PDF", save_all=True, append_images=shots[1:], resolution=96 * scale, quality=86)
print(f"\n{n} pages -> {pdf} ({os.path.getsize(pdf) // 1024 // 1024} MB)")
