"""Write overrides.json:
  1. MANUAL  — reviewed decisions on flagged live pairs (kept from before)
  2. DERIVED — texts the redesign splits differently; FR/AR are cut from the
               live translations at the same points (no new wording)
  3. NEW     — interface wording that does not exist on the live site
               (screen-reader labels, filters, form messages). Written here,
               must be reviewed by the client. Also exported to new_wording.json.
"""
import json, os, re, sys
sys.stdout.reconfigure(encoding="utf-8")
HERE = os.path.dirname(os.path.abspath(sys.argv[0]))
d = json.load(open(f"{HERE}/dict.json", encoding="utf-8"))
over = json.load(open(f"{HERE}/overrides.json", encoding="utf-8"))
manual = {k: v for k, v in over.items() if k == "_note" or k in (
    [k for k in over if k.startswith(("At REFRATECH, every project", "We provide free training", "Improve the performance"))])}

def get(k):
    if k not in d: raise SystemExit("missing live key: " + k)
    return d[k]

derived = {}
def put(en, fr, ar): derived[en] = {"fr": fr, "ar": ar}

# Home H1 is split for the red accent: "Welcome to" + "Refratech"
w = get("Welcome to Refratech")
put("Welcome to", w["fr"].rsplit(" ", 1)[0], w["ar"].rsplit(" ", 1)[0])
put("Refratech", w["fr"].rsplit(" ", 1)[1], w["ar"].rsplit(" ", 1)[1])

# CO2 text: one block on the live site, 4 paragraphs here (split before each emoji)
co = next(k for k in d if k.startswith("At REFRATECH SPA, environmental responsibility") and "🔬" in k)
def split(s):
    """Split before each emoji; a lone emoji (the live FR text doubles some) is
    kept verbatim by merging it into the paragraph that follows."""
    out, carry = [], ""
    for x in re.split(r"\s*(?=[🌍♻🔬])", s):
        x = x.strip()
        if not x: continue
        if re.fullmatch(r"[🌍♻🔬]️?", x): carry += x + " "; continue
        out.append(carry + x); carry = ""
    return out
e, f, a = split(co), split(d[co]["fr"]), split(d[co]["ar"])
assert len(e) == len(f) == len(a) == 4, (len(e), len(f), len(a))
for x, y, z in zip(e, f, a): put(x, y, z)

# Contact: business hours shown per city ("<strong>Oran:</strong> Sunday …")
h = get("Oran: Sunday - Thursday: 8:00 AM - 4:00 PM / Algiers: Sunday - Thursday: 9:00 AM - 5:00 PM")
fr1, fr2 = h["fr"].split(" / "); ar1, ar2 = h["ar"].split(" / ")
lab = lambda s: s.split(": ", 1)       # "Oran: Dimanche - Jeudi: …" -> ["Oran", "Dimanche - Jeudi: …"]
put("Oran:", lab(fr1)[0] + ":", "وهران:")            # AR live line has no city label; "وهران" as written in the live AR address
put("Sunday - Thursday: 8:00 AM - 4:00 PM", lab(fr1)[1], ar1)   # NB live AR says 16:30
put("Algiers:", lab(fr2)[0] + ":", lab(ar2)[0] + ":")
put("Sunday - Thursday: 9:00 AM - 5:00 PM", lab(fr2)[1], lab(ar2)[1])

# Contact: map cards show "label" and "address" separately
hq = get("Headquarters in Oran: Hai Ibn Rochd, Avenue des Falaise, Bordj B Bahia Center, Lot No. 112, 6th Floor, Oran")
put("Headquarters in Oran", hq["fr"].split(": ", 1)[0], "وهران")   # AR live address has no label
put("Hai Ibn Rochd, Avenue des Falaise, Bordj B Bahia Center, Lot No. 112, 6th Floor, Oran", hq["fr"].split(": ", 1)[1], hq["ar"])
an = get("Annex Algiers : Petit Staoueli, Group 687, 3rd Floor, Dely Ibrahim")
put("Annex Algiers", an["fr"].split(" : ", 1)[0], an["ar"].split(" : ", 1)[0])
put("Petit Staoueli, Group 687, 3rd Floor, Dely Ibrahim", an["fr"].split(" : ", 1)[1], an["ar"].split(" : ", 1)[1])
put("Map — Headquarters in Oran", "Carte — " + derived["Headquarters in Oran"]["fr"], "خريطة — " + derived["Headquarters in Oran"]["ar"])
put("Map — Annex Algiers", "Carte — " + derived["Annex Algiers"]["fr"], "خريطة — " + derived["Annex Algiers"]["ar"])

# Home kiln cutaway captions = FIRST SENTENCE of existing live paragraphs (same cut in each language)
def first_sentence(s):
    m = re.match(r"(.+?[.!؟])(\s|$)", s)
    if not m: raise SystemExit("no sentence end in: " + s[:60])
    return m.group(1)
for start in ("Rotary kilns play a central role", "Refractory ceramic fibers (RCF)",
              "Our company provides high-quality refractory concrete solutions",
              "Installing refractory bricks requires", "At REFRATECH SPA, environmental responsibility"):
    k = min((k for k in d if k.startswith(start)), key=len)
    put(first_sentence(k), first_sentence(d[k]["fr"]), first_sentence(d[k]["ar"]))

# Brand / proper names: identical in every language (keeps the missing-text report clean)
for name in ("REFRATECH", "SelectUSA Investment Summit"):
    put(name, name, name)

