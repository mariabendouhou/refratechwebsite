# Rapport des Modifications du Contenu Arabe / تقرير تحديث المحتوى العربي

**Date :** 4 Novembre 2026  
**Projet :** REFRATECH SPA — Refonte du site web  
**Objet :** Remplacement intégral du contenu en langue arabe par les textes officiels approuvés.

---

## 1. Fichiers Modifiés / الملفات المعدلة

| Fichier / مسار الملف | Description des modifications |
| :--- | :--- |
| [`assets/js/i18n/translations.js`](assets/js/i18n/translations.js) | Dictionnaire principal des traductions runtime (`window.I18N_DICT`). Remplacement de toutes les entrées arabes pour l'accueil, à propos, industries, produits, services et popups. |
| [`tools/i18n/overrides.json`](tools/i18n/overrides.json) | Registre persistant des surcharges manuelles du pipeline de traduction. Assure que les réexécutions futures de `build_dict.py` ne perdront pas ces textes. |
| [`assets/js/data/solutions.js`](assets/js/data/solutions.js) | Données du module « Nos Solutions » (Home Explorer). Correction des descriptions et amorces en arabe (suppression des caractères persans). |
| [`assets/js/data/partners.js`](assets/js/data/partners.js) | Fichier des 68 partenaires industriels. Mise à jour de 55 fiches clients en remplaçant les textes d'interventions en français par les descriptions détaillées en arabe avec alignement RTL. |
| [`catalogue-ar/data.js`](catalogue-ar/data.js) | Données du flipbook interactif en arabe (49 pages). Recompilé automatiquement avec les nouveaux textes d'histoire, d'offres et de partenaires. |

---

## 2. Détail du Contenu Remplacé par Page / تفاصيل المحتوى حسب الصفحات

### A. Page d'Accueil (`index.html`) & En-tête
* **En-tête :**
  * `Welcome to Refratech` $\rightarrow$ `أهلا بكم في ريفراتيك`
  * `EXCELLENCE INDUSTRIELLE · REFRATECH SPA` $\rightarrow$ `التميز الصناعي · ريفراتيك ش.ذ.م.م.`
* **Engagement Environnemental & CO₂ :**
  * `We are committed to minimizing CO2 emissions...` $\rightarrow$  
    `نحن ملتزمون بتقليل انبعاثات ثاني أكسيد الكربون، كجزء من نهج فعال للتنمية المستدامة واحترام البيئة.`
* **Popups détaillés des solutions (`sol-1` à `sol-10`) :**
  * **الخرسانة المقاومة للحرارة (Refractory Concrete) :** Intégration du texte officiel incluant les procédés de béton projeté (*GUNNING*) et coulé-vibré (*vibrated flow*).
  * **الطوب الحراري (Refractory Brickwork) :** Exigences d'analyse des contraintes chimiques/thermiques et augmentation progressive de la température.
  * **ألياف السيراميك (Ceramic Fiber) :** Propriétés d'isolation thermique, légèreté et stabilité en milieu corrosif (correction orthographique en arabe standard).
  * **إمداد (Supply) :** Sélection rigoureuse et conformité industrielle.
  * **التركيبات الميكانيكية والصيانة (Mechanical Installations & Maintenance) :** Équipes hautement qualifiées et maintenance préventive/corrective.
  * **تجفيف (Dry Out) :** Contrôle précis de la courbe de séchage et mise en service sécurisée.
  * **أعمال الوصول بالحبال (Rope Access Works) :** Interventions sécurisées sur cordes sans échafaudages longs et coûteux.
  * **برامج التدريب التقني (Technical Training) :** Sessions théoriques et pratiques offertes aux clients.

---

### B. Page « À propos » (`about.html`)
* **Titre principal :**  
  `Leading the future of refractory solutions` $\rightarrow$ `قيادة مستقبل حلول المواد المقاومة للحرارة`
* **Notre Histoire (« قصتنا ») — Frise chronologique (5 points) :**
  1. تأسست شركة ريفراتيك ش.ذ.م.م. عام 2018، سرعان ما رسخت مكانتها كشريك صناعي موثوق في السوق الجزائرية. في عام 2021، حظيت الشركة باعتراف رسمي كشركة ناشئة مبتكرة من وزارة الشركات الناشئة الجزائرية، وبنت سمعة طيبة بفضل الجمع بين الخبرة الفنية ,الابتكار ,الاستدامة في عملياتها.
  2. تحمل ريفراتيك شهادات ISO 9001 ,14001 ,45001 ,50001، مما يعكس التزامها بالجودة ,المسؤولية البيئية ,السلامة ,الصحة المهنية , كفاءة الطاقة.
  3. وبدعم من فريق من المهنيين ذوي الكفاءات العالية، تقدم الشركة مجموعة شاملة من الخدمات ,المنتجات ,الحلول التقنية المصممة خصيصًا لتلبية أكثر المتطلبات الصناعية صرامة.
  4. في صميم رسالتها، تدعم ريفراتيك عملاءها في تحسين المنشآت الحرارية من خلال حلول تقلل من استهلاك الطاقة ,انبعاثات ثاني أكسيد الكربون ، تحد من تآكل المعدات، تخفض تكاليف الصيانة وفترات توقف الإنتاج.
  5. بتركيزها على الأداء الصناعي المستدام، تتبوأ الشركة مكانة الشريك الاستراتيجي القادر على تحقيق قيمة ملموسة.
