"""Merge page pairs (dict.json) + record pairs (records.json) + reviewed manual
entries (overrides.json) into assets/js/i18n/translations.js."""
import json, os, re, sys
sys.stdout.reconfigure(encoding="utf-8")
HERE = os.path.dirname(os.path.abspath(sys.argv[0]))
OUT = sys.argv[1]

def norm(s): return re.sub(r"\s+", " ", s).strip()

pages = json.load(open(f"{HERE}/dict.json", encoding="utf-8"))
records = json.load(open(f"{HERE}/records.json", encoding="utf-8"))
over = json.load(open(f"{HERE}/overrides.json", encoding="utf-8")) if os.path.exists(f"{HERE}/overrides.json") else {}

# ==========================================================================
# CORRECTIONS of mistakes found in the live site's translations
# (approved by the client; applied last, so they survive every rebuild)
# ==========================================================================
# 1) Value rules: [lang index (0=FR, 1=AR), pattern, replacement, condition or None]
VALUE_FIXES = [
    # FR: "CO₂" lost its subscript 2 on the live site ("émissions mondiales de CO ,")
    (0, re.compile(r"\bCO\s+(?=[,.;:)])"), "CO₂", None),
    # FR: doubled emoji ("🌍 🌍 Réduction…", "🔬 🔬 Innovation…")
    (0, re.compile(r"([🌍♻🔬])\s*\1"), r"\1", None),
    # AR: Oran closes at 16:00 (EN/FR say 4:00 PM / 16:00; live AR said 16:30)
    (1, re.compile(r"08:00 - 16:30"), "08:00 - 16:00", None),
    # AR: the full hours line had no "Oran:" label before the first time range
    (1, re.compile(r"^(الأحد - الخميس: 08:00)"), r"وهران: \1", lambda v: "/ الجزائر العاصمة:" in v),
]
# 2) Key fixes: English key -> {lang index: corrected text}
MISSION_EN = ("Improve the performance and reliability of thermal systems through customized refractory solutions. "
              "Reduce energy consumption and CO₂ emissions in line with environmental standards and sustainability goals.")
KEY_FIXES = {
    "Home":   {1: "الرئيسية"},              # live AR used "بيت" (= "house")
    "← Home": {1: "← الرئيسية"},
    # AR Mission: the live site only had the 2nd sentence; 1st sentence added (NEW wording, review)
    MISSION_EN: {1: "تحسين أداء الأنظمة الحرارية وموثوقيتها من خلال حلول حرارية مُخصصة. "
                    "تقليل انبعاثات ثاني أكسيد الكربون بما يتوافق مع المعايير البيئية وأهداف الاستدامة."},
}

def correct(merged):
    n = 0
    for en, vals in merged.items():
        for col, pat, rep, cond in VALUE_FIXES:
            if cond is None or cond(vals[col]):
                new = pat.sub(rep, vals[col])
                if new != vals[col]: vals[col] = new; n += 1
        for col, txt in KEY_FIXES.get(en, {}).items():
            if vals[col] != txt: vals[col] = txt; n += 1
    return n

def build(sources, out, varname, title):
    merged = {}
    for src in sources:                      # later sources win (overrides last)
        for en, v in src.items():
            if en.startswith("_"): continue  # comments in overrides.json
            merged[norm(en)] = [v["fr"], v["ar"]]
    print("  corrections applied:", correct(merged))
    header = f"""/* ==========================================================================
   {title}
   Generated from the live refratechalgerie.com (?lang=fr|ar).
   Format: "English text": ["Français", "العربية"]  (keys = English, whitespace collapsed)
   ========================================================================== */
"""
    os.makedirs(os.path.dirname(out), exist_ok=True)
    with open(out, "w", encoding="utf-8") as f:
        f.write(header + f"window.{varname} = Object.assign(window.{varname} || {{}}, " + json.dumps(merged, ensure_ascii=False, indent=0) + ");\n")
    print(os.path.basename(out), "entries:", len(merged), "| KB:", os.path.getsize(out) // 1024)

build([pages, over], os.path.join(OUT, "translations.js"), "I18N_DICT", "TRANSLATIONS — shared page texts (all pages)")
build([records], os.path.join(OUT, "translations-data.js"), "I18N_DICT", "TRANSLATIONS — project & event records (projects.html, events.html only)")
