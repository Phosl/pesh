import type { WorkRecord } from "@/domain/content";

import { media } from "./media";
import { sources } from "./sources";

const artistCredit = {
  role: { en: "Artist", it: "Artista", he: "אמן" },
  name: "Lior Bentov / PESH",
} as const;

export const objectWorks = [
  {
    id: "work-ceramic-wall-study-2026",
    slug: "ceramic-wall-study-2026",
    medium: "ceramic",
    title: {
      en: "Ceramic Wall Study",
      it: "Studio per parete in ceramica",
      he: "עבודת קיר מקרמיקה",
    },
    summary: {
      en: "A modular ceramic composition carries PESH’s language from the city wall into the interior.",
      it: "Una composizione ceramica modulare porta il linguaggio di PESH dal muro urbano allo spazio interno.",
      he: "קומפוזיציה מודולרית מקרמיקה מעבירה את השפה של PESH מקיר העיר אל חלל הפנים.",
    },
    description: {
      en: "Shaped ceramic units form an architectural figure through shifts of surface, relief and glaze. The title, dimensions and precise materials are temporary editorial labels pending confirmation by the artist.",
      it: "Moduli ceramici sagomati formano una figura architettonica attraverso variazioni di superficie, rilievo e smalto. Titolo, dimensioni e materiali precisi sono indicazioni editoriali temporanee in attesa di conferma dell’artista.",
      he: "יחידות קרמיקה מעוצבות יוצרות דמות אדריכלית באמצעות שינויי פני שטח, תבליט וזיגוג. השם, המידות והחומרים המדויקים הם פרטי עריכה זמניים שממתינים לאישור האמן.",
    },
    location: {
      en: "Studio; location to be confirmed",
      it: "Studio; luogo da confermare",
      he: "סטודיו; המיקום לאישור",
    },
    year: 2026,
    technique: {
      en: "Ceramic wall modules; clay and glaze details to be confirmed",
      it: "Moduli ceramici a parete; argilla e smalti da confermare",
      he: "יחידות קרמיקה לקיר; פרטי החומר והזיגוג לאישור",
    },
    palette: ["#365b4f", "#c47a3c", "#dedbd2"],
    gallery: [
      media.ceramicWall01,
      media.ceramicWall02,
      media.ceramicWall03,
      media.ceramicWallProcess,
    ],
    credits: [artistCredit],
    sources: [sources.ceramicInstagram],
    editorialStatus: "published",
    factsStatus: "unconfirmed",
    featured: true,
    sortOrder: 50,
  },
  {
    id: "work-spray-on-mdf-2018",
    slug: "spray-on-mdf-2018",
    medium: "studio",
    title: {
      en: "Spray on MDF",
      it: "Spray su MDF",
      he: "ספריי על MDF",
    },
    summary: {
      en: "A layered wall object gives physical depth to PESH’s geometric system.",
      it: "Un oggetto a parete stratificato dà profondità fisica al sistema geometrico di PESH.",
      he: "אובייקט קיר שכבתי מעניק עומק פיזי למערכת הגאומטרית של PESH.",
    },
    description: {
      en: "Cut MDF elements overlap into a compact figure, carrying recurring shapes, plants and architectural steps away from the flat painted surface.",
      it: "Elementi in MDF tagliato si sovrappongono in una figura compatta, portando forme ricorrenti, piante e gradini architettonici oltre la superficie dipinta.",
      he: "חלקי MDF חתוכים חופפים ויוצרים דמות קומפקטית, שמוציאה צורות חוזרות, צמחים ומדרגות אדריכליות מעבר לפני השטח המצוירים.",
    },
    location: {
      en: "Mister Freeze exhibition; city to be confirmed",
      it: "Mostra Mister Freeze; città da confermare",
      he: "תערוכת Mister Freeze; העיר לאישור",
    },
    year: 2018,
    technique: {
      en: "Spray paint on cut MDF",
      it: "Vernice spray su MDF sagomato",
      he: "צבע ספריי על MDF חתוך",
    },
    palette: ["#dd302c", "#3b806e", "#2d3035"],
    gallery: [media.studioMdf],
    credits: [artistCredit],
    sources: [sources.studioMdfInstagram],
    editorialStatus: "published",
    factsStatus: "partially-verified",
    featured: false,
    sortOrder: 60,
  },
] as const satisfies readonly WorkRecord[];
