import type {
  Locale,
  LocalizedText,
  MediaKitAssetKind,
  WorkMedium,
} from "@/domain/content";

export const locales = ["en", "it", "he"] as const satisfies readonly Locale[];
export const defaultLocale = "en" satisfies Locale;

export type LocaleDirection = "ltr" | "rtl";

export interface UiDictionary {
  readonly localeName: string;
  readonly nav: {
    readonly home: string;
    readonly works: string;
    readonly shop: string;
    readonly studio: string;
    readonly commissions: string;
    readonly downloads: string;
    readonly menu: string;
    readonly close: string;
  };
  readonly common: {
    readonly viewProject: string;
    readonly viewAllWorks: string;
    readonly previousProject: string;
    readonly nextProject: string;
    readonly notConfirmed: string;
    readonly previewOnly: string;
    readonly imageCredit: string;
    readonly year: string;
    readonly location: string;
    readonly technique: string;
    readonly sources: string;
    readonly back: string;
    readonly skipToContent: string;
    readonly primaryNavigation: string;
    readonly languageNavigation: string;
    readonly mobileNavigation: string;
    readonly gallery: string;
    readonly projectNavigation: string;
    readonly source: string;
    readonly notFoundTitle: string;
    readonly notFoundBody: string;
    readonly errorLabel: string;
    readonly errorTitle: string;
    readonly errorBody: string;
    readonly tryAgain: string;
    readonly loading: string;
    readonly privatePreview: string;
    readonly projectPalette: string;
  };
  readonly home: {
    readonly eyebrow: string;
    readonly title: string;
    readonly intro: string;
    readonly selectedWorks: string;
    readonly practiceTitle: string;
    readonly practiceBody: string;
    readonly commissionCta: string;
    readonly availableWorksCta: string;
  };
  readonly works: {
    readonly eyebrow: string;
    readonly title: string;
    readonly intro: string;
    readonly filters: Readonly<Record<WorkMedium | "all", string>>;
    readonly empty: string;
  };
  readonly shop: {
    readonly eyebrow: string;
    readonly title: string;
    readonly intro: string;
    readonly demoNotice: string;
    readonly requestWork: string;
    readonly edition: string;
    readonly priceNotice: string;
  };
  readonly studio: {
    readonly eyebrow: string;
    readonly title: string;
    readonly practice: string;
    readonly selectedCv: string;
    readonly instagram: string;
    readonly mediaKitCta: string;
  };
  readonly mediaKit: {
    readonly eyebrow: string;
    readonly title: string;
    readonly intro: string;
    readonly draftBadge: string;
    readonly draftNotice: string;
    readonly download: string;
    readonly unavailable: string;
    readonly version: string;
    readonly updated: string;
    readonly fileDetails: string;
    readonly kinds: Readonly<Record<MediaKitAssetKind, string>>;
  };
  readonly commissions: {
    readonly eyebrow: string;
    readonly title: string;
    readonly intro: string;
    readonly draftNotice: string;
    readonly fields: {
      readonly requestType: string;
      readonly spaceType: string;
      readonly location: string;
      readonly dimensions: string;
      readonly budget: string;
      readonly timeline: string;
      readonly name: string;
      readonly email: string;
      readonly message: string;
    };
    readonly saveDraft: string;
    readonly clearDraft: string;
    readonly saved: string;
  };
  readonly footer: {
    readonly statement: string;
    readonly preview: string;
  };
}

