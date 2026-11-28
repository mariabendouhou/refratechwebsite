"""Card-size thumbnails for the Projects page client logos.

The cards show logos at ~150-230 CSS px, but the source files are up to 1600 px
wide; 74 of them decode to ~300 MB, and phones (Android Chrome) then leave
images unpainted (blank cards). Each raster logo gets a 480 px-wide WebP in a
`thumbs/` folder next to it; the cards use the thumb, the project dialog keeps
the full image. Run again after adding logos:  python tools/make_logo_thumbs.py
Writes to the static site and to the Next copy (web/public).
"""
from pathlib import Path
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
DIRS = ["assets/img/media/projects", "assets/img/catalogue/logos"]
MAX_W = 480

made = 0
for base in (ROOT, ROOT / "web" / "public"):
    for rel in DIRS:
        src_dir = base / rel
        if not src_dir.is_dir():
            continue
        out_dir = src_dir / "thumbs"
        out_dir.mkdir(exist_ok=True)
        for src in sorted(src_dir.iterdir()):
            if src.suffix.lower() not in (".webp", ".png", ".jpg", ".jpeg"):
                continue
            out = out_dir / (src.stem + ".webp")
            if out.exists() and out.stat().st_mtime >= src.stat().st_mtime:
                continue
            with Image.open(src) as im:
                im = im.convert("RGBA") if im.mode in ("P", "LA", "RGBA") or "transparency" in im.info else im.convert("RGB")
                if im.width > MAX_W:
                    im = im.resize((MAX_W, round(im.height * MAX_W / im.width)), Image.LANCZOS)
                im.save(out, "WEBP", quality=86, method=6)
                made += 1
print("thumbnails written:", made)