# NEW wording (not on the live site) — client review needed
NEW = {
    "Skip to content": ("Aller au contenu", "الانتقال إلى المحتوى"),
    "Careers": ("Carrières", "التوظيف"),
    "Submit Your CV": ("Déposer votre CV", "أودِع سيرتك الذاتية"),
    "REFRATECH — Home": ("REFRATECH — Accueil", "REFRATECH — الصفحة الرئيسية"),
    "ISO certifications": ("Certifications ISO", "شهادات الأيزو"),
    "ISO certificate": ("Certificat ISO", "شهادة الأيزو"),
    "Open menu": ("Ouvrir le menu", "فتح القائمة"),
    "Close menu": ("Fermer le menu", "إغلاق القائمة"),
    "Menu": ("Menu", "القائمة"),
    "Main": ("Navigation principale", "التنقل الرئيسي"),
    "Mobile": ("Navigation mobile", "تنقل الهاتف"),
    "Footer": ("Pied de page", "تذييل الصفحة"),
    "Breadcrumb": ("Fil d'Ariane", "مسار التنقل"),
    "Close": ("Fermer", "إغلاق"),
    "Slides": ("Diaporama", "الشرائح"),
    "Partners": ("Partenaires", "الشركاء"),
    "Contact": ("Contact", "اتصل بنا"),
    "All": ("Tous", "الكل"),
    "Filter projects by sector": ("Filtrer les projets par secteur", "تصفية المشاريع حسب القطاع"),
    "Filter events by year": ("Filtrer les événements par année", "تصفية الفعاليات حسب السنة"),
    "Previous photo": ("Photo précédente", "الصورة السابقة"),
    "Next photo": ("Photo suivante", "الصورة التالية"),
    "Logo": ("Logo", "الشعار"),
    "Key points": ("Points clés", "النقاط الرئيسية"),                  # Home "Our Solutions" explorer panel
    "Image placeholder": ("Image à fournir", "صورة مؤقتة"),
    "Refractory Concrete photo needed": ("Photo Béton réfractaire à fournir", "صورة الخرسانة الحرارية مطلوبة"),
    "Steel Industry photo needed": ("Photo Sidérurgie à fournir", "صورة صناعة الصلب مطلوبة"),
    "Divers industries photo needed": ("Photo Industries diverses à fournir", "صورة الصناعات المتنوعة مطلوبة"),
    # Home hero headline (2026 redesign). The Arabic is the client-supplied wording; EN/FR written for it.
    "Thermal & Industrial Solutions": ("Solutions thermiques et industrielles", "حلول حرارية وصناعية"),
    "to International Standards": ("aux normes internationales", "بمعايير عالمية"),
    # Footer (2026 redesign): short description, column title, tagline, copyright without the developer credit
    "REFRATECH SPA designs and delivers refractory products, systems and thermal solutions for cement plants, the steel industry, oil & gas and other demanding industries, from technical study to installation and maintenance.": (
        "REFRATECH SPA conçoit et fournit des produits, systèmes et solutions réfractaires et thermiques pour les cimenteries, la sidérurgie, le pétrole et gaz et les autres industries exigeantes, de l'étude technique à l'installation et à la maintenance.",
        "تصمّم REFRATECH SPA وتوفّر منتجات وأنظمة وحلولاً حرارية ومقاومة للحرارة لمصانع الإسمنت وصناعة الصلب والنفط والغاز وغيرها من الصناعات الأكثر تطلباً، من الدراسة التقنية إلى التركيب والصيانة."),
    "Quick Links": ("Liens rapides", "روابط سريعة"),
    "Together towards a more sustainable industry": ("Ensemble vers une industrie plus durable", "معاً نحو صناعة أكثر استدامة"),
    "© 2026 REFRATECH SPA. All rights reserved.": ("© 2026 REFRATECH SPA. Tous droits réservés.", "© 2026 REFRATECH SPA. جميع الحقوق محفوظة."),
    "LinkedIn": ("LinkedIn", "لينكدإن"),
    "Facebook": ("Facebook", "فيسبوك"),
    "YouTube": ("YouTube", "يوتيوب"),
    "Instagram": ("Instagram", "إنستغرام"),
    "TikTok": ("TikTok", "تيك توك"),
    # contact form messages (assets/js/pages/contact.js -> MSG)
    "This field is required.": ("Ce champ est obligatoire.", "هذا الحقل مطلوب."),
    "Please enter a valid email address.": ("Veuillez saisir une adresse e-mail valide.", "يرجى إدخال بريد إلكتروني صالح."),
    "Please enter a valid phone number.": ("Veuillez saisir un numéro de téléphone valide.", "يرجى إدخال رقم هاتف صالح."),
    "Thank you! Your message has been sent.": ("Merci ! Votre message a bien été envoyé.", "شكرًا لك! تم إرسال رسالتك."),
    "Sending failed. Please try again or contact us by e-mail.": ("L'envoi a échoué. Veuillez réessayer ou nous contacter par e-mail.", "فشل الإرسال. يرجى المحاولة مرة أخرى أو التواصل معنا عبر البريد الإلكتروني."),
}
new = {k: {"fr": f, "ar": a} for k, (f, a) in NEW.items()}

out = {**manual, **derived, **new}
json.dump(out, open(f"{HERE}/overrides.json", "w", encoding="utf-8"), ensure_ascii=False, indent=1)
json.dump(new, open(f"{HERE}/new_wording.json", "w", encoding="utf-8"), ensure_ascii=False, indent=1)
print("manual", len(manual) - 1, "| derived", len(derived), "| new", len(new))
for k in ("Welcome to", "Refratech", "Oran:", "Sunday - Thursday: 8:00 AM - 4:00 PM", "Headquarters in Oran", "Annex Algiers"):
    print(f"  {k!r:45} FR {derived[k]['fr']!r:40} AR {derived[k]['ar']!r}")
