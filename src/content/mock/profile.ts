import type { CvEntry, SiteProfile } from "@/domain/content";

import { sources } from "./sources";

export const siteProfile = {
  name: "PESH",
  artistName: "Lior Bentov",
  base: {
    en: "Tel Aviv, Israel",
    it: "Tel Aviv, Israele",
    he: "תל אביב, ישראל",
  },
  biography: {
    en: "PESH is a multidisciplinary artist working across murals, painting, sculpture and installation. Born in Ukraine and raised in Israel, his work develops a consistent language of geometric form and color across studio works and large-scale interventions in architectural and public space, including projects in Frankfurt, Paris, New York and Jerusalem.",
    it: "PESH è un artista multidisciplinare che lavora tra murales, pittura, scultura e installazione. Nato in Ucraina e cresciuto in Israele, sviluppa un linguaggio coerente di forme geometriche e colore, applicato sia alle opere in studio sia a interventi di grande scala nello spazio architettonico e pubblico, con progetti a Francoforte, Parigi, New York e Gerusalemme.",
    he: "PESH הוא אמן רב־תחומי הפועל בציורי קיר, ציור, פיסול ומיצב. הוא נולד באוקראינה וגדל בישראל, ובעבודתו מפתח שפה עקבית של צורה גאומטרית וצבע, המופיעה הן בעבודות סטודיו והן בהתערבויות רחבות־היקף במרחבים אדריכליים וציבוריים, ובהן פרויקטים בפרנקפורט, פריז, ניו יורק וירושלים.",
  },
  practice: {
    en: "PESH engages with architecture as both surface and structure. Western minimalist poster design and Soviet constructivism inform compositions built from geometric systems and carefully calibrated color relationships. Works typically begin in the studio through reduction and precise adjustment, then extend onto buildings, streets and public space in response to each site’s scale, proportion and material. In dense and often chaotic urban environments, strict geometry and subtle organic references introduce order, balance and harmony.",
    it: "PESH considera l’architettura insieme come superficie e struttura. Il design occidentale del manifesto minimalista e il costruttivismo sovietico informano composizioni costruite attraverso sistemi geometrici e rapporti cromatici calibrati. Le opere nascono di norma in studio, tramite riduzione e regolazioni precise, per poi estendersi su edifici, strade e spazi pubblici in risposta a scala, proporzioni e materia del luogo. Nei contesti urbani densi e spesso caotici, geometrie rigorose e sottili richiami organici introducono ordine, equilibrio e armonia.",
    he: "PESH מתייחס לאדריכלות הן כמשטח והן כמבנה. עיצוב כרזות מינימליסטי מערבי וקונסטרוקטיביזם סובייטי משפיעים על קומפוזיציות הבנויות ממערכות גאומטריות ומיחסי צבע מכוילים בקפידה. העבודות מתחילות לרוב בסטודיו, בתהליך של צמצום והתאמות מדויקות, ואז מתרחבות אל בניינים, רחובות ומרחבים ציבוריים בתגובה לקנה המידה, לפרופורציות ולחומר של כל אתר. בסביבות עירוניות צפופות ולעיתים כאוטיות, גאומטריה נוקשה ורמזים אורגניים עדינים מכניסים סדר, איזון והרמוניה.",
  },
  instagramUrl: "https://www.instagram.com/pesh_studio/",
  sources: [sources.officialPortfolio, sources.public1, sources.ynetProfile],
} as const satisfies SiteProfile;

export const cvEntries = [
  {
    id: "cv-education-bezalel-2011",
    year: 2011,
    kind: "education",
    title: {
      en: "Visual Communication studies",
      it: "Studi in Comunicazione Visiva",
      he: "לימודי תקשורת חזותית",
    },
    organization: "Bezalel Academy of Arts and Design",
    location: { en: "Jerusalem", it: "Gerusalemme", he: "ירושלים" },
    source: sources.ynetProfile,
    factsStatus: "verified",
    sortOrder: 50,
  },
  {
    id: "cv-project-mister-freeze-2018",
    year: 2018,
    kind: "exhibition",
    title: {
      en: "Spray paint on MDF at Mister Freeze",
      it: "Spray su MDF a Mister Freeze",
      he: "ספריי על MDF ב-Mister Freeze",
    },
    organization: "Mister Freeze",
    location: {
      en: "Location to be confirmed",
      it: "Luogo da confermare",
      he: "המיקום לאישור",
    },
    source: sources.studioMdfInstagram,
    factsStatus: "partially-verified",
    sortOrder: 40,
  },
  {
    id: "cv-project-imagine-2021",
    year: 2021,
    kind: "project",
    title: { en: "Imagine mural", it: "Murale Imagine", he: "ציור הקיר Imagine" },
    organization: "Murals Art Frankfurt",
    location: {
      en: "Frankfurt am Main, Germany",
      it: "Francoforte sul Meno, Germania",
      he: "פרנקפורט, גרמניה",
    },
    source: sources.imagineFrankfurt,
    factsStatus: "verified",
    sortOrder: 30,
  },
  {
    id: "cv-project-paamonim-2022",
    year: 2022,
    kind: "project",
    title: {
      en: "Paamonim Hotel mural",
      it: "Murale del Paamonim Hotel",
      he: "ציור הקיר במלון פעמונים",
    },
    organization: "Jerusalem Municipality / Paamonim Hotel",
    location: { en: "Jerusalem", it: "Gerusalemme", he: "ירושלים" },
    source: sources.paamonim,
    factsStatus: "verified",
    sortOrder: 20,
  },
  {
    id: "cv-press-ynet-2022",
    year: 2022,
    kind: "press",
    title: {
      en: "From Paris City Hall to the walls of Jerusalem",
      it: "Dal municipio di Parigi ai muri di Gerusalemme",
      he: "מבית העירייה של פריז לקירות ירושלים",
    },
    organization: "Ynet",
    location: { en: "Online", it: "Online", he: "מקוון" },
    source: sources.ynetProfile,
    factsStatus: "verified",
    sortOrder: 10,
  },
] as const satisfies readonly CvEntry[];
