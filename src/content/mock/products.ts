import type { ProductRecord } from "@/domain/content";

import { media } from "./media";

export const products = [
  {
    id: "product-demo-ceramic-wall-study",
    slug: "ceramic-wall-study-demo",
    workId: "work-ceramic-wall-study-2026",
    name: {
      en: "Ceramic Wall Study",
      it: "Studio per parete in ceramica",
      he: "עבודת קיר מקרמיקה",
    },
    description: {
      en: "Request a conversation about a site-specific ceramic configuration. Dimensions and materials are not yet final.",
      it: "Richiedi un confronto su una configurazione ceramica pensata per uno spazio specifico. Dimensioni e materiali non sono ancora definitivi.",
      he: "פתחו שיחה על קומפוזיציית קרמיקה מותאמת למקום. המידות והחומרים עדיין אינם סופיים.",
    },
    priceCents: 180000,
    currency: "EUR",
    priceStatus: "preview",
    edition: {
      en: "Unique commission — demo terms",
      it: "Commissione unica — condizioni demo",
      he: "עבודה יחידה בהזמנה — תנאי הדגמה",
    },
    availability: "preview",
    demo: true,
    media: media.ceramicWall01,
    sortOrder: 10,
  },
  {
    id: "product-demo-ceramic-module-study",
    slug: "ceramic-module-study-demo",
    workId: "work-ceramic-wall-study-2026",
    name: {
      en: "Ceramic Module Study",
      it: "Studio di modulo ceramico",
      he: "מחקר ביחידת קרמיקה",
    },
    description: {
      en: "A demonstrative small-format entry for the request flow. Exact form, size and finish must be agreed with the studio.",
      it: "Una voce dimostrativa in piccolo formato per il flusso di richiesta. Forma, misura e finitura vanno concordate con lo studio.",
      he: "פריט הדגמה בפורמט קטן עבור תהליך הבקשה. הצורה, המידה והגימור ייקבעו עם הסטודיו.",
    },
    priceCents: 42000,
    currency: "EUR",
    priceStatus: "preview",
    edition: {
      en: "Studio proposal — edition to be confirmed",
      it: "Proposta dello studio — edizione da confermare",
      he: "הצעת סטודיו — המהדורה לאישור",
    },
    availability: "preview",
    demo: true,
    media: media.ceramicWall02,
    sortOrder: 20,
  },
  {
    id: "product-demo-mdf-wall-piece",
    slug: "mdf-wall-piece-demo",
    workId: "work-spray-on-mdf-2018",
    name: {
      en: "MDF Wall Piece — Studio Proposal",
      it: "Opera a parete in MDF — proposta studio",
      he: "עבודת קיר מ-MDF — הצעת סטודיו",
    },
    description: {
      en: "A request-only proposal inspired by the documented 2018 studio work; this is not a listing of the original artwork.",
      it: "Una proposta richiedibile ispirata al lavoro di studio documentato nel 2018; non è la vendita dell’opera originale.",
      he: "הצעה לבקשה בלבד בהשראת עבודת הסטודיו המתועדת מ-2018; זו אינה הצעה למכירת העבודה המקורית.",
    },
    priceCents: 95000,
    currency: "EUR",
    priceStatus: "preview",
    edition: {
      en: "Demo proposal — edition to be confirmed",
      it: "Proposta demo — edizione da confermare",
      he: "הצעת הדגמה — המהדורה לאישור",
    },
    availability: "preview",
    demo: true,
    media: media.studioMdf,
    sortOrder: 30,
  },
  {
    id: "product-demo-imagine-paper-edition",
    slug: "imagine-paper-edition-demo",
    workId: "work-imagine-frankfurt",
    name: {
      en: "Imagine — Paper Edition Proposal",
      it: "Imagine — proposta di edizione su carta",
      he: "Imagine — הצעה למהדורה על נייר",
    },
    description: {
      en: "A demonstrative paper-edition concept based on the Frankfurt mural. No edition has been confirmed or placed on sale.",
      it: "Un concept dimostrativo di edizione su carta basato sul murale di Francoforte. Nessuna edizione è stata confermata o messa in vendita.",
      he: "רעיון הדגמה למהדורה על נייר המבוססת על ציור הקיר בפרנקפורט. לא אושרה מהדורה ולא הוצעה למכירה.",
    },
    priceCents: 18000,
    currency: "EUR",
    priceStatus: "preview",
    edition: {
      en: "Demo edition — format and quantity to be confirmed",
      it: "Edizione demo — formato e tiratura da confermare",
      he: "מהדורת הדגמה — הפורמט והכמות לאישור",
    },
    availability: "preview",
    demo: true,
    media: media.imagineFrankfurt,
    sortOrder: 40,
  },
] as const satisfies readonly ProductRecord[];
