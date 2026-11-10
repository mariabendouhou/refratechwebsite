"""Arabic catalogue — texts that do NOT exist in Arabic on the site or in the
Refratech catalogue data. Everything here is NEW ARABIC WORDING written for the
Arabic catalogue (translated from the English catalogue) and MUST be reviewed by
a native speaker before publication. All other Arabic text is taken from the
site translations and the catalogue data by build.py.
"""

# ---------- page texts translated from the English catalogue ----------
NEW = {
    "catalogue": "الكتالوج",
    "tagline": "شريككم في حلول درجات الحرارة العالية",            # WE ARE YOUR PARTNER FOR HIGH TEMPERATURE SOLUTIONS
    "intro": "مقدمة",                                              # INTRODUCTION
    "iso": "شهاداتنا ISO",                                        # NOS CERTIFICATS ISO
    "iso_note": "أنظمة إدارة معتمدة للجودة والبيئة والصحة والسلامة المهنية والطاقة.",
    "offer": "ما نقدمه",                                           # Our Offer (About page list title)
    "training": "الدورات التدريبية",                              # TRAINING COURSES
    "training_p1": "تحرص ريفراتيك على التكوين المستمر لموظفيها في تقنيات تركيب المواد المقاومة للحرارة والإجراءات التشغيلية وأفضل الممارسات الصناعية، لضمان عمليات آمنة وفعالة وعالية الجودة.",
    "training_p2": "تستند برامجنا التدريبية إلى معايير معترف بها دولياً، منها:",
    "training_reports": "بالإضافة إلى التقارير الفنية:",
    "training_p3": "ويضمن هذا الالتزام الامتثال التام للمتطلبات الدولية، مع تقديم حلول حرارية موثوقة وعالية الأداء لأكثر البيئات الصناعية تطلباً.",
    "sectors": "قطاعات النشاط",                                     # BUSINESS SECTORS
    "sector_word": "قطاع",
    "gypsum_text": "تُعدّ البطانات المقاومة للحرارة أساسية في صناعة الجبس، إذ تحمي المعدات من درجات الحرارة المرتفعة والإجهاد الحراري، مع تحسين كفاءة استخدام الطاقة. كما تساهم في ضمان سلامة العمليات وإطالة عمر المعدات ودعم عمليات إنتاج موثوقة وفعالة.",
    "others_lead": "تشمل مجالات خبرة ريفراتيك:",
    "others_list": ["الألمنيوم", "الجلفنة", "الكابلات", "الهندسة المدنية وإنتاج الطوب", "المسابك", "البطاريات", "المحارق", "السيراميك"],
    "others_tail": "لا سيما في مجالات التركيب والصيانة الصناعية.",
    "certificate": "شهادة حسن التنفيذ",                              # same wording as the catalogue data
    "references": "مراجعنا",
    "contact": "تواصلوا معنا",
    "website": "الموقع الإلكتروني",
    "phone": "الهاتف",
    "whatsapp": "واتساب",
    "email": "البريد الإلكتروني",
    "head_sales": "رئيسة قسم المبيعات والتسويق",                  # HEAD OF SALES & MARKETING DEPARTMENT
    "ceo": "الرئيس التنفيذي",                                     # CHIEF EXECUTIVE OFFICER
    "interventions": {1: "تدخل واحد", 2: "تدخلان"},               # 3–10: "N تدخلات", 11+: "N تدخلاً"
    # viewer
    "ui_prev": "الصفحة السابقة", "ui_next": "الصفحة التالية", "ui_first": "الصفحة الأولى", "ui_last": "الصفحة الأخيرة",
    "ui_pages": "الصفحات", "ui_full": "ملء الشاشة", "ui_print": "تنزيل الكتالوج PDF", "ui_site": "العودة إلى الموقع",
    "ui_close": "إغلاق", "ui_page": "صفحة", "ui_of": "من", "ui_hint": "اسحب زاوية الصفحة أو استعمل الأسهم لتقليب الصفحات",
    "ui_title": "كتالوج ريفراتيك 2026 — النسخة العربية",
}

# ---------- client "works" texts: French only in the catalogue data -> Arabic ----------
SUPPLY_CONCRETE = "توريد الخرسانة المقاومة للحرارة."
SUPPLY_MATERIALS = "توريد المواد المقاومة للحرارة."
SUPPLY_PRODUCTS = "توريد المنتجات المقاومة للحرارة."
PREHEATER = ("توريد المواد المقاومة للحرارة. تركيب البطانات المقاومة للحرارة وصيانتها. أعمال الصيانة الميكانيكية. "
             "إصلاح برج التسخين المسبق، بما في ذلك صندوق الدخان (Smoke Box) والسيكلونات والقنوات والمبرّد (Cooler) وغيرها من المعدات المرتبطة.")
CRACKED = ("إصلاح الألواح المقاومة للحرارة المتشققة: الفحص والتقييم، هدم الخرسانة في المناطق المتضررة، تنظيف الغلاف المعدني والمثبتات، "
           "تركيب الألياف السيراميكية، صب الخرسانة المقاومة للحرارة ورجّها.")
