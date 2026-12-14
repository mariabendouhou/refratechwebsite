/* ==========================================================================
   Chat assistant (phase 1, no AI): every text it shows, in EN / FR / AR.
   Edit the answers here; the assistant finds them with the keywords (any
   language, accents and Arabic vowel marks ignored, see lib/chat/match.ts).
   A Latin keyword matches the start of a word ("certif" → "certifiée");
   "!word" matches that whole word only; an Arabic keyword matches anywhere.
   DRAFT: the answers were written from the website's own pages. The sales
   team and the technical manager must validate them before going live.
   The services, references and contact details are not here: they come from
   the site data (lib/chat/knowledge.ts), so they stay up to date.
   ========================================================================== */
import type { PageKey } from "./site";

export type L3 = { en: string; fr: string; ar: string };

/** What a reply offers after its text: the main menu, the services list, the quote steps or the contact card. */
export type ChatAction = "menu" | "services" | "quote" | "contact";

export type ChatIntent = {
  id: string;
  /** Keywords in every language. */
  kw: string[];
  answer: L3;
  links?: { page: PageKey; hash?: string; label: keyof typeof LINK_LABELS }[];
  action?: ChatAction;
  /** Weight against other matches: price and problems win over a service named in the same question. */
  boost?: number;
};

export const LINK_LABELS = {
  about: { en: "About us", fr: "À propos", ar: "من نحن" },
  projects: { en: "Our projects", fr: "Nos projets", ar: "مشاريعنا" },
  industries: { en: "Industries", fr: "Industries", ar: "القطاعات" },
  products: { en: "Products & services", fr: "Produits et services", ar: "المنتجات والخدمات" },
  careers: { en: "Careers", fr: "Carrières", ar: "الوظائف" },
  cv: { en: "Send my CV", fr: "Envoyer mon CV", ar: "إرسال السيرة الذاتية" },
  carbon: { en: "Carbon calculator", fr: "Calculateur carbone", ar: "حاسبة الكربون" },
  events: { en: "Events", fr: "Événements", ar: "الفعاليات" },
  quote: { en: "Quote form", fr: "Formulaire de devis", ar: "استمارة طلب عرض السعر" },
} satisfies Record<string, L3>;

