"""Export the Instagram templates to PNG and the charter to PDF with headless Chrome.

Usage:  python -I export.py <charte-instagram dir> [templates|charte|all]
"""
import subprocess
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))  # -I mode does not add the script dir
from bundle import bundle  # noqa: E402

CHROME_CANDIDATES = [
    Path(r"C:\Program Files\Google\Chrome\Application\chrome.exe"),
    Path(r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"),
]
CHROME = next(p for p in CHROME_CANDIDATES if p.exists())
BASE = [str(CHROME), "--headless=new", "--disable-gpu", "--hide-scrollbars",
        "--allow-file-access-from-files", "--virtual-time-budget=10000", "--run-all-compositor-stages-before-draw"]


def shot(html: Path, png: Path, w: int, h: int) -> None:
    subprocess.run(BASE + [f"--window-size={w},{h}", f"--screenshot={png}", html.as_uri()],
                   check=True, capture_output=True)


def export_templates(root: Path) -> None:
    out = root / "exports" / "templates-png"
    standalone = root / "exports" / "templates-html-autonomes"
    out.mkdir(parents=True, exist_ok=True)
    standalone.mkdir(parents=True, exist_ok=True)
    for html in sorted((root / "templates").glob("[0-9]*.html")):
        png = out / f"{html.stem}.png"
        shot(html, png, 1080, 1080)
        print("png ", png.name)
        bundle(html, standalone / html.name)


def export_posts(root: Path) -> None:
    """Finished posts in posts/ → exports/posts/<name>.png + a standalone HTML copy."""
    out = root / "exports" / "posts"
    out.mkdir(parents=True, exist_ok=True)
    for html in sorted((root / "posts").glob("*.html")):
        shot(html, out / f"{html.stem}.png", 1080, 1080)
        print("png ", html.stem)
        bundle(html, out / html.name)


def export_charte(root: Path) -> None:
    # Source lives in _build/ (relative paths); the delivered HTML embeds every image.
    html = root / "charte-graphique-refratech-instagram.html"
    bundle(root / "_build" / "charte-source.html", html)
    pdf = root / "exports" / "charte-graphique-refratech-instagram.pdf"
    src = root / "_build" / "charte-source.html"  # full-resolution images for the PDF
    subprocess.run(BASE + ["--no-pdf-header-footer", f"--print-to-pdf={pdf}", src.as_uri()],
                   check=True, capture_output=True)
    print("pdf ", pdf.name)


if __name__ == "__main__":
    root = Path(sys.argv[1]).resolve()
    what = sys.argv[2] if len(sys.argv) > 2 else "all"
    if what in ("templates", "all"):
        export_templates(root)
    if what in ("posts", "all"):
        export_posts(root)
    if what in ("charte", "all"):
        export_charte(root)
