"""Generate the flyer-style Instagram templates (templates/*.html) and the Inspection post.

The output files are plain HTML meant to be edited by hand afterwards; this script only
guarantees that header, hero, band and footer markup is identical everywhere.

Usage:  python -I gen_templates.py <charte-instagram dir>
"""
import sys
from pathlib import Path

ICONS = {
    "search":   '<circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/>',
    "alert":    '<path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z"/><path d="M12 9v4M12 17h.01"/>',
    "rope":     '<path d="M12 2v20"/><circle cx="12" cy="9" r="2"/><path d="M9 14h6l-1 4h-4l-1-4Z"/>',
    "calendar": '<rect x="3" y="4" width="18" height="18" rx="1"/><path d="M16 2v4M8 2v4M3 10h18M8 15l2 2 4-4"/>',
    "study":    '<path d="M4 4h16v12H4z"/><path d="M8 20h8M12 16v4M8 8h8M8 12h5"/>',
    "box":      '<path d="M21 8 12 3 3 8v8l9 5 9-5V8Z"/><path d="m3 8 9 5 9-5M12 13v8"/>',
    "helmet":   '<path d="M4 18a8 8 0 0 1 16 0"/><path d="M2 18h20M10 10V6h4v4"/>',
    "thermo":   '<path d="M14 14.8V4a2 2 0 1 0-4 0v10.8a4 4 0 1 0 4 0Z"/><path d="M12 9v7"/>',
    "building": '<path d="M3 21h18M5 21V4h10v17M15 9h4v12"/><path d="M8 8h2M8 12h2M8 16h2"/>',
    "pin":      '<path d="M12 21s-7-6.5-7-12a7 7 0 0 1 14 0c0 5.5-7 12-7 12Z"/><circle cx="12" cy="9" r="2.5"/>',
    "wrench":   '<path d="M14.7 6.3a4 4 0 0 0 5 5L21 13l-8 8-3-3 8-8-1.3-1.3a4 4 0 0 1-5-5L14 2Z"/>',
    "layers":   '<path d="m12 2 10 5-10 5L2 7l10-5Z"/><path d="m2 12 10 5 10-5M2 17l10 5 10-5"/>',
    "flag":     '<path d="M4 22V4M4 4h13l-2 4 2 4H4"/>',
    "cement":   '<path d="M3 21h18M5 21V10l7-5 7 5v11"/><path d="M9 21v-6h6v6"/>',
    "steel":    '<path d="M4 4h16M4 20h16M7 4l10 16M17 4 7 20"/>',
    "oil":      '<path d="M6 21 12 3l6 18M8 15h8M9.5 10h5"/>',
    "energy":   '<path d="M13 2 4 14h7l-1 8 9-12h-7l1-8Z"/>',
    "factory":  '<path d="M2 21h20M4 21V11l5 3V11l5 3V5h4v16"/>',
    "phone":    '<path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2Z"/>',
    "mail":     '<rect x="2" y="4" width="20" height="16" rx="1"/><path d="m2 6 10 7 10-7"/>',
    "web":      '<circle cx="12" cy="12" r="10"/><path d="M2 12h20M12 2a15 15 0 0 1 0 20M12 2a15 15 0 0 0 0 20"/>',
}


def svg(name):
    return f'<svg viewBox="0 0 24 24">{ICONS[name]}</svg>'


def tile(icon, title, en, ar, num=None):
    sq = f'<div class="sq num">{num}</div>' if num else f'<div class="sq">{svg(icon)}</div>'
    return (f'    <div class="tile">{sq}\n'
            f'      <div><div class="h3">{title}</div><p>{en}</p><p class="ar">{ar}</p></div></div>\n')


SECTORS = [("cement", "Cement", "الأسمنت"), ("steel", "Steel", "الصلب"), ("oil", "Oil &amp; Gas", "النفط والغاز"),
           ("energy", "Energy", "الطاقة"), ("factory", "Other industries", "صناعات أخرى")]


def sectors_block():
    items = "".join(f'<div>{svg(i)}<b>{en}</b><span class="ar">{ar}</span></div>' for i, en, ar in SECTORS)
    return (f'    <div class="sec">Our sectors <span class="ar">قطاعاتنا</span></div>\n'
            f'    <div class="sectors">{items}</div>\n')


