"""Build catalogue-ar/data.js — the pages of the Arabic flipbook catalogue.

Same structure as the English FlipHTML5 catalogue (2026): cover, introduction,
ISO certificates, solutions, training, business sectors, then one divider per
sector followed by its client references (2 per page), contact page, back cover.

Arabic text sources, in order of preference:
  1. the site's own Arabic (assets/js/i18n/translations.js, from the live site)
  2. the Refratech catalogue's Arabic (assets/js/data/partners.js)
  3. tools/catalogue_ar/content.py — NEW wording, needs native review
Usage: python tools/catalogue_ar/build.py
"""
import json, os, re, sys
sys.stdout.reconfigure(encoding="utf-8")
HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
sys.path.insert(0, HERE)
from content import NEW, WORKS_AR, INTERVENTIONS, PEOPLE, COVER_CONTACT, TRAINING_STANDARDS, TRAINING_REPORTS

read = lambda p: open(os.path.join(ROOT, p), encoding="utf-8").read()
def js_json(path, start):
    """JSON value assigned after `start` (the file may hold more assignments)."""
    s = read(path); i = s.index(start) + len(start)
    return json.JSONDecoder().raw_decode(s, i)[0]

src = read("assets/js/i18n/translations.js"); mark = "|| {}, "
T = json.loads(src[src.index(mark) + len(mark):src.rindex(");")])
TL = {k.lower(): v for k, v in T.items()}
norm = lambda x: re.sub(r"\s+", " ", re.sub(r"<[^>]+>", "", x).replace("&amp;", "&")).strip()

def ar(en):
    """Arabic for an English site text (must exist)."""
    k = norm(en)
    v = T.get(k) or TL.get(k.lower())
    if not v: raise SystemExit("no Arabic on the site for: " + k[:80])
    return v[1]

def ar_starting(prefix):
    """Arabic of the LONGEST site text starting with prefix (= the full paragraph)."""
    ks = [k for k in T if k.startswith(prefix)]
    if not ks: raise SystemExit("no site text starting with: " + prefix)
    return T[max(ks, key=len)][1]

def sentences(x, n):
    parts = re.split(r"(?<=[.!؟])\s+", x.strip())
    return " ".join(parts[:n])

def section_items(html, heading, tag="li"):
    m = re.search(r"<h[23][^>]*>\s*%s\s*</h[23]>([\s\S]*?)(?=<h[23][^>]*>)" % re.escape(heading), html)
    if not m: raise SystemExit("section not found: " + heading)
    return [norm(x) for x in re.findall(r"<%s[^>]*>([\s\S]*?)</%s>" % (tag, tag), m.group(1)) if norm(x)]

def up(p):
    """Image path as seen from /catalogue-ar/. Images hot-linked from the live
    site use the local copy in catalogue-ar/img/site/ when there is one (same
    file name, converted to .webp), so the flipbook works on its own."""
    if not p.startswith("http"): return "../" + p
    stem = os.path.splitext(p.rsplit("/", 1)[-1])[0]
    return f"img/site/{stem}.webp" if os.path.exists(os.path.join(ROOT, "catalogue-ar", "img", "site", stem + ".webp")) else p

# ---------- site sources ----------
about = read("about.html")
story = [ar(x) for x in section_items(about, "Our Story")]
offer = [ar(x) for x in section_items(about, "Our Offer")]
SOL = js_json("assets/js/data/solutions.js", "window.SOLUTIONS = ")
PAR = js_json("assets/js/data/partners.js", "window.PARTNERS = ")
CAT = json.load(open(os.path.join(ROOT, "tools/catalogue/catalogue.json"), encoding="utf-8"))
SECT = CAT["sectorLabels"]["ar"]
layout = read("assets/js/layout.js")
iso = re.findall(r'alt: "(ISO \d+)",\s*src: [^,]+,\s*cert: MEDIA \+ "([^"]+)"', layout)
MEDIA = re.search(r'const MEDIA = "([^"]+)"', layout).group(1)

address = {
    "hq_label": ar("Headquarters in Oran"),
    "hq": ar("Hai Ibn Rochd, Avenue des Falaise, Bordj B Bahia Center, Lot No. 112, 6th Floor, Oran"),
    "annex_label": ar("Annex Algiers"),
    "annex": ar("Petit Staoueli, Group 687, 3rd Floor, Dely Ibrahim"),
}

def interventions(n):
    if not n: return ""
    return NEW["interventions"].get(n) or (f"{n} تدخلات" if n <= 10 else f"{n} تدخلاً")

