"""Extract projects (sector, client name, logo, gallery, description) from the live
refratechalgerie.com/projects page into assets/js/data/projects.js, verbatim."""
import html, json, re, sys, urllib.request
from html.parser import HTMLParser

OUT = sys.argv[1]
URL = "https://refratechalgerie.com/projects"
raw = urllib.request.urlopen(urllib.request.Request(URL, headers={"User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Safari/537.36", "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8", "Accept-Language": "en-US,en;q=0.9"}), timeout=30).read().decode("utf-8")


class P(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.sectors = []          # [{id, title, icon, projects: []}]
        self.mode = None           # what text we are capturing
        self.depth_desc = 0
        self.cur = None
        self.buf = []

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        cls = a.get("class", "") or ""
        if "secteur-separateur" in cls:
            self.sectors.append({"id": a.get("id"), "title": "", "icon": "", "projects": []})
        elif tag == "img" and "secteur-img" in cls and self.sectors:
            self.sectors[-1]["icon"] = a.get("src", "")
        elif "secteur-titre" in cls:
            self.mode, self.buf = "sector-title", []
        elif "projet-card" in cls and self.sectors:
            self.cur = {"name": "", "logo": "", "images": json.loads(html.unescape(a.get("data-images", "[]")) or "[]"), "desc": ""}
            self.sectors[-1]["projects"].append(self.cur)
        elif tag == "img" and "projet-img" in cls and self.cur is not None:
            self.cur["logo"] = a.get("src", "")
        elif "projet-titre" in cls and self.cur is not None:
            self.mode, self.buf = "name", []
        elif "projet-description" in cls and self.cur is not None:
            self.mode, self.buf, self.depth_desc = "desc", [], 1
        elif self.mode == "desc":
            if tag == "br":
                self.buf.append("\n")
            elif tag not in ("img", "hr", "input", "meta", "link", "source"):
                self.depth_desc += 1

    def handle_startendtag(self, tag, attrs):
        if self.mode == "desc" and tag == "br":
            self.buf.append("\n")
        else:
            self.handle_starttag(tag, attrs)

    def handle_endtag(self, tag):
        if self.mode == "sector-title":
            self.sectors[-1]["title"] = "".join(self.buf).strip(); self.mode = None
        elif self.mode == "name":
            self.cur["name"] = " ".join("".join(self.buf).split()); self.mode = None
        elif self.mode == "desc":
            self.depth_desc -= 1
            if self.depth_desc == 0:
                text = "".join(self.buf)
                lines = [ln.strip() for ln in text.split("\n")]
                text = re.sub(r"\n{3,}", "\n\n", "\n".join(lines)).strip()
                self.cur["desc"] = text; self.mode = None

    def handle_data(self, data):
        if self.mode == "desc":
            self.buf.append(re.sub(r"\s+", " ", data))  # HTML whitespace; only <br> makes a line break
        elif self.mode:
            self.buf.append(data)


p = P()
p.feed(raw)

def strip_media(u):
    return u.lstrip("/").replace("\\/", "/")

for s in p.sectors:
    s["icon"] = strip_media(s["icon"])
    for pr in s["projects"]:
        pr["logo"] = strip_media(pr["logo"])
        pr["images"] = [strip_media(u) for u in pr["images"] if strip_media(u) != pr["logo"]]

header = """/* ==========================================================================
   PROJECTS DATA — extracted verbatim from https://refratechalgerie.com/projects
   Each project: name (client), logo, images (extra gallery photos), desc (work done).
   Paths are relative to MEDIA (see layout.js). Edit here to add/modify projects.
   ========================================================================== */
"""
with open(OUT, "w", encoding="utf-8") as f:
    f.write(header + "window.PROJECTS = " + json.dumps(p.sectors, ensure_ascii=False, indent=2) + ";\n")

print({s["id"]: len(s["projects"]) for s in p.sectors})
print("empty names:", sum(1 for s in p.sectors for pr in s["projects"] if not pr["name"]))
print("empty desc:", sum(1 for s in p.sectors for pr in s["projects"] if not pr["desc"]))