export const CHAT_INTENTS: ChatIntent[] = [
  {
    id: "greeting", boost: 0.5, action: "menu",
    kw: ["bonjour", "bonsoir", "salut", "hello", "!hi", "!hey", "good morning", "salam", "مرحبا", "السلام عليكم", "اهلا", "صباح الخير", "مساء الخير"],
    answer: {
      en: "Hello! I'm the REFRATECH virtual assistant. What are you looking for?",
      fr: "Bonjour ! Je suis l'assistant virtuel de REFRATECH. Que recherchez-vous ?",
      ar: "مرحبًا! أنا المساعد الافتراضي لشركة REFRATECH. عمّا تبحث؟",
    },
  },
  {
    id: "thanks", boost: 0.5, action: "menu",
    kw: ["merci", "thanks", "thank you", "شكرا", "بارك الله"],
    answer: {
      en: "You're welcome! Can I help with anything else?",
      fr: "Avec plaisir ! Puis-je vous aider pour autre chose ?",
      ar: "على الرحب والسعة! هل يمكنني مساعدتك في شيء آخر؟",
    },
  },
  {
    id: "about",
    kw: ["qui etes vous", "qui est refratech", "presentation", "entreprise", "societe", "histoire", "fondee", "creee", "about", "who are you", "company", "من انتم", "من هي", "عن الشركه", "تعريف بالشركه", "تاسست", "نبذه"],
    answer: {
      en: "Founded in 2018, REFRATECH SPA is an Algerian company specialised in refractory solutions for high-temperature industries: studies, supply, installation, dry out and maintenance. It helps its clients cut energy use, CO₂ emissions and production shutdowns.",
      fr: "Fondée en 2018, REFRATECH SPA est une entreprise algérienne spécialisée dans les solutions réfractaires pour les industries à haute température : étude, fourniture, installation, séchage et maintenance. Elle aide ses clients à réduire leur consommation d'énergie, leurs émissions de CO₂ et leurs arrêts de production.",
      ar: "تأسست REFRATECH SPA سنة 2018، وهي شركة جزائرية متخصصة في الحلول الحرارية للصناعات ذات درجات الحرارة العالية: الدراسة والتوريد والتركيب والتجفيف والصيانة. تساعد زبائنها على خفض استهلاك الطاقة وانبعاثات ثاني أكسيد الكربون وتوقفات الإنتاج.",
    },
    links: [{ page: "about", label: "about" }],
  },
  {
    id: "certifications",
    kw: ["iso", "certif", "norme", "!api", "astm", "qualite", "standard", "شهاده", "شهادات", "ايزو", "معايير", "معيار", "جوده"],
    answer: {
      en: "REFRATECH is certified ISO 9001 (quality), ISO 14001 (environment), ISO 45001 (occupational health and safety) and ISO 50001 (energy). It also works to the API 936, 982 and 560 and ASTM standards.",
      fr: "REFRATECH est certifiée ISO 9001 (qualité), ISO 14001 (environnement), ISO 45001 (santé et sécurité au travail) et ISO 50001 (énergie). Elle applique aussi les normes API 936, 982 et 560 et ASTM.",
      ar: "تحمل REFRATECH شهادات ISO 9001 (الجودة) وISO 14001 (البيئة) وISO 45001 (الصحة والسلامة المهنية) وISO 50001 (الطاقة). كما تعمل وفق معايير API 936 و982 و560 ومعايير ASTM.",
    },
    links: [{ page: "about", label: "about" }],
  },
  {
    id: "sectors",
    kw: ["secteur", "industrie", "cimenterie", "!ciment", "petrole", "!gaz", "raffinerie", "petrochimie", "siderurgie", "acier", "ammoniac", "engrais", "chimie",
      "sector", "industry", "industries", "!cement", "!oil", "!gas", "refinery", "!steel", "fertili", "chemical",
      "قطاع", "صناعه", "اسمنت", "نفط", "غاز", "مصفاه", "حديد", "صلب", "اسمده", "كيمياء"],
    answer: {
      en: "REFRATECH works for cement plants, oil and gas and refining, the steel industry, ammonia and fertiliser units, the chemical industry and other heavy industries, in Algeria and abroad.",
      fr: "REFRATECH intervient dans les cimenteries, le pétrole, le gaz et le raffinage, la sidérurgie, les unités d'ammoniac et d'engrais, la chimie et d'autres industries lourdes, en Algérie et à l'international.",
      ar: "تعمل REFRATECH في مصانع الإسمنت، والنفط والغاز والتكرير، وصناعة الصلب، ووحدات الأمونيا والأسمدة، والصناعة الكيميائية وغيرها من الصناعات الثقيلة، في الجزائر وخارجها.",
    },
    links: [{ page: "industries", label: "industries" }, { page: "projects", label: "projects" }],
  },
  {
    id: "references",
    kw: ["reference", "!client", "!clients", "projet", "realisation", "travaille avec", "travaille pour", "experience", "project", "customer", "worked with", "track record",
      "مشاريع", "مشروع", "زبائن", "عملاء", "مراجع", "انجازات"],
    answer: {
      en: "REFRATECH has carried out more than {count} projects, for clients such as GICA, Lafarge Holcim, Sonatrach, Fertial, Sorfert, Tosyali and Algerian Qatari Steel. Name a client or a site and I'll check.",
      fr: "REFRATECH a réalisé plus de {count} projets, pour des clients comme GICA, Lafarge Holcim, Sonatrach, Fertial, Sorfert, Tosyali ou Algerian Qatari Steel. Citez un client ou un site et je vérifie.",
      ar: "أنجزت REFRATECH أكثر من {count} مشروعًا لزبائن مثل GICA وLafarge Holcim وسوناطراك وFertial وSorfert وTosyali وAlgerian Qatari Steel. اذكر اسم زبون أو موقع وسأتحقق لك.",
    },
    links: [{ page: "projects", label: "projects" }],
  },
  {
    id: "products",
    kw: ["produit", "beton", "beton refractaire", "brique", "brique refractaire", "fibre", "ceramique", "castable", "gunning", "product", "concrete", "brick", "ceramic fib", "منتجات", "منتج", "خرسانه", "طوب", "الياف"],
    answer: {
      en: "REFRATECH supplies refractory concretes (cast, vibrated and gunning), refractory bricks and ceramic fibre, chosen to match each client's data sheets and requirements.",
      fr: "REFRATECH fournit des bétons réfractaires (coulés, vibrés et projetés), des briques réfractaires et de la fibre céramique, choisis selon les fiches techniques et les exigences de chaque client.",
      ar: "توفّر REFRATECH الخرسانة الحرارية (المصبوبة والمهزوزة والمرشوشة) والطوب الحراري والألياف الخزفية، وتختارها حسب البطاقات التقنية ومتطلبات كل زبون.",
    },
    links: [{ page: "products-services", hash: "#products", label: "products" }],
  },
  {
    id: "services", boost: 0.8, action: "services",
    kw: ["service", "prestation", "que faites vous", "activite", "solution", "what do you do", "what do you offer", "خدمات", "خدمه", "نشاط", "حلول"],
    answer: {
      en: "Here are our services. Which one interests you?",
      fr: "Voici nos services. Lequel vous intéresse ?",
      ar: "هذه خدماتنا. أيّها يهمّك؟",
    },
  },
  {
    id: "contact", action: "contact",
    kw: ["contact", "joindre", "appeler", "telephone", "!tel", "numero", "!mail", "email", "e mail", "whatsapp", "rappel", "parler", "conseiller", "commercial",
      "phone", "!call", "number", "talk to", "speak to", "اتصال", "اتصل", "هاتف", "رقم", "بريد", "تواصل"],
    answer: {
      en: "You can reach our sales team:",
      fr: "Vous pouvez joindre notre équipe commerciale :",
      ar: "يمكنك التواصل مع فريقنا التجاري:",
    },
  },
  {
    id: "location", action: "contact",
    kw: ["adresse", "ou etes vous", "ou se trouve", "situe", "siege", "bureau", "!oran", "!alger", "localisation", "address", "where are you", "located", "office",
      "عنوان", "مقر", "اين", "مكان", "وهران", "العاصمه"],
    answer: {
      en: "Our head office is in Oran and we have an annex in Algiers:",
      fr: "Notre siège est à Oran et nous avons une annexe à Alger :",
      ar: "يقع مقرنا الرئيسي في وهران ولدينا ملحق في الجزائر العاصمة:",
    },
  },
  {
    id: "price", boost: 3, action: "quote",
    kw: ["prix", "tarif", "!cout", "couts", "combien", "devis", "cotation", "budget", "facture", "price", "pricing", "!cost", "quote", "quotation", "how much",
      "سعر", "اسعار", "ثمن", "تكلفه", "كم يكلف", "فاتوره"],
    answer: {
      en: "Our prices depend on each installation, so we don't give them online. Describe your need in a few clicks and our sales team will send you an offer.",
      fr: "Nos prix dépendent de chaque installation : nous ne les donnons pas en ligne. Décrivez votre besoin en quelques clics et notre équipe commerciale vous enverra une offre.",
      ar: "تختلف أسعارنا حسب كل منشأة، لذلك لا نقدّمها عبر الإنترنت. صِف حاجتك في بضع نقرات وسيرسل لك فريقنا التجاري عرضًا.",
    },
  },
  {
    id: "delay", boost: 1.2, action: "quote",
    kw: ["delai", "combien de temps", "duree", "disponibilite", "lead time", "how long", "availability", "مده", "متي", "اجال", "كم من الوقت"],
    answer: {
      en: "Lead times depend on the equipment, the work and your planned shutdown. Give your dates in the quote request and our team will answer you.",
      fr: "Les délais dépendent de l'équipement, de la prestation et de votre arrêt prévu. Indiquez vos dates dans la demande de devis et notre équipe vous répondra.",
      ar: "تتوقف الآجال على التجهيز ونوع الأشغال وموعد التوقف المبرمج. اذكر تواريخك في طلب عرض السعر وسيجيبك فريقنا.",
    },
  },
  {
    id: "urgent", boost: 4, action: "contact",
    kw: ["urgence", "urgent", "panne", "point chaud", "points chauds", "fissure", "chute", "effondr", "fuite", "surchauffe", "casse", "probleme", "!arret",
      "hot spot", "crack", "breakdown", "emergency", "failure", "!leak", "overheat", "problem",
      "عطل", "طارئ", "عاجل", "تشقق", "شقوق", "نقطه ساخنه", "تسرب", "ارتفاع الحراره", "مشكل", "انهيار"],
    answer: {
      en: "I can't give a diagnosis remotely. For a problem on equipment (hot spot, cracks, fallen refractory, breakdown), call a REFRATECH expert directly, or describe it in a quote request with the \"Urgent\" priority.",
      fr: "Je ne peux pas faire de diagnostic à distance. Pour un problème sur un équipement (point chaud, fissures, chute de réfractaire, panne), appelez directement un expert REFRATECH, ou décrivez-le dans une demande de devis avec la priorité « Urgente ».",
      ar: "لا يمكنني تقديم تشخيص عن بُعد. لأي مشكلة في تجهيز (نقطة ساخنة، تشققات، سقوط المواد الحرارية، عطل)، اتصل مباشرة بخبير من REFRATECH، أو صِفها في طلب عرض سعر مع اختيار الأولوية «عاجل».",
    },
    links: [{ page: "quote", label: "quote" }],
  },
  {
    id: "careers",
    kw: ["emploi", "recrut", "carriere", "!cv", "candidature", "postuler", "!stage", "stagiaire", "!job", "!jobs", "career", "hiring", "vacanc", "internship", "!apply", "resume",
      "توظيف", "وظيفه", "وظائف", "سيره ذاتيه", "تربص", "شغل"],
    answer: {
      en: "See our open positions on the Careers page, or send us your CV online.",
      fr: "Consultez nos offres sur la page Carrières, ou envoyez-nous votre CV en ligne.",
      ar: "اطّلع على عروض العمل في صفحة الوظائف، أو أرسل لنا سيرتك الذاتية عبر الإنترنت.",
    },
    links: [{ page: "careers", label: "careers" }, { page: "cv", label: "cv" }],
  },
  {
    id: "carbon", boost: 1.5,
    kw: ["calculateur", "calculer", "calcul", "bilan carbone", "empreinte", "calculator", "calculate", "footprint", "حاسبه", "حساب", "بصمه"],
    answer: {
      en: "Our free carbon calculator estimates your site's CO₂ emissions, for every sector, following ISO 14064-1, and gives you a PDF report.",
      fr: "Notre calculateur carbone gratuit estime les émissions de CO₂ de votre site, pour tous les secteurs, selon la norme ISO 14064-1, et vous remet un rapport PDF.",
      ar: "تقدّر حاسبة الكربون المجانية انبعاثات ثاني أكسيد الكربون لموقعك، لكل القطاعات، وفق معيار ISO 14064-1، وتمنحك تقريرًا بصيغة PDF.",
    },
    links: [{ page: "carbon-calculator", label: "carbon" }],
  },
  {
    id: "events",
    kw: ["evenement", "!salon", "!salons", "foire", "exposition", "conference", "!event", "!events", "exhibition", "!fair", "معرض", "معارض", "فعاليات"],
    answer: {
      en: "Find the trade fairs and events REFRATECH takes part in on the Events page.",
      fr: "Retrouvez les salons et événements auxquels REFRATECH participe sur la page Événements.",
      ar: "تجد المعارض والفعاليات التي تشارك فيها REFRATECH في صفحة الفعاليات.",
    },
    links: [{ page: "events", label: "events" }],
  },
];

