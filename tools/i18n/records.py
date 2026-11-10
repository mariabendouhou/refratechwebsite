"""Pair project and event RECORDS across languages (whole card at a time) using
the cached live pages, and emit EN -> FR/AR pairs for their texts.
Reuses the parsers from the earlier extractor scripts (exec with RAW injected)."""
import json, os, re, sys
sys.stdout.reconfigure(encoding="utf-8")
HERE = os.path.dirname(os.path.abspath(sys.argv[0]))
TMP = HERE  # extractor scripts live next to this file


def load_parser(script, raw):
    src = open(os.path.join(TMP, script), encoding="utf-8").read()
    src = re.sub(r"^raw = urllib.*$", "raw = RAW", src, flags=re.M)
    src = src[: src.index("header = ")]  # stop before writing files
    g = {"RAW": raw, "__name__": "x"}
    sys_argv = sys.argv; sys.argv = ["x", "unused"]
    try:
        exec(src, g)
    finally:
        sys.argv = sys_argv
    return g


def norm(s):
    return re.sub(r"\s+", " ", s).strip()


pairs, problems = {}, []

def add(en, fr, ar, where):
    if not en: return
    k = norm(en)
    if fr == en and ar == en: return
    prev = pairs.get(k)
    entry = {"fr": fr, "ar": ar}
    if prev and prev != entry:
        problems.append(("conflict", where, k[:60])); return
    pairs[k] = entry

# ---------- projects ----------
P = {l: load_parser("extract_projects.py", open(f"{HERE}/cache/projects.{l}.html", encoding="utf-8").read())["p"].sectors for l in ("en", "fr", "ar")}
for si, sec in enumerate(P["en"]):
    fr_s, ar_s = P["fr"][si], P["ar"][si]
    add(sec["title"], fr_s["title"], ar_s["title"], f"sector {sec['id']}")
    if not (len(sec["projects"]) == len(fr_s["projects"]) == len(ar_s["projects"])):
        problems.append(("count", sec["id"])); continue
    for i, pr in enumerate(sec["projects"]):
        f, a = fr_s["projects"][i], ar_s["projects"][i]
        if not (pr["logo"] == f["logo"] == a["logo"]):          # same card in every language?
            problems.append(("logo-mismatch", sec["id"], i, pr["name"][:40])); continue
        add(pr["name"], f["name"], a["name"], f"{sec['id']}#{i} name")
        add(pr["desc"], f["desc"], a["desc"], f"{sec['id']}#{i} desc")

# ---------- events ----------
E = {}
for l in ("en", "fr", "ar"):
    g = load_parser("extract_events.py", open(f"{HERE}/cache/events.{l}.html", encoding="utf-8").read())
    E[l] = [{"title": e["title"], "meta": e["meta"], "image": e["image"], "desc": e["desc"]} for e in g["p"].events]
if not (len(E["en"]) == len(E["fr"]) == len(E["ar"])):
    problems.append(("event-count",))
for i, e in enumerate(E["en"]):
    f, a = E["fr"][i], E["ar"][i]
    if not (e["image"] == f["image"] == a["image"]):
        problems.append(("event-image-mismatch", i, e["title"])); continue
    d_en, _, loc_en = e["meta"].partition(" - ")
    d_fr, _, loc_fr = f["meta"].partition(" - ")
    d_ar, _, loc_ar = a["meta"].partition(" - ")
    if not (d_en == d_fr == d_ar):
        problems.append(("event-date-mismatch", i, d_en, d_fr, d_ar))
    add(e["title"], f["title"], a["title"], f"event {i} title")
    add(loc_en.strip(), loc_fr.strip(), loc_ar.strip(), f"event {i} location")
    add(e["desc"], f["desc"], a["desc"], f"event {i} desc")

json.dump(pairs, open(f"{HERE}/records.json", "w", encoding="utf-8"), ensure_ascii=False, indent=1)
print("record pairs:", len(pairs))
print("problems:", problems)
# a few samples
for k in list(pairs)[:3] + [k for k in pairs if len(k) < 30][:12]:
    print(" ", k[:50], "|", pairs[k]["fr"][:50], "|", pairs[k]["ar"][:40])
