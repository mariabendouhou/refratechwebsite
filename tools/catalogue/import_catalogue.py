"""Import the Refratech catalogue (https://refratech-catalogue.onrender.com) for the
Home partner logos.

Input : tools/catalogue/catalogue.json  — harvested from the catalogue page: for each
        client and each language (en/fr/ar) exactly what its details window shows
        (title, subtitle, designation/interventions, site photo, certificate pages).
Output: assets/img/catalogue/logos/*      logos (PNG/JPG resized to 2x display, SVG kept)
        assets/img/catalogue/media/*.webp site photos + certificate pages (max 1600 px)
        assets/js/data/partners.js        data used by assets/js/pages/partners.js

Usage : python tools/catalogue/import_catalogue.py      (needs Pillow; re-runnable,
        already downloaded files are skipped)
"""
import concurrent.futures as cf
import hashlib, io, json, os, re, sys, urllib.request
from PIL import Image

sys.stdout.reconfigure(encoding="utf-8")
HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
DATA = json.load(open(os.path.join(HERE, "catalogue.json"), encoding="utf-8"))
LOGO_DIR = os.path.join(ROOT, "assets", "img", "catalogue", "logos")
MEDIA_DIR = os.path.join(ROOT, "assets", "img", "catalogue", "media")
OUT_JS = os.path.join(ROOT, "assets", "js", "data", "partners.js")
H = {"User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/130.0"}
os.makedirs(LOGO_DIR, exist_ok=True); os.makedirs(MEDIA_DIR, exist_ok=True)


def fetch(url):
    for _ in range(3):
        try:
            return urllib.request.urlopen(urllib.request.Request(url, headers=H), timeout=90).read()
        except Exception as e:
            err = e
    raise SystemExit(f"download failed: {url} ({err})")


def local_name(url, ext):
    """Readable, collision-free file name from the source path."""
    path = url.split("://", 1)[1].split("/", 1)[1]              # assets/attestations/previews/en/gica-sme-1.jpg
    stem = re.sub(r"^assets/", "", path).rsplit(".", 1)[0]
    stem = re.sub(r"[^a-z0-9]+", "-", stem.lower()).strip("-")
    return stem + ext


def get_logo(url):
    ext = os.path.splitext(url)[1].lower()
    if ext == ".svg":
        name = local_name(url, ".svg"); dst = os.path.join(LOGO_DIR, name)
        if not os.path.exists(dst): open(dst, "wb").write(fetch(url))
        return url, "assets/img/catalogue/logos/" + name
    name = local_name(url, ".png"); dst = os.path.join(LOGO_DIR, name)
    if not os.path.exists(dst):
        im = Image.open(io.BytesIO(fetch(url))); im.load()
        im = im.convert("RGBA")
        if im.height > 200: im = im.resize((round(im.width * 200 / im.height), 200), Image.LANCZOS)
        im.save(dst, optimize=True)
    return url, "assets/img/catalogue/logos/" + name


def get_media(url):
    name = local_name(url, ".webp"); dst = os.path.join(MEDIA_DIR, name)
    if not os.path.exists(dst):
        im = Image.open(io.BytesIO(fetch(url))); im.load()
        im = im.convert("RGB")
        if max(im.size) > 1600:
            s = 1600 / max(im.size); im = im.resize((round(im.width * s), round(im.height * s)), Image.LANCZOS)
        im.save(dst, "WEBP", quality=80, method=6)
    return url, "assets/img/catalogue/media/" + name


clients = DATA["clients"]
logo_urls = sorted({c["logo"] for c in clients.values()})
media_urls = sorted({s["src"] for c in clients.values() for l in ("en", "fr", "ar") for s in c[l]["slides"] if "src" in s})
with cf.ThreadPoolExecutor(6) as ex:
    LOGO = dict(ex.map(get_logo, logo_urls))
    MEDIA = dict(ex.map(get_media, media_urls))

# ---- data file ---------------------------------------------------------------
out = []
for slug in DATA["order"]:
    c = clients[slug]
    entry = {"slug": slug, "company": c["company"], "logo": LOGO[c["logo"]],
             "sector": DATA["sectors"].get(slug, ["others"])[0]}
    for lang in ("en", "fr", "ar"):
        x = c[lang]
        entry[lang] = {
            "variant": x["variant"], "title": x["title"], "sub": x["sub"], "eyebrow": x["eyebrow"],
            "fields": [{"label": f["label"], "value": f["value"], "lang": f.get("valueLang") or "", "dir": f.get("valueDir") or ""} for f in x["fields"]],
            "plain": x["plain"],
            "slides": [({"kind": "empty", "text": s["text"]} if s["kind"] == "empty"
                        else {"kind": s["kind"], "src": MEDIA[s["src"]], "alt": s["alt"], "caption": s["caption"]}) for s in x["slides"]],
        }
    out.append(entry)

ui = {l: next(iter(clients.values()))[l]["ui"] for l in ("en", "fr", "ar")}
header = f"""/* ==========================================================================
   PARTNERS DATA — imported from the Refratech catalogue
   ({DATA['source']}, harvested {DATA['harvested'][:10]}).
   Regenerate with: python tools/catalogue/import_catalogue.py
   Each client: logo, sector, and per language (en/fr/ar) exactly what the
   catalogue's details window shows. Designation/interventions are in French
   in every language, as in the catalogue.
   ========================================================================== */
"""
with open(OUT_JS, "w", encoding="utf-8") as f:
    f.write(header)
    f.write("window.PARTNERS = " + json.dumps(out, ensure_ascii=False, indent=1) + ";\n")
    f.write("window.PARTNER_SECTORS = " + json.dumps(DATA["sectorLabels"], ensure_ascii=False) + ";\n")
    f.write("window.PARTNER_UI = " + json.dumps(ui, ensure_ascii=False) + ";\n")


def folder_kb(d): return sum(os.path.getsize(os.path.join(d, f)) for f in os.listdir(d)) // 1024
print(f"clients {len(out)} | logos {len(LOGO)} ({folder_kb(LOGO_DIR)} KB) | media {len(MEDIA)} ({folder_kb(MEDIA_DIR) // 1024} MB) | data {os.path.getsize(OUT_JS) // 1024} KB")