STUDY_SET = "توريد المواد المقاومة للحرارة. تركيب البطانات المقاومة للحرارة. الدراسة والتصميم."

WORKS_AR = {
    "gica": "توريد خرسانة مقاومة للحرارة عالية المحتوى من الألومينا. صيانة النفق وقاع الصومعة رقم 01 بمصنع إسمنت الشلف.",
    "gica-sme": "توريد الخرسانة المقاومة للحرارة. توفير عمالة مؤهلة لمصنع إسمنت الشلف «ECDE».",
    "gica-scibs": CRACKED,
    "gica-ecde": "أعمال الخرسانة. تقويم المعدات وإعادة محاذاتها. أعمال الإصلاح. أعمال الصيانة الميكانيكية.",
    "gica-saida": SUPPLY_CONCRETE,
    "gica-zahana": PREHEATER,
    "gica-tebessa": SUPPLY_CONCRETE,
    "gica-ain-kbira": PREHEATER,
    "gica-ain-touta": SUPPLY_CONCRETE,
    "gica-bechar": "توريد الخرسانة المقاومة للحرارة. تركيب البطانات المقاومة للحرارة وصيانتها.",
    "gica-meftah": SUPPLY_CONCRETE,
    "gica-adrar": SUPPLY_MATERIALS,
    "biskria-ciment": "الصيانة الميكانيكية. الأعمال بالحبال (أعمال الوصول بالحبال).",
    "lafargeholcim-oggaz": ("صب الخرسانة المقاومة للحرارة في قوالب مع الرجّ، والرشّ (Gunning) لسقف الغطاء الحراري وجدرانه الجانبية. "
                            "تنفيذ البناء بالطوب المقاوم للحرارة للفرن الدوّار للإسمنت الرمادي."),
    "lafargeholcim-cilas": ("صب الخرسانة المقاومة للحرارة ورجّها على السطح الدائري لحلقة مقدمة الفرن (Nose Ring). "
                            "تركيب طوب مقاوم للحرارة مُشكَّل مع ألواح تثبيت، بتركيب عرضي وتركيب مستقيم. "
                            "تركيب طوب AGC المقاوم للحرارة بملاط حراري في منطقة الحرق بالفرن الدوّار."),
    "lafargeholcim-msila": ("صب الخرسانة المقاومة للحرارة ورجّها للغطاء الحراري (Heating Hood). البناء بالطوب المقاوم للحرارة للفرن الدوّار على طول 46 متراً. "
                            "بطانات مقاومة للحرارة للمنزلق (Slide) ولمخروط مدخل الفرن الدوّار."),
    "amouda-ciment": "أعمال البطانات المقاومة للحرارة. تصنيع وتركيب الأحزمة الناقلة. أعمال الصيانة الميكانيكية.",
    "amouda-engineering": "تركيب أحزمة ناقلة وخطّين لآلات الترصيص. أعمال التبطين الحراري والبناء بالطوب وصب الخرسانة أثناء توقفات الفرن.",
    "sonatrach-gp1z": SUPPLY_CONCRETE,
    "sonatrach-gp2z": ("تصميم وإنجاز البطانات المقاومة للحرارة. تركيب الخرسانة المقاومة للحرارة وتنفيذها. "
                       "إصلاح الغلايات الصناعية وإعادة تأهيلها. أعمال صيانة البطانات المقاومة للحرارة."),
    "sonatrach-raffinerie-alger": "أعمال إصلاح البطانات المقاومة للحرارة للمُجدِّد 530-R-002 بوحدة RFCC.",
    "sonatrach-raffinerie-adrar": SUPPLY_CONCRETE,
    "sorfert": CRACKED,
    "petrofac": ("إصلاح الألواح المقاومة للحرارة المتشققة. تجفيف مُتحكَّم به للخرسانة المقاومة للحرارة باستخدام الحرّاقات والمزدوجات الحرارية ومقاييس الحرارة، "
                 "مع متابعة منحنى التسخين."),
    "bonatti": "خدمات صيانة وإصلاح البطانات المقاومة للحرارة للمحرقة 141A-H-101.",
    "gcb": "تجديد أرضية فرن زيت بوحدة الفصل والكربنة بتركيب ثلاث طبقات من المواد المقاومة للحرارة. تجفيف مُتحكَّم به للبطانة المقاومة للحرارة.",
    "knauf": "الدراسة والتوريد. تركيب الخرسانة المقاومة للحرارة. أعمال الصيانة. التركيب الكامل لخط إنتاج.",
    "gyplac": SUPPLY_CONCRETE,
    "colpa": "توريد الخرسانة المقاومة للحرارة، المرجع TIX 84.",
    "taouab": "إعادة التأهيل الكامل للفرن.",
    "midrex": ("إصلاح واستبدال البناء بالطوب المقاوم للحرارة في مناطق النقاط الساخنة على مستوى فوهات الفرن. "
               "إغلاق فتحات الدخول ومعالجة الشقوق والفواصل."),
    "tosyali-algerie": "إصلاح البطانات المقاومة للحرارة لفرن المغرفة DRI والقناة ومعدات وحدة DRI. تدخلات صيانة حرارية أثناء التوقفات التقنية.",
    "metal-sider": ("أعمال التبطين الحراري والبطانات المقاومة للحرارة لأفران إنتاج الأمونياك واليوريا: صبّ تحت الرجّ ورشّ (Gunning) "
                    "للوصلات المرنة للمُصلِح 203B001/203B203، والمُسخِّن الفائق REAM 203E002، ومبرّد غاز العملية 203E001."),
    "algerian-qatari-steel": ("توريد الخرسانة المقاومة للحرارة. إصلاح البطانات المقاومة للحرارة للفرن العمودي وقناة وحدة DRI. "
                              "الصيانة الحرارية لمعدات وحدة DRI."),
    "fondal": SUPPLY_CONCRETE,
    "algexpan": SUPPLY_CONCRETE,
    "ecferal": SUPPLY_CONCRETE,
    "eurl-lamino": SUPPLY_PRODUCTS,
    "greensky": "توريد المواد المقاومة للحرارة. تركيب البطانات المقاومة للحرارة وصيانتها. الدراسة والتصميم.",
    "scomeq": "توفير العمالة لأعمال الصيانة. توريد المواد المقاومة للحرارة.",
    "eppm": STUDY_SET,
    "galvatube": "صيانة وإصلاح أفران مختلفة. توريد وإصلاح البطانات المقاومة للحرارة للأفران وأحواض الزنك.",
    "oce-cablerie": SUPPLY_CONCRETE,
    "cma": ("التبطين الحراري للأفران (التصليد بالكربنة، السباكة). تعديل البطانات المقاومة للحرارة. "
            "توريد الخرسانة المقاومة للحرارة. الدراسة والتصميم."),
    "aby-industries": STUDY_SET,
    "handassa-afric": SUPPLY_PRODUCTS,
    "teknobrik": ("توريد المواد المقاومة للحرارة. صيانة البطانات المقاومة للحرارة. تركيب البطانات المقاومة للحرارة. "
                  "الدراسة والتصميم."),
    "mondial-four-algerie": SUPPLY_PRODUCTS,
    "ntd-algerie": SUPPLY_CONCRETE,
}

