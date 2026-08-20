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
    en: "Lior Bentov, known as PESH, is a multidisciplinary artist based in Tel Aviv. His work moves between public spaces, museums, digital platforms and the studio.",
    it: "Lior Bentov, conosciuto come PESH, è un artista multidisciplinare con base a Tel Aviv. Il suo lavoro attraversa spazi pubblici, musei, piattaforme digitali e studio.",
    he: "ליאור בנטוב, המכונה PESH, הוא אמן רב־תחומי המתגורר בתל אביב. עבודתו נעה בין מרחבים ציבוריים, מוזיאונים, פלטפורמות דיגיטליות והסטודיו.",
  },
  practice: {
    en: "PESH works with a self-defined system of balance, weight and color, adapting it to the architecture and atmosphere already present in each place. Across monumental murals and intimate objects, structure becomes a way to connect artwork, setting and viewer.",
    it: "PESH lavora con un sistema personale di equilibrio, peso e colore, adattandolo all’architettura e all’atmosfera già presenti in ogni luogo. Dai murales monumentali agli oggetti più intimi, la struttura diventa un modo per mettere in relazione opera, contesto e osservatore.",
    he: "PESH עובד עם מערכת אישית של איזון, משקל וצבע ומתאים אותה לאדריכלות ולאווירה שכבר קיימות בכל מקום. מציורי קיר מונומנטליים ועד אובייקטים אינטימיים, המבנה מחבר בין היצירה, הסביבה והצופה.",
  },
  instagramUrl: "https://www.instagram.com/pesh_studio/",
  sources: [sources.public1, sources.ynetProfile],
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