def page(*, title, rel, photo, pos, hero_h, cut_w, panel, txt, rib_en, rib_ar, msg_en, msg_ar, body, comment):
    img = f"{rel}templates/img/{photo}"
    return f'''<!doctype html><html lang="en"><head><meta charset="utf-8"><title>{title}</title>
<link rel="stylesheet" href="{rel}templates/post.css">
<style>
  /* {comment} */
  .hero .photo {{ background-image: url({img}); background-position: {pos}; }}
</style></head><body>
<div class="post" style="--hero-h: {hero_h}px; --cut-w: {cut_w}px">
  <div class="corner-l"></div><div class="corner-r"></div>

  <!-- 1 · Header (identical on every post) -->
  <div class="hdr">
    <img src="{rel}logos/refratech-horizontal-couleur.svg" alt="Refratech">
    <span class="div"></span>
    <span class="claim">Refractory solutions<span class="ar">حلول المواد المقاومة للحرارة</span></span>
  </div>

  <!-- 2 · Hero -->
  <div class="hero">
    <div class="photo"></div>
    <div class="panel {panel}"></div>
    <div class="txt">
{txt}
    </div>
  </div>

  <!-- 3 · Engagement band -->
  <div class="eng">
    <div class="rib"><b>{rib_en}</b><span class="ar">{rib_ar}</span></div>
    <span class="sep"></span>
    <p class="msg">{msg_en}<span class="ar">{msg_ar}</span></p>
  </div>

  <!-- 4 · Body -->
  <div class="body">
{body}  </div>

  <!-- 5 · Footer (identical on every post) -->
  <div class="foot">
    <div class="ct">
      <span class="c"><i>{svg("phone")}</i>+213 770 31 89 16</span>
      <span class="c"><i>{svg("pin")}</i>Oran · Alger</span>
      <span class="c"><i>{svg("mail")}</i>commercial@refratechalgerie.com</span>
      <span class="c"><i>{svg("web")}</i>www.refratechalgerie.com</span>
    </div>
    <div class="red"><b>Your industrial<br>performance partner</b><span class="ar">شريككم في الأداء الصناعي</span></div>
  </div>
</div>
</body></html>
'''


def hero_txt(h1, ar, lead=None, lead_ar=None, cls="h1"):
    out = f'      <h1 class="{cls}">{h1}</h1>\n      <p class="ar h2-ar">{ar}</p>\n'
    if lead:
        out += f'      <div class="line"></div>\n      <p class="lead">{lead}</p>\n      <p class="ar lead-ar">{lead_ar}</p>'
    return out.rstrip("\n")