# ---------- number of interventions, as printed in the English catalogue ----------
# Only clients shown on ONE page with a readable count. Clients split over
# several pages (Fertial, Amouda, Knauf) or without a count are left out.
INTERVENTIONS = {
    # oil & gas
    "sonatrach-gp1z": 2, "sonatrach-gp2z": 2, "sonatrach-raffinerie-alger": 2, "sonatrach-raffinerie-adrar": 6,
    "sorfert": 5, "aoa-el-omania-lil-asmida": 2, "stagma": 1, "petrofac": 2, "gcb": 1, "bonatti": 1,
    # cement
    "fives-fcb": 1, "gica-sme": 12, "gica-scibs": 2, "gica-ecde": 6, "gica-saida": 2, "gica-zahana": 4,
    "gica-tebessa": 2, "gica-ain-kbira": 2, "gica-ain-touta": 2, "gica-bechar": 4, "gica-meftah": 2, "gica-adrar": 1,
    "lafargeholcim-cilas": 1, "lafargeholcim-oggaz": 3, "lafargeholcim-msila": 2, "biskria-ciment": 2, "cimencam": 2,
    # gypsum
    "gyplac": 2, "colpa": 2, "taouab": 2,
    # steel
    "midrex": 2, "tosyali-algerie": 4, "metal-sider": 1, "algerian-qatari-steel": 5, "fondal": 2,
    # others
    "ghamoud-pan": 4, "renault": 1, "incinerateur-bourriche": 4, "greensky": 1, "cma": 4, "sb-branis": 2,
    "ecferal": 3, "galvatube": 1, "scomeq": 2, "cevital": 3, "eppm": 1, "aroma": 1, "orsim": 3, "somemi": 1,
    "aby-industries": 2, "handassa-afric": 1, "eurl-lamino": 1, "teknobrik": 1, "mondial-four-algerie": 1,
    "algal": 3, "ntd-algerie": 1,
}

# ---------- contact page (verbatim from the English catalogue, last page) ----------
PEOPLE = [
    {"name": "DAHANE Cerine", "role": "head_sales", "tel": "+213 770 31 89 16",
     "email": "Foreigntrade@refratechalgerie.com", "photo": "img/person-cerine.webp"},
    {"name": "CHETMI Salah", "role": "ceo", "tel": "+213 540 909090",
     "email": "salahche.refratech@gmail.com", "photo": "img/person-salah.webp"},
]
COVER_CONTACT = {   # English cover, bottom
    "tel": "+213 660 536 231", "whatsapp": "+213 770 31 89 16",
    "emails": ["Commercial@refratechalgerie.com", "Foreigntrade@refratechalgerie.com"],
    "web": "www.refratechalgerie.com",
}
TRAINING_STANDARDS = ["API 936", "API 975", "API 976", "API 560", "EN ISO 1927"]
TRAINING_REPORTS = ["API 978", "API 979", "API 980"]