/** The services the assistant lists: a solution of the site data (name in solutions.json), its page anchor and keywords. */
export const CHAT_SERVICES: { solution: string; name: L3; hash: string; kw: string[] }[] = [
  { solution: "Inspection", hash: "#services", name: { en: "Inspection", fr: "Inspection", ar: "الفحص" },
    kw: ["inspection", "inspecter", "thermograph", "infrarouge", "camera thermique", "diagnostic", "thermal", "infrared", "diagnos", "فحص", "معاينه", "تصوير حراري", "تشخيص"] },
  { solution: "Study", hash: "#technical-study", name: { en: "Technical study", fr: "Étude technique", ar: "الدراسة التقنية" },
    kw: ["etude", "conception", "ingenierie", "dimensionnement", "expertise", "study", "design", "engineering", "دراسه", "تصميم", "خبره"] },
  { solution: "Supply", hash: "#supply", name: { en: "Supply", fr: "Fourniture", ar: "التوريد" },
    kw: ["fourniture", "fournir", "approvisionnement", "livraison", "vendez", "acheter", "supply", "sell", "!buy", "توريد", "شراء", "بيع"] },
  { solution: "Installation", hash: "#bricks-concrete-installation", name: { en: "Installation", fr: "Installation", ar: "التركيب" },
    kw: ["installation", "installer", "!pose", "maconnerie", "garnissage", "revetement", "briquetage", "lining", "bricklaying", "install", "تركيب", "تبطين"] },
  { solution: "Dry Out", hash: "#dry-out", name: { en: "Dry out", fr: "Séchage", ar: "التجفيف" },
    kw: ["sechage", "secher", "mise en chauffe", "dry out", "dryout", "drying", "heat up", "تجفيف"] },
  { solution: "Training", hash: "#training", name: { en: "Training", fr: "Formation", ar: "التدريب" },
    kw: ["formation", "training", "!train", "تدريب", "تكوين"] },
  { solution: "Mechanical Installations & Maintenance", hash: "#mechanical-installation", name: { en: "Mechanical works & maintenance", fr: "Travaux mécaniques et maintenance", ar: "الأعمال الميكانيكية والصيانة" },
    kw: ["mecanique", "maintenance", "reparation", "renovation", "chaudronnerie", "soudure", "montage", "mechanical", "repair", "welding", "صيانه", "ميكانيك", "اصلاح", "لحام"] },
  { solution: "Lowering CO₂ emissions", hash: "#co2-reduction", name: { en: "Lowering CO₂ emissions", fr: "Réduction des émissions de CO₂", ar: "خفض انبعاثات ثاني أكسيد الكربون" },
    kw: ["co2", "carbone", "decarbon", "emission", "efficacite energetique", "energie", "carbon", "energy", "انبعاث", "كربون", "طاقه"] },
  { solution: "Rope Access Works", hash: "#rope-access", name: { en: "Rope access works", fr: "Travaux sur corde", ar: "أعمال الوصول بالحبال" },
    kw: ["corde", "cordiste", "hauteur", "echafaudage", "!rope", "abseil", "scaffold", "حبال", "حبل", "سقالات"] },
];