T = "templates/"
POSTS = {
    T + "01-presentation.html": dict(
        title="T1 · Company introduction", photo="furnace.webp", pos="72% 40%", hero_h=470, cut_w=480, panel="tint",
        comment="T1 — company introduction: big hero, sectors row",
        txt=hero_txt('Our solutions<br>for a <span class="hl">better<br>tomorrow</span>', 'حلولنا من أجل <span class="hl">مستقبل أفضل</span>',
                     "Tailored solutions, high performance,<br>reliability and durability.", "حلول مخصصة تجمع بين الأداء العالي، الموثوقية والمتانة."),
        rib_en="About us", rib_ar="من نحن",
        msg_en="Solutions adapted to your installations.",
        msg_ar="حلول مكيّفة لمنشآتكم.",
        body=sectors_block()),
    T + "02-services.html": dict(
        title="T2 · Services", photo="study.webp", pos="0% 42%", hero_h=400, cut_w=470, panel="tint",
        comment="T2 — services: 2 × 2 icon tiles",
        txt=hero_txt('Our<br><span class="hl">services</span>', 'خدماتنا', "From study<br>to commissioning.", "من الدراسة إلى التشغيل."),
        rib_en="Our commitment", rib_ar="التزامنا",
        msg_en="Turnkey refractory solutions for your installations.",
        msg_ar="حلول متكاملة للمواد المقاومة للحرارة لمنشآتكم.",
        body=tile("search", "Inspection", "Needs analysis, lining evaluation.", "تحليل الاحتياجات وتقييم البطانات.")
            + tile("box", "Supply", "Materials suited to the project.", "مواد مكيّفة لمتطلبات المشروع.")
            + tile("helmet", "Installation", "Refractory solutions put in place.", "تنفيذ حلول المواد المقاومة للحرارة.")
            + tile("thermo", "Dry out", "Support until commissioning.", "مرافقة حتى التشغيل.")),
    T + "03-projet.html": dict(
        title="T3 · Project showcase", photo="projects-algerian-qatari-steel.webp", pos="center 45%", hero_h=430, cut_w=470, panel="tint",
        comment="T3 — project: real site photo, 4 fact tiles. [ ] = fields to fill in",
        txt=hero_txt('<span class="ph">[Project<br>name]</span>', '<span class="ph">[اسم المشروع]</span>',
                     '<span class="ph">[Type of work, one line]</span>', '<span class="ph">[طبيعة التدخل]</span>'),
        rib_en="Project", rib_ar="مشروع",
        msg_en='<span class="ph">[Key result or figure, validated by the client]</span>',
        msg_ar='<span class="ph">[النتيجة الرئيسية]</span>',
        body=tile("building", "Client", '<span class="ph">[Client]</span>', '<span class="ph">[العميل]</span>')
            + tile("pin", "Site", '<span class="ph">[City, country]</span>', '<span class="ph">[الموقع]</span>')
            + tile("wrench", "Service", '<span class="ph">[Service]</span>', '<span class="ph">[الخدمة]</span>')
            + tile("calendar", "Year", '<span class="ph">[YYYY]</span>', '<span class="ph">[السنة]</span>')),
    T + "04-technique.html": dict(
        title="T4 · Technical information", photo="factory-night.webp", pos="70% center", hero_h=400, cut_w=500, panel="tint",
        comment="T4 — technical: display figure, 3 numbered tiles, source in the band",
        txt=hero_txt('API <span class="hl">936</span>', 'المعيار <span class="hl">API 936</span>',
                     "The reference standard for monolithic<br>refractory quality control.",
                     "المعيار المرجعي لمراقبة جودة تركيب المواد الحرارية غير المشكّلة.", cls="display"),
        rib_en="Technical sheet", rib_ar="بطاقة تقنية",
        msg_en="Source: API Standard 936.",
        msg_ar="المصدر: المعيار API 936",
        body='    <div class="tiles c3">\n'
            + tile(None, "Materials", "Material qualification.", "تأهيل المواد.", num="01")
            + tile(None, "Installers", "Installer qualification.", "تأهيل فرق التركيب.", num="02")
            + tile(None, "Inspection", "Installation inspection &amp; testing.", "فحص واختبار التركيب.", num="03")
            + "    </div>\n"),
    T + "05-produit.html": dict(
        title="T5 · Product", photo="refractory-concrete.webp", pos="70% 30%", hero_h=430, cut_w=470, panel="tint",
        comment="T5 — product: product photo, 3 spec tiles from the supplier datasheet",
        txt=hero_txt('Refractory<br><span class="hl">concrete</span>', 'الخرسانة <span class="hl">المقاومة للحرارة</span>',
                     "Vibration-cast or gunned,<br>adapted to each installation.", "مصبوبة بالاهتزاز أو مرشوشة، ومكيّفة لكل منشأة."),
        rib_en="Product", rib_ar="منتج",
        msg_en="Materials suited to the requirements of each project.",
        msg_ar="مواد مكيّفة لمتطلبات كل مشروع.",
        body='    <div class="tiles c3">\n'
            + tile("layers", "Application", "Vibration casting · Gunning", "صبّ بالاهتزاز · رشّ")
            + tile("factory", "Sectors", "Steel · Cement · Oil &amp; Gas", "الصلب · الأسمنت · النفط والغاز")
            + tile("thermo", "Max. temp.", '<span class="ph">[per datasheet]</span>', '<span class="ph">[حسب البطاقة التقنية]</span>')
            + "    </div>\n"),
    T + "06-annonce.html": dict(
        title="T6 · Announcement / event", photo="factory-night.webp", pos="80% center", hero_h=430, cut_w=520, panel="solid",
        comment="T6 — announcement: solid red panel, the only post with a full-red hero",
        txt=hero_txt('NAPEC<br>2026', 'معرض <span class="hl">نابك 2026</span>',
                     "Oran · 5 – 7 October 2026", "وهران · 5 – 7 أكتوبر 2026", cls="display"),
        rib_en="Event", rib_ar="حدث",
        msg_en="Meet the Refratech team at our booth.",
        msg_ar="التقوا بفريق ريفراتيك في جناحنا.",
        body='    <div class="tiles c3">\n'
            + tile("calendar", "Date", "5 – 7 October 2026", "5 – 7 أكتوبر 2026")
            + tile("pin", "Venue", "Oran, Algeria", "وهران، الجزائر")
            + tile("flag", "Booth", '<span class="ph">[N°]</span>', '<span class="ph">[رقم الجناح]</span>')
            + "    </div>\n"),
    T + "07-contact.html": dict(
        title="T7 · Sectors & contact", photo="furnace.webp", pos="75% 35%", hero_h=400, cut_w=480, panel="tint",
        comment="T7 — closing / contact: sectors + standards (flyer 'Références normatives')",
        txt=hero_txt('Solutions for<br>your <span class="hl">industry</span>', 'حلول <span class="hl">لقطاعكم الصناعي</span>',
                     "Head office: Oran · Annex: Algiers", "المقر: وهران · الفرع: الجزائر"),
        rib_en="Contact us", rib_ar="اتصل بنا",
        msg_en="commercial@refratechalgerie.com · +213 770 31 89 16",
        msg_ar="نحن في خدمتكم لكل مشاريعكم الصناعية.",
        body=sectors_block()
            + '    <div class="sec" style="margin-top:22px">Standards <span class="ar">المعايير</span></div>\n'
            + '    <div class="stds"><span>ISO<small>9001</small></span><span>ISO<small>14001</small></span><span>ISO<small>45001</small></span>'
              '<span>ISO<small>50001</small></span><span>API<small>936</small></span><span>API<small>982</small></span><span>API<small>560</small></span><span>ASTM</span></div>\n'),
    "posts/2026-10-28_inspection.html": dict(
        title="Post · Inspection (T2 · Services)", photo="furnace.webp", pos="100% 30%", hero_h=400, cut_w=470, panel="tint",
        comment="Post built on T2 — services: inspection",
        txt=hero_txt('Refractory<br><span class="hl">inspection</span>', 'تفتيش <span class="hl">البطانات الحرارية</span>',
                     "Detect defects early,<br>plan your next shutdown.", "رصد العيوب مبكرًا وتخطيط فترة التوقف القادمة."),
        rib_en="Our commitment", rib_ar="التزامنا",
        msg_en="Precise inspections, even in hard-to-reach areas.",
        msg_ar="تفتيش دقيق حتى في المناطق صعبة الوصول.",
        body=tile("search", "Lining assessment", "Condition of refractory linings.", "تقييم حالة البطانات الحرارية.")
            + tile("alert", "Defect detection", "Cracks, wear, structural defects.", "الشقوق والتآكل والعيوب الهيكلية.")
            + tile("rope", "Rope access", "Hard-to-reach areas, no scaffolding.", "المناطق الصعبة دون سقالات.")
            + tile("calendar", "Shutdown planning", "Work planned for the next shutdown.", "الأشغال المبرمجة للتوقف القادم.")),
}

# 2 × 2 tile bodies need their grid wrapper
for spec in POSTS.values():
    if spec["body"].lstrip().startswith('<div class="tile">'):
        spec["body"] = '    <div class="tiles">\n' + spec["body"] + "    </div>\n"


def main(root: Path):
    for rel_path, spec in POSTS.items():
        out = root / rel_path
        rel = "../"
        out.parent.mkdir(parents=True, exist_ok=True)
        out.write_text(page(rel=rel, **spec), encoding="utf-8")
        print("wrote", rel_path)


if __name__ == "__main__":
    main(Path(sys.argv[1]).resolve())
