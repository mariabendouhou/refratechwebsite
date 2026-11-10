"""Build EN -> FR / AR translation pairs from the live refratechalgerie.com pages.

The live site renders the same templates for ?lang=en|fr|ar, so every text node
(and translatable attribute) sits at the same DOM path in all three versions.
We key texts by DOM path, then pair the English text with the FR/AR text at the
same path. Output: dict.json  { "<english>": {"fr": "...", "ar": "..."} }
plus a report of conflicts / unpaired paths.
"""
import html, json, re, sys, urllib.request
from html.parser import HTMLParser

sys.stdout.reconfigure(encoding="utf-8")
OUTDIR = sys.argv[1]
PAGES = ["index", "aboutus", "fields", "products&services", "projects", "events", "contactus"]
LANGS = ["en", "fr", "ar"]
H = {"User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Safari/537.36",
     "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8", "Accept-Language": "en-US,en;q=0.9"}
ATTRS = ("placeholder", "alt", "title", "aria-label")
VOID = {"area", "base", "br", "col", "embed", "hr", "img", "input", "link", "meta", "source", "track", "wbr"}


import os, time
CACHE = os.path.join(os.path.dirname(os.path.abspath(__file__)), "cache")
os.makedirs(CACHE, exist_ok=True)

def get(page, lang):
    """Fetch once, then reuse the cached copy (polite to the live server)."""
    fn = os.path.join(CACHE, re.sub(r"[^a-z]", "_", page) + f".{lang}.html")
    if os.path.exists(fn):
        return open(fn, encoding="utf-8").read()
    url = f"https://refratechalgerie.com/{page}?lang={lang}"
    for attempt in range(4):
        try:
            src = urllib.request.urlopen(urllib.request.Request(url, headers=H), timeout=40).read().decode("utf-8")
            open(fn, "w", encoding="utf-8").write(src)
            time.sleep(1.5)
            return src
        except Exception as e:
            print("  retry", page, lang, e); time.sleep(5 * (attempt + 1))
    raise SystemExit(f"failed: {url}")


def norm(s):
    return re.sub(r"\s+", " ", html.unescape(s)).strip()


class Walker(HTMLParser):
    """Collects {path: text} for text nodes and translatable attributes."""
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.stack = []          # [(tag, index)]
        self.counts = [{}]       # child counters per level
        self.items = {}
        self.skip = 0
        self.textidx = [0]
        self.classes = []
        self.raw = {}           # same keys as items, original line breaks kept

    def _in_record(self):
        """Inside a project/event card or modal: handled per record, not per text node."""
        return any(re.search(r"projet-card|projet-description|event-card|event-description|modal", c) for c in self.classes)

    def _path(self):
        return "/".join(f"{t}[{i}]" for t, i in self.stack)

    def handle_starttag(self, tag, attrs):
        c = self.counts[-1]; c[tag] = c.get(tag, 0) + 1
        a = dict(attrs)
        self.stack.append((tag, c[tag]))
        self.classes.append(a.get("class", "") or "")
        if tag == "meta" and a.get("name") == "description" and a.get("content"):
            self.items["meta:description"] = norm(a["content"])
        for k in ATTRS:
            if a.get(k) and norm(a[k]) and not self._in_record():
                self.items[self._path() + "@" + k] = norm(a[k])
        if tag in ("script", "style", "noscript", "svg"):
            self.skip += 1
        if tag in VOID:
            self.stack.pop(); self.classes.pop()
        else:
            self.counts.append({}); self.textidx.append(0)

    def handle_startendtag(self, tag, attrs):
        self.handle_starttag(tag, attrs)
        if tag not in VOID:  # self-closed non-void element
            self.handle_endtag(tag)

    def handle_endtag(self, tag):
        if tag in VOID:
            return
        # pop to the matching tag (tolerate sloppy HTML)
        for i in range(len(self.stack) - 1, -1, -1):
            if self.stack[i][0] == tag:
                if tag in ("script", "style", "noscript", "svg"):
                    self.skip = max(0, self.skip - 1)
                del self.stack[i:]
                del self.classes[i:]
                del self.counts[i + 1:]
                del self.textidx[i + 1:]
                break

    def handle_data(self, data):
        if self.skip or self._in_record():
            return
        t = norm(data)
        if not t or not re.search(r"[^\W\d_]", t):  # needs at least one letter
            return
        # join all direct text pieces of one element: a paragraph split by <br> or
        # by the translator still pairs as ONE unit across languages
        key = self._path() + "#text"
        self.items[key] = (self.items.get(key, "") + " " + t).strip()
        self.raw[key] = self.raw.get(key, "") + html.unescape(data)