/** Quote steps: the sector is written into the form's "Main business activity"; the equipment and the
    service are the first equipment card's "Equipment type" and "Main purpose" (values of contact-form.ts). */
export const QUOTE_SECTORS: L3[] = [
  { en: "Cement plant", fr: "Cimenterie", ar: "مصنع إسمنت" },
  { en: "Oil, gas and refining", fr: "Pétrole, gaz et raffinage", ar: "النفط والغاز والتكرير" },
  { en: "Steel and metals", fr: "Sidérurgie et métallurgie", ar: "الحديد والصلب والمعادن" },
  { en: "Chemicals, fertilisers and ammonia", fr: "Chimie, engrais et ammoniac", ar: "الكيمياء والأسمدة والأمونيا" },
  { en: "Other industry", fr: "Autre industrie", ar: "صناعة أخرى" },
];
export const QUOTE_EQUIPMENT = ["kiln", "boiler", "reactor", "duct", "stack", "other"] as const;
export const QUOTE_PURPOSES = ["inspection", "supply", "installation", "rehabilitation", "maintenance", "study", "other"] as const;

/** sessionStorage key the quote form reads once, and the event it listens to when it is already open. */
export const QUOTE_PREFILL_KEY = "rt-quote-prefill";
export const QUOTE_PREFILL_EVENT = "rt-quote-prefill";
export type QuotePrefill = { activity?: string; equipType?: string; purpose?: string };