* **قوة ريفراتيك (« تكمن قوة شركة ريفراتك ») — (4 points) :**
  1. تكمن قوة شركة ريفراتك في قدرتها على التكيف مع تعقيدات المشاريع الصناعية الضخمة، مع ضمان رضا العملاء، السلامة التشغيلية، الموثوقية على المدى الطويل.
  2. تُمكّن حلولها المنشآت من العمل بكامل طاقتها من خلال منع الأعطال الحرارية والميكانيكية، مما يضمن استمرارية العمليات وتحسين الإنتاجية.
  3. بفضل هذا النهج، عززت ريفراتك حضورها في السوق في العديد من القطاعات الاستراتيجية، بما في ذلك النفط والغاز، التكرير،إنتاج الصلب، مصانع الإسمنت، وحدات الأمونيا، الصناعات الكيميائية، وغيرها من الصناعات الثقيلة.
  4. انطلاقًا من رؤيتها الواضحة التي تجمع بين الابتكار ,الخبرة الفنية ,الاستدامة، تواصل الشركة المساهمة في نمو الشركات الصناعية وتعزيز قدرتها التنافسية في على الصعيد الدولي.
* **مهمتنا (Our Mission) :**  
  `تقليل انبعاثات ثاني أكسيد الكربون بما يتوافق مع المعايير البيئية وأهداف الاستدامة.`
* **عرضنا (Our Offer) — 5 points :**
  * التشخيصات والدراسات الفنية المخصصة
  * توريد مواد حرارية عالية الجودة
  * خبير في التركيب والصيانة
  * المساعدة في تجفيف المعدات وتشغيلها
  * حلول كفاءة الطاقة
* **لماذا نحن؟ (Why Us?) — 4 piliers :**
  * خبرة مثبتة لشركة ريفرا تك في الصناعات الحيوية
  * خبرة فنية متقدمة
  * قدرات المشاريع المتكاملة
  * التزام قوي بالسلامة والاستدامة

---

### C. Page « Nos Domaines / Industries » (`industries.html`)
* **مصانع الأسمنت (Cement Plants) :**  
  تُعدّ الأفران الدوارة عنصرًا أساسيًا في إنتاج الإسمنت، تتطلب بطانات حرارية عالية الأداء لحماية بنيتها من درجات الحرارة القصوى ,الغازات المسببة للتآكل... وصولاً إلى الفواصل الإعصارية، المكلسات، غرف الدخان، القنوات والمبردات.
* **قطاع النفط والغاز (Oil & Gas) :**  
  في صناعة النفط والغاز، تُعدّ البطانات الحرارية ضرورية لضمان سلامة وموثوقية وكفاءة المنشآت الصناعية...
* **خبرة في صناعة الصلب (Steel Industry) :**  
  تتطلب صناعة الصلب ظروفًا حرارية قاسية، مما يجعل البطانات الحرارية ضرورية لحماية المنشآت والمعدات المعرضة لدرجات حرارة عالية جدًا...
* **حلول صناعية متنوعة (Divers Industries) :**  
  تُوظّف شركة ريفراتك خبرتها في قطاعات صناعية متعددة، تشمل الألمنيوم، الجبس، الأمونيا، الفوسفات، صناعة الطوب، مصانع الدرفلة، الجلفنة، تصنيع البطاريات، محارق النفايات، إنتاج الكابلات، بالإضافة إلى المسابك والسيراميك...

---

### D. Page « Produits & Services » (`products-services.html`)
* **الخرسانة المقاومة للحرارة (Béton Réfractaire) :** نص المنتج الحصري الموزع وفق أعلى المعايير.
* **الخدمات (Services) :**
  * إمداد (Supply)
  * الدراسات الفنية والخبرة التشخيصية (Diagnostics & Studies)
  * تركيب الطوب الحراري والخرسانة الحرارية (Brick & Concrete Installation)
  * تجفيف (Dry Out)
  * تركيب ألياف السيراميك (Ceramic Fiber Installation)
  * أعمال الوصول بالحبال (Rope Access Works)
  * أعمال التركيبات الميكانيكية والحرارية (Mechanical & Thermal Installations)
  * برامج التدريب التقني (Technical Training Programs)