def walk(src):
    w = Walker(); w.feed(src); return w.items, w.raw


LEAD = re.compile(r"^(?:[•‣●\-–—]|[🀀-🫿☀-➿]️?)\s*")

def variants(en, fr, ar):
    """Extra keys for the same translation: without a leading bullet/emoji,
    without a trailing required-field asterisk."""
    out = []
    if LEAD.match(en) and LEAD.match(fr) and LEAD.match(ar):
        out.append((LEAD.sub("", en), LEAD.sub("", fr), LEAD.sub("", ar)))
    if en.endswith(" *") and fr.endswith("*") and ar.endswith("*"):
        out.append((en[:-2].strip(), fr.rstrip("* ").strip(), ar.rstrip("* ").strip()))
    return out

def pieces(raw, sep):
    return [norm(x) for x in re.split(sep, raw) if norm(x)]


pairs, conflicts, unpaired, suspicious = {}, [], [], []
sub = {}   # derived pairs (paragraphs, lines, variants); never override a whole-block pair
title_pairs = {}
for page in PAGES:
    docs, raws = {}, {}
    for lang in LANGS:
        src = get(page, lang)
        docs[lang], raws[lang] = walk(src)
        t = re.search(r"<title>(.*?)</title>", src, re.S)
        docs[lang]["title"] = norm(t.group(1)) if t else ""
    en = docs["en"]
    n_ok = 0
    for path, etext in en.items():
        fr, ar = docs["fr"].get(path), docs["ar"].get(path)
        if fr is None or ar is None:
            unpaired.append((page, path, etext)); continue
        # sub-pairs: paragraph by paragraph, then line by line (only if counts match)
        r = {l: raws[l].get(path, "") for l in LANGS}
        for sep in (r"\n\s*\n", r"\n"):
            parts = {l: pieces(r[l], sep) for l in LANGS}
            if len(parts["en"]) > 1 and len(parts["en"]) == len(parts["fr"]) == len(parts["ar"]):
                for e2, f2, a2 in zip(parts["en"], parts["fr"], parts["ar"]):
                    for k, fv, av in [(e2, f2, a2)] + variants(e2, f2, a2):
                        sub.setdefault(k, {"fr": fv, "ar": av})
        for k, fv, av in variants(etext, fr, ar):
            sub.setdefault(k, {"fr": fv, "ar": av})
        if len(etext) > 25 and not (0.6 < len(fr) / len(etext) < 2.0 and 0.4 < len(ar) / len(etext) < 1.8):
            suspicious.append((page, path, etext, fr, ar)); continue
        prev = pairs.get(etext)
        entry = {"fr": fr, "ar": ar}
        if prev and prev != entry:
            conflicts.append((page, etext, prev, entry)); continue
        pairs[etext] = entry; n_ok += 1
    print(f"{page:20s} en={len(en):4d} fr={len(docs['fr']):4d} ar={len(docs['ar']):4d} paired={n_ok}")

for k, v in sub.items():
    pairs.setdefault(k, v)
with open(f"{OUTDIR}/dict.json", "w", encoding="utf-8") as f:
    json.dump(pairs, f, ensure_ascii=False, indent=1)
with open(f"{OUTDIR}/report.txt", "w", encoding="utf-8") as f:
    f.write(f"PAIRS: {len(pairs)}\n\nCONFLICTS ({len(conflicts)}):\n")
    for c in conflicts: f.write(json.dumps(c, ensure_ascii=False) + "\n")
    f.write(f"\nSUSPICIOUS LENGTH RATIO ({len(suspicious)}):\n")
    for u in suspicious: f.write(json.dumps(u, ensure_ascii=False) + "\n")
    f.write(f"\nUNPAIRED EN PATHS ({len(unpaired)}):\n")
    for u in unpaired: f.write(json.dumps(u, ensure_ascii=False) + "\n")
print("pairs:", len(pairs), "conflicts:", len(conflicts), "suspicious:", len(suspicious), "unpaired:", len(unpaired))