export const CHAT_UI = {
  en: {
    open: "Open the REFRATECH assistant", close: "Close the assistant",
    title: "REFRATECH assistant", subtitle: "Automatic answers",
    welcome: "Hello and welcome to REFRATECH! I can answer your questions about our services and references, and help you request a quote.",
    privacy: "Don't type contact details or confidential information here. To be called back, use the quote form.",
    placeholder: "Type your question…", send: "Send", you: "You", bot: "Assistant",
    menuServices: "Discover our services", menuQuote: "Request a quote", menuContact: "Contact an expert", menuRefs: "Our references",
    back: "Main menu", more: "Learn more",
    quoteSector: "To prepare your request: which sector do you work in?",
    quoteEquip: "Which equipment is concerned?",
    quotePurpose: "Which service do you need?",
    dontKnow: "I don't know",
    recap: "Summary — Sector: {sector} · Equipment: {equip} · Service: {purpose}. You'll add your contact details in the form.",
    notSpecified: "not specified",
    go: "Continue to the form", edit: "Change", cancel: "Cancel",
    phones: "Phone", emails: "E-mail", addresses: "Offices",
    personal: "For your privacy, don't write your contact details here. Use the quote form or call us:",
    notFound: "I didn't find an answer to that. Rephrase it in a few words, choose a topic below or contact our team.",
    refsFound: "Yes, REFRATECH has already worked for: {list}.",
    refsMore: "and {n} more",
    loading: "Loading…",
    typing: "REFRATECH is typing…",
    feedbackQ: "Did we answer your question?", yes: "Yes", no: "No",
    feedbackYes: "Thank you! Can I help you with anything else?",
    helpQ: "How can I help you?", closeChat: "End the conversation",
    error: "The assistant couldn't load. You can contact us directly:",
  },
  fr: {
    open: "Ouvrir l'assistant REFRATECH", close: "Fermer l'assistant",
    title: "Assistant REFRATECH", subtitle: "Réponses automatiques",
    welcome: "Bonjour et bienvenue chez REFRATECH ! Je réponds à vos questions sur nos services et nos références, et je vous aide à demander un devis.",
    privacy: "Ne saisissez ici ni coordonnées ni information confidentielle. Pour être recontacté, utilisez le formulaire de devis.",
    placeholder: "Écrivez votre question…", send: "Envoyer", you: "Vous", bot: "Assistant",
    menuServices: "Découvrir nos services", menuQuote: "Demander un devis", menuContact: "Contacter un expert", menuRefs: "Nos références",
    back: "Menu principal", more: "En savoir plus",
    quoteSector: "Pour préparer votre demande : dans quel secteur travaillez-vous ?",
    quoteEquip: "Quel équipement est concerné ?",
    quotePurpose: "Quelle prestation souhaitez-vous ?",
    dontKnow: "Je ne sais pas",
    recap: "Récapitulatif — Secteur : {sector} · Équipement : {equip} · Prestation : {purpose}. Vous compléterez vos coordonnées dans le formulaire.",
    notSpecified: "non précisé",
    go: "Continuer vers le formulaire", edit: "Modifier", cancel: "Annuler",
    phones: "Téléphone", emails: "E-mail", addresses: "Bureaux",
    personal: "Pour votre confidentialité, n'écrivez pas vos coordonnées ici. Utilisez le formulaire de devis ou appelez-nous :",
    notFound: "Je n'ai pas trouvé de réponse à cette question. Reformulez-la en quelques mots, choisissez un sujet ci-dessous ou contactez notre équipe.",
    refsFound: "Oui, REFRATECH a déjà travaillé pour : {list}.",
    refsMore: "et {n} autres",
    loading: "Chargement…",
    typing: "REFRATECH écrit…",
    feedbackQ: "Avons-nous répondu à votre question ?", yes: "Oui", no: "Non",
    feedbackYes: "Merci ! Puis-je vous aider pour autre chose ?",
    helpQ: "Comment puis-je vous aider ?", closeChat: "Fermer la conversation",
    error: "L'assistant n'a pas pu se charger. Vous pouvez nous contacter directement :",
  },
  ar: {
    open: "فتح مساعد REFRATECH", close: "إغلاق المساعد",
    title: "مساعد REFRATECH", subtitle: "ردود تلقائية",
    welcome: "مرحبًا بكم في REFRATECH! أجيب عن أسئلتكم حول خدماتنا ومراجعنا، وأساعدكم في طلب عرض سعر.",
    privacy: "لا تكتب هنا بيانات الاتصال أو أي معلومات سرية. ليتم الاتصال بك، استعمل استمارة طلب عرض السعر.",
    placeholder: "اكتب سؤالك…", send: "إرسال", you: "أنت", bot: "المساعد",
    menuServices: "اكتشف خدماتنا", menuQuote: "اطلب عرض سعر", menuContact: "تواصل مع خبير", menuRefs: "مراجعنا",
    back: "القائمة الرئيسية", more: "اعرف المزيد",
    quoteSector: "لتحضير طلبك: في أي قطاع تعمل؟",
    quoteEquip: "ما هو التجهيز المعني؟",
    quotePurpose: "ما هي الخدمة التي تحتاجها؟",
    dontKnow: "لا أعرف",
    recap: "الملخّص — القطاع: {sector} · التجهيز: {equip} · الخدمة: {purpose}. ستُكمل بيانات الاتصال في الاستمارة.",
    notSpecified: "غير محدد",
    go: "المتابعة إلى الاستمارة", edit: "تعديل", cancel: "إلغاء",
    phones: "الهاتف", emails: "البريد الإلكتروني", addresses: "المكاتب",
    personal: "حفاظًا على سرية بياناتك، لا تكتب معلومات الاتصال هنا. استعمل استمارة طلب عرض السعر أو اتصل بنا:",
    notFound: "لم أجد إجابة عن هذا السؤال. أعد صياغته في بضع كلمات، أو اختر موضوعًا أدناه، أو تواصل مع فريقنا.",
    refsFound: "نعم، سبق لـREFRATECH العمل لصالح: {list}.",
    refsMore: "و{n} آخرين",
    loading: "جارٍ التحميل…",
    typing: "REFRATECH يكتب…",
    feedbackQ: "هل أجبنا عن سؤالك؟", yes: "نعم", no: "لا",
    feedbackYes: "شكرًا! هل يمكنني مساعدتك في شيء آخر؟",
    helpQ: "كيف يمكنني مساعدتك؟", closeChat: "إغلاق المحادثة",
    error: "تعذّر تحميل المساعد. يمكنك التواصل معنا مباشرة:",
  },
} satisfies Record<"en" | "fr" | "ar", Record<string, string>>;

export type ChatUi = (typeof CHAT_UI)["en"];
