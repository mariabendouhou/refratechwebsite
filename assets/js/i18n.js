/* ==========================================================================
   REFRATECH — LANGUAGE ENGINE (EN / FR / AR)
   - Language = ?lang=… in the URL, else the last choice (localStorage), else EN.
   - Sets <html lang dir> (Arabic = RTL; the CSS uses logical properties).
   - Translates the page by replacing English texts with entries from
     window.I18N_DICT (assets/js/i18n/translations*.js, generated from the live
     site). Text nodes + alt/title/placeholder/aria-label + <title>/<meta>.
   - A MutationObserver also translates content rendered later by JS
     (projects, events, dialogs), so renderers can keep writing English.
   - window.t("English") returns the translation for JS-built strings.
   - Add ?i18n-debug to the URL to log texts that have no translation.
   Load order: translations*.js → layout.js → i18n.js → page scripts → main.js
   ========================================================================== */
(() => {
  const LANGS = { en: { dir: "ltr", col: -1 }, fr: { dir: "ltr", col: 0 }, ar: { dir: "rtl", col: 1 } };
  const params = new URLSearchParams(location.search);
  let lang = params.get("lang") || localStorage.getItem("rt-lang") || "en";
  if (!LANGS[lang]) lang = "en";
  localStorage.setItem("rt-lang", lang);

  const root = document.documentElement;
  root.lang = lang;
  root.dir = LANGS[lang].dir;
  window.RT_LANG = lang;

  const dict = window.I18N_DICT || {};
  const col = LANGS[lang].col;
  const norm = s => s.replace(/\s+/g, " ").trim();
  const lower = {};                                   // case-insensitive fallback (e.g. "INDUSTRIES" vs "Industries")
  const known = new Set();                            // texts already in the target language (e.g. copied from a translated card)
  for (const k in dict) { lower[k.toLowerCase()] = dict[k]; if (col >= 0) known.add(norm(dict[k][col])); }

  /* Labels with a number in them (built by JS). NEW wording — see README. */
  const PATTERNS = [
    [/^(\d+) photos?$/, ["$1 photos", "$1 صور"]],
    [/^Photo (\d+)$/,   ["Photo $1", "صورة $1"]],
    [/^Slide (\d+)$/,   ["Diapositive $1", "الشريحة $1"]],
  ];

  const missing = new Set();
  const lookup = en => {
    const k = norm(en);
    if (!k) return null;
    const hit = dict[k] || lower[k.toLowerCase()];
    if (hit) return hit[col];
    for (const [re, tr] of PATTERNS) if (re.test(k)) return k.replace(re, tr[col]);
    if (known.has(k)) return null;                    // already translated: nothing to do, not "missing"
    // "Label:" ↔ "Label" (a label may carry a colon on one side only)
    const colon = lang === "fr" ? " :" : ":";
    if (k.endsWith(":")) {
      const base = k.slice(0, -1).trim();
      const h = dict[base] || lower[base.toLowerCase()];
      if (h) return h[col] + colon;
    } else {
      const h = dict[k + ":"] || lower[(k + ":").toLowerCase()];
      if (h) return h[col].replace(/\s*:\s*$/, "");
    }
    if (/[A-Za-z]{2}/.test(k)) missing.add(k);
    return null;
  };

  /* Public helper for strings built in JS */
  window.t = en => (col < 0 ? en : lookup(en) ?? en);

  if (col < 0) return; // English: nothing to translate

  const SKIP = new Set(["SCRIPT", "STYLE", "NOSCRIPT", "TEXTAREA", "CODE"]);
  const ATTRS = ["alt", "title", "placeholder", "aria-label"];
  const written = new WeakMap();                       // node -> value we wrote (ignore our own mutations)

  const translateText = node => {
    if (written.get(node) === node.nodeValue) return;
    const p = node.parentElement;
    if (!p || SKIP.has(p.tagName) || p.closest("[translate='no']")) return;
    const raw = node.nodeValue;
    if (!raw || !raw.trim()) return;
    const tr = lookup(raw);
    if (tr != null) {
      // keep surrounding spaces so inline layout ("<strong>Oran:</strong> Sunday…") stays intact
      const lead = raw.match(/^\s*/)[0], trail = raw.match(/\s*$/)[0];
      node.nodeValue = lead + tr + trail;
      written.set(node, node.nodeValue);
    }
  };
  const writtenAttr = new WeakMap();                   // element -> { attr: value we wrote }
  const translateAttrs = el => {
    if (!el.getAttribute || el.closest("[translate='no']")) return;
    const mine = writtenAttr.get(el) || {};
    for (const a of ATTRS) {
      const v = el.getAttribute(a);
      if (v && v.trim() && mine[a] !== v) {
        const tr = lookup(v);
        if (tr != null) { mine[a] = tr; writtenAttr.set(el, mine); el.setAttribute(a, tr); }
      }
    }
  };
  const translateTree = rootNode => {
    if (rootNode.nodeType === 3) { translateText(rootNode); return; }
    if (rootNode.nodeType !== 1 || SKIP.has(rootNode.tagName)) return;
    translateAttrs(rootNode);
    rootNode.querySelectorAll("*").forEach(translateAttrs);
    const walker = document.createTreeWalker(rootNode, NodeFilter.SHOW_TEXT);
    let n; while ((n = walker.nextNode())) translateText(n);
  };

  // <title> and meta description
  const tt = lookup(document.title); if (tt) document.title = tt;
  const md = document.querySelector('meta[name="description"]');
  if (md) { const tr = lookup(md.content); if (tr) md.content = tr; }

  translateTree(document.body);

  // Content rendered or changed later (projects/events grids, dialogs, form messages)
  new MutationObserver(muts => {
    for (const m of muts) {
      if (m.type === "characterData") translateText(m.target);
      else if (m.type === "attributes") translateAttrs(m.target);
      else m.addedNodes.forEach(translateTree);
    }
  }).observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATTRS });

  if (params.has("i18n-debug")) {
    window.addEventListener("load", () => setTimeout(() => console.log("[i18n] missing (" + missing.size + "):\n" + [...missing].join("\n")), 1500));
  }
  window.__i18nMissing = missing;
})();
