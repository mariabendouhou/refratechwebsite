"""Extract events (title, date, location, images, description) from the live
refratechalgerie.com/events page into assets/js/data/events.js, verbatim."""
import html, json, re, sys, urllib.request
from html.parser import HTMLParser

OUT = sys.argv[1]
URL = "https://refratechalgerie.com/events"
HEADERS = {"User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Safari/537.36",
           "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8", "Accept-Language": "en-US,en;q=0.9"}
raw = urllib.request.urlopen(urllib.request.Request(URL, headers=HEADERS), timeout=30).read().decode("utf-8")


class P(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.events, self.cur, self.mode, self.buf, self.depth = [], None, None, [], 0
        self.in_content = False

    def handle_starttag(self, tag, attrs):
        a = dict(attrs); cls = a.get("class", "") or ""
        if "event-card" in cls:
            self.cur = {"title": "", "meta": "", "image": "", "images": json.loads(html.unescape(a.get("data-images", "[]")) or "[]"), "desc": ""}
            self.events.append(self.cur)
        elif self.cur is None:
            return
        elif tag == "img" and "event-img" in cls:
            self.cur["image"] = a.get("src", "")
        elif "event-titre" in cls:
            self.mode, self.buf = "title", []
        elif "event-content" in cls:
            self.in_content = True
        elif self.in_content and tag == "div" and not cls and self.mode is None and not self.cur["meta"]:
            self.mode, self.buf = "meta", []          # the unclassed "date - location" line
        elif "event-description" in cls:
            self.mode, self.buf, self.depth = "desc", [], 1
        elif self.mode == "desc":
            if tag == "br": self.buf.append("\n")
            elif tag not in ("img", "hr", "input"): self.depth += 1

    def handle_startendtag(self, tag, attrs):
        if self.mode == "desc" and tag == "br": self.buf.append("\n")
        else: self.handle_starttag(tag, attrs)

    def handle_endtag(self, tag):
        if self.mode in ("title", "meta"):
            self.cur[self.mode] = " ".join("".join(self.buf).split()); self.mode = None
        elif self.mode == "desc":
            self.depth -= 1
            if self.depth == 0:
                lines = [ln.strip() for ln in "".join(self.buf).split("\n")]
                self.cur["desc"] = re.sub(r"\n{3,}", "\n\n", "\n".join(lines)).strip()
                self.mode, self.in_content = None, False
        elif tag == "button":
            pass

    def handle_data(self, data):
        if self.mode == "desc": self.buf.append(re.sub(r"\s+", " ", data))
        elif self.mode: self.buf.append(data)


p = P(); p.feed(raw)
clean = lambda u: u.lstrip("/").replace("\\/", "/")
out = []
for e in p.events:
    date, _, loc = e["meta"].partition(" - ")
    imgs = [clean(u) for u in e["images"]]
    main = clean(e["image"])
    out.append({"title": e["title"], "date": date.strip(), "location": loc.strip(),
                "image": main, "images": [u for u in imgs if u != main], "desc": e["desc"]})

header = """/* ==========================================================================
   EVENTS DATA — extracted verbatim from https://refratechalgerie.com/events
   date = "YYYY-MM-DD", location as written on the live site.
   image = cover photo, images = extra photos, desc = full description.
   Paths are relative to MEDIA (see layout.js). Edit here to add/modify events.
   ========================================================================== */
"""
with open(OUT, "w", encoding="utf-8") as f:
    f.write(header + "window.EVENTS = " + json.dumps(out, ensure_ascii=False, indent=2) + ";\n")
for e in out:
    print(e["date"], "|", e["location"], "|", e["title"], "|", len(e["images"]), "extra |", len(e["desc"]), "chars")
