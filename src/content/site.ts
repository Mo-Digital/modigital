/**
 * Zentrale Inhalte & Einstellungen für mo-digital.net.
 * Alles, was mit `TODO` markiert ist, muss vor dem Livegang bestätigt werden.
 */

export const site = {
  name: 'MO DIGITAL',
  url: 'https://mo-digital.net',
  email: 'info@mo-digital.net',
  owner: 'Muhammed Emin Hakan',
  ownerShort: 'Mo',
  /** TODO: Stadt/Region bestätigen (alte Seite: „[STADT/REGION]“). null = wird nicht angezeigt. */
  region: null as string | null,
  /** TODO: ladungsfähige Anschrift für Impressum & Datenschutz. */
  address: null as string | null,
  social: [
    // TODO: Handle „modgital“ bestätigen.
    { label: 'Instagram', handle: '@modgital', href: 'https://instagram.com/modgital' },
    { label: 'TikTok', handle: '@modgital', href: 'https://www.tiktok.com/@modgital' },
  ],
  /**
   * Ungeprüfte Zahlen & Testimonials der alten Seite.
   * true  = als klar markierte Platzhalter anzeigen (Entwurf)
   * false = Bereich „Ergebnisse“ komplett ausblenden, bis echte Inhalte vorliegen
   */
  showUnverified: true,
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
    lead: 'Websites, die verkaufen – nicht nur gefallen.',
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
    lead: 'Erst die Richtung. Dann die Umsetzung.',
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

export const principles = [
  { title: 'Direkter Draht', text: 'Du erreichst mich – nicht ein Postfach, nicht ein Ticketsystem.' },
  { title: 'Ein fester Ansprechpartner', text: 'Über das ganze Projekt. Kein Übergeben, kein Neu-Erklären.' },
  { title: 'Keine Agentur-Overheads', text: 'Dein Budget fließt in Ergebnisse, nicht in Strukturen.' },
  { title: 'Transparentes Reporting', text: 'Regelmäßig, verständlich, ehrlich. Auch dann, wenn etwas nicht läuft.' },
];

export const steps = [
  {
    no: '01',
    title: 'Erstgespräch',
    meta: '15–30 Min · kostenlos',
    text: 'Wir klären Ziele, Ausgangslage und ob wir zusammenpassen. Unverbindlich und ohne Verkaufsdruck.',
  },
  {
    no: '02',
    title: 'Strategie',
    meta: 'Individueller Plan',
    text: 'Ein Plan, zugeschnitten auf deine Ziele, dein Budget und deine Zielgruppe. Kein Paket von der Stange.',
  },
  {
    no: '03',
    title: 'Umsetzung & Reporting',
    meta: 'Laufend',
    text: 'Ich setze um, messe und berichte regelmäßig. Ändern sich Ziele oder Markt, ändert sich der Plan.',
  },
];

/** TODO: Alle Werte von der alten Seite – ungeprüft. Bitte bestätigen oder ersetzen. */
export const stats = [
  { value: 150, prefix: '+', suffix: ' %', label: 'Reichweite im Schnitt', verified: false },
  { value: 20, prefix: '', suffix: '+', label: 'Betreute Kanäle', verified: false },
  { value: 24, prefix: '', suffix: ' h', label: 'Durchschnittliche Antwortzeit', verified: false },
];

/** TODO: Testimonials der alten Seite – Echtheit & Freigabe der Personen bestätigen. */
export const testimonials = [
  {
    quote: 'Endlich jemand, der wirklich versteht, was mein Business braucht – und es einfach umsetzt.',
    name: 'Lukas Bergmann',
    role: '',
    verified: false,
  },
  {
    quote: 'Schnelle Antworten, klare Kommunikation, sichtbare Ergebnisse. Genau das, was ich gesucht habe.',
    name: 'Aryan Singh',
    role: '',
    verified: false,
  },
  {
    quote: 'Kein Agentur-Blabla, sondern ein Mensch, der sich wirklich kümmert.',
    name: 'Jessica Miller',
    role: '',
    verified: false,
  },
];

const onSite = site.region
  ? `Auf Wunsch treffen wir uns auch persönlich in ${site.region}.`
  : 'Auf Wunsch treffen wir uns auch persönlich.';

export const faqs = [
  {
    q: 'Wie läuft die Zusammenarbeit ab?',
    a: 'In drei Schritten: kostenloses Erstgespräch, individuelle Strategie, dann laufende Umsetzung mit regelmäßigem Reporting. Du weißt jederzeit, woran ich arbeite und was es bringt.',
  },
  {
    q: 'Was kostet das?',
    a: 'Das hängt vom Umfang ab – eine einzelne Leistung oder die komplette Betreuung. Nach dem Erstgespräch bekommst du ein konkretes, unverbindliches Angebot. Ohne versteckte Posten.',
  },
  {
    q: 'Für welche Branchen arbeitest du?',
    a: 'Vor allem für Selbstständige, Dienstleister und kleine Unternehmen. Die Branche ist zweitrangig. Entscheidend sind klare Ziele und dass die Zusammenarbeit passt.',
  },
  {
    q: 'Wann sehe ich erste Ergebnisse?',
    a: 'Erste sichtbare Effekte oft nach wenigen Wochen. Spürbare Ergebnisse wie mehr Anfragen in der Regel nach zwei bis drei Monaten kontinuierlicher Arbeit.',
  },
  {
    q: 'Arbeitest du remote oder vor Ort?',
    a: `Standardmäßig remote – per Videocall, E-Mail oder Telefon. ${onSite}`,
  },
  {
    q: 'Kann ich auch nur eine Leistung buchen?',
    a: 'Ja. Jede Leistung ist einzeln buchbar oder kombinierbar. Wir starten dort, wo der größte Hebel liegt.',
  },
];

export const contactServices = [...services.map((s) => s.title), 'Noch unklar'];