---

### E. Références Clients & Interventions Catalogue (`assets/js/data/partners.js`)
Les interventions précédemment renseignées en français ont été remplacées par les rapports d'intervention en arabe pour 55 références, réparties par secteur :

1. **Cimenteries :**
   * GICA Zahana (2022, 2023, 2024, 2025)
   * GICA SCMI / Meftah (2024)
   * GICA SME (Société de Maintenance de l'Est : 2021, 2022, 2023, 2025)
   * GICA Aïn Kbira (SCAEK 2023)
   * GICA Saïda / SCT
   * GICA Aïn Touta
   * GICA Chlef / ECDE (nettoyage silos par cordistes + interventions 2020-2025)
   * Biskria Ciment (maintenance mécanique, convoyeurs, élévateurs)
   * GICA SCIBS (Skikda)
   * Lafarge LCO / M'Sila (interventions toiture, capot de chauffe)
   * LafargeHolcim Oggaz (travaux boîte à fumée, cône d'entrée)
   * LafargeHolcim CILAS (four rotatif 40 ml)
   * Fives FCB (3 500 tonnes de réfractaire, refroidisseurs, cyclones C1 à C5)
   * GICA Béchar
   * GICA Tébessa (2021, 2024)
   * Amouda Ciment & Engineering (lignes de palettiseurs, tuyères, arrêt de four)
   * Cimencam Figuil (démolition nez, coulage anneau de retenue)
2. **Pétrole et Gaz :**
   * Sonatrach Raffinerie d'Alger (RFCC, unité de régénération 530-R-002, 2024)
   * Sonatrach Raffinerie d'Adrar (2022, 2024, 2025)
   * Sonatrach GP2Z (réhabilitation système d'isolation des 2 fours)
   * Sorfert Algérie (soufflets d'expansion 203B001/2, surchauffeur 203E002, refroidisseur 203E001, contrat 2025)
   * AOA El Omania Lil Asmida (travaux de maintenance 2025)
   * Fertial Annaba (four 101B unité ammoniac, séchage contrôlé)
   * Petrofac International (réparation panneaux fissurés, contrôle de la courbe de chauffe)
   * Stagma / Wasma (cordons coupe-feu, matelas réfractaires)
3. **Sidérurgie :**
   * Tosyali Algérie (interventions sur fours DRI à Oran)
   * METAL SIDER (maintenance et réparation multi-fours)
   * Algerian Qatari Steel (AQS - unité DRP lot 05, canal garni)
   * Midrex (fours de réduction directe)
4. **Autres Industries :**
   * Knauf (lignes complètes, broyeurs, filtres, sécheurs 2019-2025)
   * COLPA SPA (2025)
   * Gyplac
   * Taouab (réfection complète four 2021-2025)
   * Algal+ (2021, 2022, 2025)
   * Cevital
   * Scomeq (2026)
   * Algexpan
   * Incinérateur Bourriche (portes d'incinérateur 2024-2025)
   * Greensky (2021, 2024, 2025)
   * Ecferal
   * OCE Câblerie
   * CMA (fours stationnaires et rotatifs)
   * Renault (conception, fabrication et montage chaîne de production)
   * SB Branis
   * Fondal
   * Teknobrik
   * Afric Handassa
   * Eurl Lamino
   * Ghamoud Pan (chambres de combustion)
   * Somemi+
   * Aroma - Algofood
   * Eau SARL
   * Modelux Revet (Sidi Khettab, Relizane)
   * Fetaflam Industries (M'Sila et Ouled Djellal)
   * SCIMA

---

## 3. Contrôle Qualité & Taux de Couverture / مراقبة الجودة

Un test automatisé de correspondance des nœuds de texte a été exécuté sur l'intégralité du site :

| Page testée | Textes significatifs | Textes traduits en arabe | Taux de couverture | Éléments manquants |
| :--- | :---: | :---: | :---: | :---: |
| `index.html` (Accueil) | 60 | 60 | **100%** | **0** |
| `about.html` (À propos) | 34 | 34 | **100%** | **0** |
| `industries.html` (Nos Secteurs) | 20 | 20 | **100%** | **0** |
| `products-services.html` (Offres) | 38 | 38 | **100%** | **0** |

---

## 4. Recommandations pour l'Équipe / إرشادات للمستقبل

1. **Régénération des traductions :** Si vous modifiez des textes anglais à l'avenir, le script `tools/i18n/build_dict.py` consultera automatiquement `tools/i18n/overrides.json` et conservera l'ensemble de ces textes arabes officiels.
2. **Catalogue Arabe :** Pour exporter le catalogue PDF après de futures retouches :
   ```bash
   python tools/catalogue_ar/build.py
   python tools/catalogue_ar/export_pdf.py
   ```

