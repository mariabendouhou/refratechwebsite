"""Generate colour variants of the official Refratech logos.

The official SVGs (logos/officiels) already declare four colour themes in their
<style> block: default, dark, mono, mono-dark. This script only applies those
declared themes by swapping the two fill colours. Paths, proportions and
geometry are never touched.

Usage:  python -I make_logo_variants.py <charte-instagram dir>
"""
import re
import sys
from pathlib import Path

BLACK, RED, WHITE = "#0A0A0A", "#E3000B", "#FFFFFF"

# theme name -> (primary colour, accent colour), as declared in the source SVGs
THEMES = {
    "dark": (WHITE, RED),        # [data-theme="dark"]  : white letters, red flame
    "mono": (BLACK, BLACK),      # [data-theme="mono"]  : all black
    "mono-dark": (WHITE, WHITE), # [data-theme="mono-dark"] : all white
}

SOURCES = {
    "refratech-logo-system.svg": "refratech-vertical",
    "refratech-horizontal-initial.svg": "refratech-horizontal",
    "refratech-monogram.svg": "refratech-monogramme",
}


def recolour(svg: str, primary: str, accent: str) -> str:
    # Drop the C2PA manifest: it certifies the original file, not a derivative.
    svg = re.sub(r"<metadata>.*?</metadata>", "", svg, flags=re.S)
    svg = svg.replace(BLACK, "@@P@@").replace(RED, "@@A@@")
    return svg.replace("@@P@@", primary).replace("@@A@@", accent)


def main(root: Path) -> None:
    src_dir, out_dir = root / "logos" / "officiels", root / "logos"
    out_dir.mkdir(parents=True, exist_ok=True)
    for src_name, base in SOURCES.items():
        svg = (src_dir / src_name).read_text(encoding="utf-8")
        # default theme, renamed copy without the manifest
        (out_dir / f"{base}-couleur.svg").write_text(recolour(svg, BLACK, RED), encoding="utf-8")
        for theme, (p, a) in THEMES.items():
            (out_dir / f"{base}-{theme}.svg").write_text(recolour(svg, p, a), encoding="utf-8")
    print("\n".join(sorted(f.name for f in out_dir.iterdir())))


if __name__ == "__main__":
    main(Path(sys.argv[1]))