# ---------- pages ----------
pages = []
pages.append({"type": "cover", "catalogue": NEW["catalogue"], "year": "2026", "tagline": NEW["tagline"],
              "photo": "../assets/img/hero/furnace-1100.webp", "address": address, "contact": COVER_CONTACT,
              "labels": {k: NEW[k] for k in ("phone", "whatsapp", "email", "website")}})
pages.append({"type": "intro", "title": NEW["intro"], "paras": [story[0], story[2], story[3]],
              "offerTitle": NEW["offer"], "offer": offer, "photo": "img/team.webp"})
pages.append({"type": "iso", "title": NEW["iso"], "note": NEW["iso_note"],
              "certs": [{"name": n, "src": up(MEDIA + p)} for n, p in iso]})
sol = [{"n": s["n"], "name": ar(s["name"]), "lead": s["ar"]["lead"], "image": up(s["image"]), "icon": s["icon"]} for s in SOL]
pages.append({"type": "solutions", "title": ar("Our Solutions"), "part": 1, "items": sol[:5]})
pages.append({"type": "solutions", "title": ar("Our Solutions"), "part": 2, "items": sol[5:]})
pages.append({"type": "training", "title": NEW["training"], "p1": NEW["training_p1"], "p2": NEW["training_p2"],
              "standards": TRAINING_STANDARDS, "reports_label": NEW["training_reports"], "reports": TRAINING_REPORTS,
              "p3": NEW["training_p3"], "photos": ["img/training-1.webp", "img/training-2.webp"]})
SECTORS = [  # key, divider photo, Arabic text (site text where it exists)
    ("oil", "img/div-oil.webp", sentences(ar_starting("In the oil and gas industry"), 2), None),
    ("cement", "img/div-cement.webp", sentences(ar_starting("Rotary kilns play a central role"), 2), None),
    ("gypsum", "img/div-gypsum.webp", NEW["gypsum_text"], None),
    ("steel", "img/div-steel.webp", sentences(ar_starting("Steel production requires"), 2), None),
    ("others", "img/div-others.webp", NEW["others_lead"], {"items": NEW["others_list"], "tail": NEW["others_tail"]}),
]
pages.append({"type": "sectors", "title": NEW["sectors"],
              "items": [{"label": SECT[k], "photo": f"img/sector-{k}.webp"} for k in ("oil", "cement", "steel", "others")]})

missing = []
for num, (key, photo, text, extra) in enumerate(SECTORS, 1):
    pages.append({"type": "divider", "n": num, "title": SECT[key], "text": text, "list": extra, "photo": photo})
    clients = []
    for p in (p for p in PAR if p["sector"] == key):
        a = p["ar"]
        desc = a["plain"] or WORKS_AR.get(p["slug"])
        if not desc: missing.append(p["slug"]); desc = ""
        site = next((s["src"] for s in a["slides"] if s["kind"] == "site"), None)
        cert = next((s["src"] for s in a["slides"] if s["kind"] == "certificate"), None)
        clients.append({"slug": p["slug"], "title": a["title"], "desc": desc, "logo": up(p["logo"]),
                        "photo": up(site) if site else None, "cert": up(cert) if cert else None,
                        "certLabel": NEW["certificate"] if cert else "", "count": interventions(INTERVENTIONS.get(p["slug"]))})
    for i in range(0, len(clients), 2):
        pages.append({"type": "clients", "sector": SECT[key], "refs": NEW["references"], "clients": clients[i:i + 2]})

pages.append({"type": "contact", "title": NEW["contact"], "dept": ar("International Sales Department"),
              "people": [{**pp, "role": NEW[pp["role"]]} for pp in PEOPLE], "qr": "img/qr.webp",
              "web": COVER_CONTACT["web"], "labels": {k: NEW[k] for k in ("phone", "email", "website")}, "address": address})
pages.append({"type": "back", "tagline": NEW["tagline"], "web": COVER_CONTACT["web"], "photo": "../assets/img/footer/factory-night-1000.webp"})

if missing: raise SystemExit("no Arabic description for: " + ", ".join(missing))
ui = {k[3:]: v for k, v in NEW.items() if k.startswith("ui_")}
out = os.path.join(ROOT, "catalogue-ar", "data.js")
with open(out, "w", encoding="utf-8") as f:
    f.write("/* Arabic catalogue pages — generated by tools/catalogue_ar/build.py. Do not edit by hand. */\n")
    f.write("window.CATALOGUE = " + json.dumps({"ui": ui, "pages": pages}, ensure_ascii=False, indent=1) + ";\n")
print(len(pages), "pages ·", sum(len(p.get("clients", [])) for p in pages), "clients ·", os.path.getsize(out) // 1024, "KB")
print("story paragraphs:", [len(s) for s in story], "offer:", len(offer))