const dictionaries = {
  en: {
    localeName: "English",
    nav: {
      home: "Home",
      works: "Works",
      shop: "Available works",
      studio: "Studio",
      commissions: "Commissions",
      downloads: "Downloads",
      menu: "Menu",
      close: "Close",
    },
    common: {
      viewProject: "View project",
      viewAllWorks: "View all works",
      previousProject: "Previous project",
      nextProject: "Next project",
      notConfirmed: "Details to be confirmed",
      previewOnly: "Preview only",
      imageCredit: "Image credit",
      year: "Year",
      location: "Location",
      technique: "Technique",
      sources: "Sources",
      back: "Back",
      skipToContent: "Skip to content",
      primaryNavigation: "Primary navigation",
      languageNavigation: "Languages",
      mobileNavigation: "Mobile navigation",
      gallery: "Gallery",
      projectNavigation: "Project navigation",
      source: "Source",
      notFoundTitle: "Page not found",
      notFoundBody: "This page may have moved or may not be part of the current preview.",
      errorLabel: "Error",
      errorTitle: "Something shifted.",
      errorBody: "The page could not be loaded. Any saved brief remains on this device.",
      tryAgain: "Try again",
      loading: "Loading",
      privatePreview: "Private preview",
      projectPalette: "Project palette",
    },
    home: {
      eyebrow: "Art in dialogue with place",
      title: "Murals, ceramics and prints by Lior Bentov.",
      intro:
        "Murals, ceramics, prints and studio works shaped by balance, weight and color.",
      selectedWorks: "Selected works",
      practiceTitle: "One language, many scales",
      practiceBody:
        "From an eight-storey facade to an object held in the hand, each work begins with the rhythm already present in its surroundings.",
      commissionCta: "Commission a work",
      availableWorksCta: "Available works",
    },
    works: {
      eyebrow: "Archive",
      title: "Works in public and private space",
      intro:
        "A living selection of murals and objects. Preview records are being completed with the artist.",
      filters: {
        all: "All",
        mural: "Murals",
        ceramic: "Ceramics",
        print: "Prints",
        studio: "Studio",
      },
      empty: "No published works in this section yet.",
    },
    shop: {
      eyebrow: "Available works",
      title: "Objects and editions",
      intro:
        "A preview selection of ceramics and paper works. Requests begin a conversation with the studio.",
      demoNotice:
        "Preview catalogue: prices and availability are demonstrative and no order or payment is created.",
      requestWork: "Request this work",
      edition: "Edition",
      priceNotice: "Preview price — to be confirmed",
    },
    studio: {
      eyebrow: "Studio",
      title: "A visual system that listens to its setting",
      practice: "Practice",
      selectedCv: "Selected CV & press",
      instagram: "Follow PESH on Instagram",
      mediaKitCta: "Open downloads",
    },
    mediaKit: {
      eyebrow: "Downloads",
      title: "Brand and press downloads",
      intro:
        "Brand guidance, a concise artist brochure and logo exports prepared for editorial and professional use.",
      draftBadge: "Draft",
      draftNotice:
        "Draft downloads are available for review only while the studio finalizes these files.",
      download: "Download",
      unavailable: "Download unavailable",
      version: "Version",
      updated: "Updated",
      fileDetails: "File details",
      kinds: {
        brandbook: "Brand book",
        brochure: "Brochure",
        "logo-pack": "Logo pack",
      },
    },
    commissions: {
      eyebrow: "Commissions",
      title: "Bring a place into the work",
      intro:
        "Share the context, dimensions and timing. The brief stays on this device until you decide to contact the studio.",
      draftNotice: "This preview saves drafts only in your browser. Nothing is sent.",
      fields: {
        requestType: "Request type",
        spaceType: "Type of space",
        location: "Location",
        dimensions: "Approximate dimensions",
        budget: "Budget range",
        timeline: "Timing",
        name: "Name",
        email: "Email",
        message: "Tell us about the place or work",
      },
      saveDraft: "Save draft",
      clearDraft: "Clear draft",
      saved: "Draft saved on this device",
    },
    footer: {
      statement: "PESH — multidisciplinary artist, Tel Aviv",
      preview: "Private editorial preview",
    },
  },
  it: {
    localeName: "Italiano",
    nav: {
      home: "Home",
      works: "Opere",
      shop: "Opere disponibili",
      studio: "Studio",
      commissions: "Commissioni",
      downloads: "Download",
      menu: "Menu",
      close: "Chiudi",
    },
    common: {
      viewProject: "Vedi il progetto",
      viewAllWorks: "Vedi tutte le opere",
      previousProject: "Progetto precedente",
      nextProject: "Progetto successivo",
      notConfirmed: "Dettagli da confermare",
      previewOnly: "Solo anteprima",
      imageCredit: "Credito immagine",
      year: "Anno",
      location: "Luogo",
      technique: "Tecnica",
      sources: "Fonti",
      back: "Indietro",
      skipToContent: "Vai al contenuto",
      primaryNavigation: "Navigazione principale",
      languageNavigation: "Lingue",
      mobileNavigation: "Navigazione mobile",
      gallery: "Galleria",
      projectNavigation: "Navigazione tra i progetti",
      source: "Fonte",
      notFoundTitle: "Pagina non trovata",
      notFoundBody: "Questa pagina potrebbe essere stata spostata o non fare parte dell’anteprima attuale.",
      errorLabel: "Errore",
      errorTitle: "Qualcosa si è spostato.",
      errorBody: "Non è stato possibile caricare la pagina. Le bozze salvate restano su questo dispositivo.",
      tryAgain: "Riprova",
      loading: "Caricamento",
      privatePreview: "Anteprima privata",
      projectPalette: "Palette del progetto",
    },
    home: {
      eyebrow: "Arte in dialogo con il luogo",
      title: "Murales, ceramiche e stampe di Lior Bentov.",
      intro:
        "Murales, ceramiche, stampe e lavori di studio guidati da equilibrio, peso e colore.",
      selectedWorks: "Opere selezionate",
      practiceTitle: "Un linguaggio, molte scale",
      practiceBody:
        "Da una facciata di otto piani a un oggetto tra le mani, ogni lavoro nasce dal ritmo già presente nello spazio.",
      commissionCta: "Commissiona un’opera",
      availableWorksCta: "Opere disponibili",
    },
    works: {
      eyebrow: "Archivio",
      title: "Opere nello spazio pubblico e privato",
      intro:
        "Una selezione viva di murales e oggetti. Le schede in anteprima vengono completate insieme all’artista.",
      filters: {
        all: "Tutte",
        mural: "Murales",
        ceramic: "Ceramiche",
        print: "Stampe",
        studio: "Studio",
      },
      empty: "Non ci sono ancora opere pubblicate in questa sezione.",
    },
    shop: {
      eyebrow: "Opere disponibili",
      title: "Oggetti ed edizioni",
      intro:
        "Una selezione in anteprima di ceramiche e lavori su carta. Ogni richiesta apre un dialogo con lo studio.",
      demoNotice:
        "Catalogo demo: prezzi e disponibilità sono indicativi e non viene creato alcun ordine o pagamento.",
      requestWork: "Richiedi quest’opera",
      edition: "Edizione",
      priceNotice: "Prezzo demo — da confermare",
    },
    studio: {
      eyebrow: "Studio",
      title: "Un sistema visivo che ascolta il contesto",
      practice: "Pratica",
      selectedCv: "CV e stampa selezionati",
      instagram: "Segui PESH su Instagram",
      mediaKitCta: "Apri i download",
    },
    mediaKit: {
      eyebrow: "Download",
      title: "Download per stampa e partner",
      intro:
        "Linee guida del marchio, brochure sintetica dell’artista e logo preparati per uso editoriale e professionale.",
      draftBadge: "Bozza",
      draftNotice:
        "I download in bozza sono disponibili solo per revisione mentre lo studio finalizza i file.",
      download: "Scarica",
      unavailable: "Download non disponibile",
      version: "Versione",
      updated: "Aggiornato",
      fileDetails: "Dettagli del file",
      kinds: {
        brandbook: "Brand book",
        brochure: "Brochure",
        "logo-pack": "Pacchetto logo",
      },
    },
    commissions: {
      eyebrow: "Commissioni",
      title: "Portiamo il luogo dentro l’opera",
      intro:
        "Raccontaci il contesto, le dimensioni e le tempistiche. Il brief resta su questo dispositivo finché non decidi di contattare lo studio.",
      draftNotice:
        "Questa anteprima salva le bozze solo nel browser. Non viene inviato nulla.",
      fields: {
        requestType: "Tipo di richiesta",
        spaceType: "Tipo di spazio",
        location: "Luogo",
        dimensions: "Dimensioni indicative",
        budget: "Fascia di budget",
        timeline: "Tempistiche",
        name: "Nome",
        email: "Email",
        message: "Raccontaci il luogo o l’opera",
      },
      saveDraft: "Salva bozza",
      clearDraft: "Cancella bozza",
      saved: "Bozza salvata su questo dispositivo",
    },
    footer: {
      statement: "PESH — artista multidisciplinare, Tel Aviv",
      preview: "Anteprima editoriale privata",
    },
  },
  he: {
    localeName: "עברית",
    nav: {
      home: "בית",
      works: "עבודות",
      shop: "עבודות זמינות",
      studio: "סטודיו",
      commissions: "עבודות בהזמנה",
      downloads: "הורדות",
      menu: "תפריט",
      close: "סגירה",
    },
    common: {
      viewProject: "לצפייה בפרויקט",
      viewAllWorks: "לכל העבודות",
      previousProject: "הפרויקט הקודם",
      nextProject: "הפרויקט הבא",
      notConfirmed: "פרטים לאישור",
      previewOnly: "תצוגה מקדימה בלבד",
      imageCredit: "קרדיט צילום",
      year: "שנה",
      location: "מיקום",
      technique: "טכניקה",
      sources: "מקורות",
      back: "חזרה",
      skipToContent: "דילוג לתוכן",
      primaryNavigation: "ניווט ראשי",
      languageNavigation: "שפות",
      mobileNavigation: "ניווט לנייד",
      gallery: "גלריה",
      projectNavigation: "ניווט בין פרויקטים",
      source: "מקור",
      notFoundTitle: "העמוד לא נמצא",
      notFoundBody: "ייתכן שהעמוד הועבר או שאינו חלק מהתצוגה המקדימה הנוכחית.",
      errorLabel: "שגיאה",
      errorTitle: "משהו זז ממקומו.",
      errorBody: "לא ניתן היה לטעון את העמוד. כל טיוטה שנשמרה נשארת במכשיר הזה.",
      tryAgain: "ניסיון נוסף",
      loading: "טוען",
      privatePreview: "תצוגה מקדימה פרטית",
      projectPalette: "לוח הצבעים של הפרויקט",
    },
    home: {
      eyebrow: "אמנות בדיאלוג עם המקום",
      title: "ציורי קיר, קרמיקה והדפסים מאת ליאור בנטוב.",
      intro:
        "ציורי קיר, קרמיקה, הדפסים ועבודות סטודיו שנוצרים מתוך איזון, משקל וצבע.",
      selectedWorks: "עבודות נבחרות",
      practiceTitle: "שפה אחת, קני מידה רבים",
      practiceBody:
        "מחזית בת שמונה קומות ועד חפץ שמחזיקים ביד — כל עבודה מתחילה בקצב שכבר קיים בסביבה.",
      commissionCta: "הזמנת עבודה",
      availableWorksCta: "עבודות זמינות",
    },
    works: {
      eyebrow: "ארכיון",
      title: "עבודות במרחב הציבורי והפרטי",
      intro:
        "מבחר חי של ציורי קיר וחפצים. פרטי התצוגה המקדימה מושלמים יחד עם האמן.",
      filters: {
        all: "הכול",
        mural: "ציורי קיר",
        ceramic: "קרמיקה",
        print: "הדפסים",
        studio: "סטודיו",
      },
      empty: "עדיין אין עבודות שפורסמו בחלק זה.",
    },
    shop: {
      eyebrow: "עבודות זמינות",
      title: "חפצים ומהדורות",
      intro:
        "מבחר ראשוני של עבודות קרמיקה ונייר. כל בקשה פותחת שיחה עם הסטודיו.",
      demoNotice:
        "קטלוג תצוגה: המחירים והזמינות להמחשה בלבד, ולא נוצרים הזמנה או תשלום.",
      requestWork: "בקשה לגבי עבודה זו",
      edition: "מהדורה",
      priceNotice: "מחיר תצוגה — לאישור",
    },
    studio: {
      eyebrow: "סטודיו",
      title: "מערכת חזותית שמקשיבה לסביבה",
      practice: "פרקטיקה",
      selectedCv: "קורות חיים ותקשורת נבחרים",
      instagram: "PESH באינסטגרם",
      mediaKitCta: "לפתיחת ההורדות",
    },
    mediaKit: {
      eyebrow: "הורדות",
      title: "הורדות לעיתונות ולשותפים",
      intro:
        "הנחיות מותג, חוברת אמן תמציתית וקובצי לוגו שהוכנו לשימוש מערכתי ומקצועי.",
      draftBadge: "טיוטה",
      draftNotice:
        "הורדות הטיוטה זמינות לעיון בלבד בזמן שהסטודיו משלים את הקבצים.",
      download: "הורדה",
      unavailable: "ההורדה אינה זמינה",
      version: "גרסה",
      updated: "עודכן",
      fileDetails: "פרטי הקובץ",
      kinds: {
        brandbook: "ספר מותג",
        brochure: "חוברת",
        "logo-pack": "ערכת לוגו",
      },
    },
    commissions: {
      eyebrow: "עבודות בהזמנה",
      title: "מכניסים את המקום אל תוך העבודה",
      intro:
        "ספרו לנו על ההקשר, המידות ולוח הזמנים. הבריף נשאר במכשיר עד שתחליטו ליצור קשר עם הסטודיו.",
      draftNotice:
        "בתצוגה זו הטיוטה נשמרת רק בדפדפן. דבר אינו נשלח.",
      fields: {
        requestType: "סוג הבקשה",
        spaceType: "סוג החלל",
        location: "מיקום",
        dimensions: "מידות משוערות",
        budget: "טווח תקציב",
        timeline: "לוח זמנים",
        name: "שם",
        email: "אימייל",
        message: "ספרו לנו על המקום או העבודה",
      },
      saveDraft: "שמירת טיוטה",
      clearDraft: "מחיקת טיוטה",
      saved: "הטיוטה נשמרה במכשיר זה",
    },
    footer: {
      statement: "PESH — אמן רב־תחומי, תל אביב",
      preview: "תצוגה מערכתית פרטית",
    },
  },
} as const satisfies Readonly<Record<Locale, UiDictionary>>;

export function isLocale(value: string): value is Locale {
  return locales.some((locale) => locale === value);
}

export function getDictionary(locale: Locale): UiDictionary {
  return dictionaries[locale];
}

export function getLocaleDirection(locale: Locale): LocaleDirection {
  return locale === "he" ? "rtl" : "ltr";
}

export function localizeText(value: LocalizedText, locale: Locale): string {
  return value[locale] || value[defaultLocale];
}

export function localizePath(pathname: string, locale: Locale): string {
  const suffixIndex = pathname.search(/[?#]/u);
  const pathWithLeadingSlash =
    suffixIndex === -1 ? pathname : pathname.slice(0, suffixIndex);
  const suffix = suffixIndex === -1 ? "" : pathname.slice(suffixIndex);
  const segments = (pathWithLeadingSlash || "/").split("/");

  if (segments[0] !== "") segments.unshift("");

  if (segments[1] && isLocale(segments[1])) {
    segments[1] = locale;
  } else {
    segments.splice(1, 0, locale);
  }

  return `${segments.join("/") || "/"}${suffix}`;
}
