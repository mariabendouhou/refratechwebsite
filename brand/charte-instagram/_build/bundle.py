"""Build a self-contained copy of an HTML file: every local image/SVG/CSS is embedded as a data URI.

Needed because some viewers (e.g. the Claude app browser pane, e-mail attachments)
open the HTML without access to the neighbouring files, so relative paths break.

Usage:  python -I bundle.py <source.html> <output.html>
"""
import base64
import io
import re
import sys
from pathlib import Path

from PIL import Image

MIME = {".png": "image/png", ".jpg": "image/jpeg", ".jpeg": "image/jpeg",
        ".webp": "image/webp", ".svg": "image/svg+xml"}
MAX_PX = 760  # light enough for on-screen viewing; the PDF is printed from the full-resolution source
_cache: dict[Path, str] = {}


def data_uri(path: Path) -> str:
    if path in _cache:
        return _cache[path]
    ext = path.suffix.lower()
    if ext in (".png", ".webp", ".jpg", ".jpeg"):  # photo-heavy rasters: resized JPEG keeps the file small
        im = Image.open(path).convert("RGB")
        im.thumbnail((MAX_PX, MAX_PX))
        buf = io.BytesIO()
        im.save(buf, "JPEG", quality=78, optimize=True)
        raw, mime = buf.getvalue(), "image/jpeg"
    else:
        raw, mime = path.read_bytes(), MIME[ext]
    uri = f"data:{mime};base64,{base64.b64encode(raw).decode()}"
    _cache[path] = uri
    return uri


def is_local(ref: str) -> bool:
    return not re.match(r"^(https?:|data:|#|//)", ref)


def bundle(src: Path, out: Path) -> None:
    html = src.read_text(encoding="utf-8")
    base = src.parent

    def repl_src(m):
        ref = m.group(2)
        return f'{m.group(1)}"{data_uri((base / ref).resolve())}"' if is_local(ref) else m.group(0)

    def repl_url(m):
        ref = m.group(1).strip("'\"")
        return f"url({data_uri((base / ref).resolve())})" if is_local(ref) else m.group(0)

    def repl_css(m):  # inline local stylesheets (their url() paths are resolved below)
        return f"<style>\n{(base / m.group(1)).read_text(encoding='utf-8')}\n</style>"

    html = re.sub(r'<link rel="stylesheet" href="(?!https?:)([^"]+)">', repl_css, html)
    html = re.sub(r'(src=)"([^"]+)"', repl_src, html)
    html = re.sub(r"url\(([^)]+)\)", repl_url, html)
    out.write_text(html, encoding="utf-8")
    print(f"{out.name}: {out.stat().st_size / 1e6:.1f} MB, {len(_cache)} assets embedded")


if __name__ == "__main__":
    bundle(Path(sys.argv[1]).resolve(), Path(sys.argv[2]).resolve())
