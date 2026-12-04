/**
 * Zentrale Inhalte & Einstellungen für mo-digital.net.
 */

export const site = {
  name: 'MO DIGITAL',
  url: 'https://mo-digital.net',
  email: 'info@mo-digital.net',
  /** Anzeige auf der Website */
  owner: 'Muhammed Emin H.',
  /** Voller Name – gesetzlich nur in Impressum (§ 5 DDG) und Datenschutz (Art. 13 DSGVO) nötig */
  ownerLegal: 'Muhammed Emin Hakan',
  ownerShort: 'Mo',
  region: 'Heilbronn' as string | null,
  regionLong: 'Heilbronn und Baden-Württemberg',
  address: {
    street: 'Bahnhofstraße 4',
    zip: '74348',
    city: 'Lauffen am Neckar',
    state: 'Baden-Württemberg',
    country: 'DE',
  },
  social: [
    { label: 'Instagram', handle: '@modgital', href: 'https://instagram.com/modgital' },
    { label: 'TikTok', handle: '@modgital', href: 'https://www.tiktok.com/@modgital' },
  ],
};

export const nav = [
  { label: 'Leistungen', href: '/#leistungen' },
  { label: 'Haltung', href: '/#haltung' },
  { label: 'Ablauf', href: '/#ablauf' },
  { label: 'FAQ', href: '/#faq' },
  { label: 'Kontakt', href: '/kontakt/' },
];

export const services = [
  {
    no: '01',
    title: 'Social Media Management',
    short: 'Social',
    lead: 'Kanäle, die man wiedererkennt.',
    body: 'Redaktionsplan, Content-Produktion und Community-Management aus einer Hand. Konsistent im Look, klar in der Botschaft, messbar im Ergebnis.',
    items: ['Strategie & Redaktionsplan', 'Content-Produktion', 'Community-Management', 'Monatliches Reporting'],
  },
  {
    no: '02',
    title: 'Webdesign & Entwicklung',
    short: 'Web',
    lead: 'Websites, die verkaufen.',
    body: 'Schnell, barrierearm, suchmaschinenfreundlich und so gebaut, dass sie Jahre hält. Vom ersten Entwurf bis zur laufenden Pflege.',
    items: ['UX & Design', 'Entwicklung', 'SEO-Grundlagen', 'Pflege & Betreuung'],
  },
  {
    no: '03',
    title: 'Digital Marketing',
    short: 'Marketing',
    lead: 'Sichtbarkeit mit Plan statt Bauchgefühl.',
    body: 'Kampagnen und Leadgenerierung, abgestimmt auf Budget und Zielgruppe. Jeder Euro nachvollziehbar, jede Entscheidung begründet.',
    items: ['Paid Social', 'Leadgenerierung', 'Kampagnen-Setup', 'Auswertung & Optimierung'],
  },
  {
    no: '04',
    title: 'Branding & Digitale Strategie',
    short: 'Brand',
    lead: 'Erst Richtung, dann Umsetzung.',
    body: 'Wer bist du, für wen – und warum du? Aus einer klaren Positionierung entstehen Markenbild, Tonalität und ein Fahrplan für alle Kanäle.',
    items: ['Positionierung', 'Markenidentität', 'Tonalität', 'Digitale Roadmap'],
  },
  {
    no: '05',
    title: 'Kreative Digitallösungen',
    short: 'Kreativ',
    lead: 'Wenn Standard nicht reicht.',
    body: 'Landingpages, Kampagnen-Microsites, Automatisierungen und Formate, die es so noch nicht gibt. Konzipiert für genau ein Ziel: Wirkung.',
    items: ['Landingpages', 'Automatisierung', 'Sonderformate', 'Konzeption'],
  },
];

export const principles = ['Direkter Draht', 'Ein Ansprechpartner', 'Keine Overheads', 'Klares Reporting'];

export const steps = [
  {
    no: '01',
    title: 'Erstgespräch',
    meta: '15–30 Min · kostenlos',
    text: 'Ziele klären, Ausgangslage verstehen.',
  },
  {
    no: '02',
    title: 'Strategie',
    meta: 'Individueller Plan',
    text: 'Ein Plan für dein Ziel, dein Budget, deine Zielgruppe.',
  },
  {
    no: '03',
    title: 'Umsetzung & Reporting',
    meta: 'Laufend',
    text: 'Umsetzen, messen, nachschärfen.',
  },
];

const onSite = site.region
  ? `Im Raum ${site.region} treffen wir uns gern persönlich.`
  : 'Auf Wunsch treffen wir uns auch persönlich.';

export const faqs = [
  {
    q: 'Wie läuft die Zusammenarbeit ab?',
    a: 'Erstgespräch, Strategie, Umsetzung – mit regelmäßigem Reporting. Du weißt immer, woran ich arbeite.',
  },
  {
    q: 'Was kostet das?',
    a: 'Je nach Umfang. Nach dem Erstgespräch bekommst du ein konkretes, unverbindliches Angebot.',
  },
  {
    q: 'Für welche Branchen arbeitest du?',
    a: 'Vor allem für Selbstständige, Dienstleister und kleine Unternehmen. Entscheidend sind klare Ziele, nicht die Branche.',
  },
  {
    q: 'Wann sehe ich erste Ergebnisse?',
    a: 'Erste Effekte oft nach wenigen Wochen, spürbar mehr Anfragen meist nach zwei bis drei Monaten.',
  },
  {
    q: 'Arbeitest du remote oder vor Ort?',
    a: `Meist remote. ${onSite}`,
  },
  {
    q: 'Kann ich auch nur eine Leistung buchen?',
    a: 'Ja. Jede Leistung ist einzeln buchbar – wir starten dort, wo der größte Hebel liegt.',
  },
];

export const contactServices = [...services.map((s) => s.title), 'Noch unklar'];
