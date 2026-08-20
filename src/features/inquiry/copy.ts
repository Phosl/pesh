import type { InquiryLocale } from "@/domain/inquiry";

interface InquiryCopy {
  eyebrow: string;
  title: string;
  lede: string;
  privacy: string;
  kindLegend: string;
  commission: string;
  product: string;
  contactName: string;
  email: string;
  phone: string;
  selectedProduct: string;
  selectedWork: string;
  projectType: string;
  location: string;
  dimensions: string;
  budget: string;
  timeline: string;
  message: string;
  save: string;
  clear: string;
  required: string;
  invalidEmail: string;
  invalidSummary: string;
  saved: string;
  savedInMemory: string;
  cleared: string;
  restored: string;
  storageUnavailable: string;
  corruptStorage: string;
}

export const INQUIRY_COPY = {
  en: {
    eyebrow: "Commissions & available works",
    title: "Start a conversation.",
    lede:
      "Tell us about a wall, a space, or the work you are interested in. This is a private working draft.",
    privacy:
      "Nothing is sent from this form. Saving keeps this draft only on this device.",
    kindLegend: "What are you interested in?",
    commission: "Commission a work",
    product: "Request an available work",
    contactName: "Name",
    email: "Email",
    phone: "Phone (optional)",
    selectedProduct: "Product or edition",
    selectedWork: "Related work (optional)",
    projectType: "Project or space type",
    location: "Location",
    dimensions: "Dimensions (optional)",
    budget: "Budget range (optional)",
    timeline: "Preferred timeline (optional)",
    message: "Tell us more",
    save: "Save draft on this device",
    clear: "Clear draft",
    required: "This field is required.",
    invalidEmail: "Enter a valid email address.",
    invalidSummary: "Please check the highlighted fields.",
    saved: "Draft saved on this device. Nothing has been sent.",
    savedInMemory:
      "Draft kept temporarily for this visit. Browser storage is unavailable and nothing has been sent.",
    cleared: "Draft cleared from this device.",
    restored: "Your saved draft has been restored.",
    storageUnavailable:
      "Browser storage is unavailable. You can still work on the form, but the draft may disappear when you leave.",
    corruptStorage:
      "A damaged saved draft was ignored. You can start again safely.",
  },
  it: {
    eyebrow: "Commissioni e opere disponibili",
    title: "Iniziamo una conversazione.",
    lede:
      "Raccontaci di un muro, uno spazio o dell’opera che ti interessa. Questo è un appunto di lavoro privato.",
    privacy:
      "Da questo modulo non viene inviato nulla. Il salvataggio conserva la bozza solo su questo dispositivo.",
    kindLegend: "Cosa ti interessa?",
    commission: "Commissionare un’opera",
    product: "Richiedere un’opera disponibile",
    contactName: "Nome",
    email: "Email",
    phone: "Telefono (facoltativo)",
    selectedProduct: "Prodotto o edizione",
    selectedWork: "Opera di riferimento (facoltativa)",
    projectType: "Tipo di progetto o spazio",
    location: "Luogo",
    dimensions: "Dimensioni (facoltative)",
    budget: "Fascia di budget (facoltativa)",
    timeline: "Tempistiche desiderate (facoltative)",
    message: "Raccontaci di più",
    save: "Salva la bozza sul dispositivo",
    clear: "Cancella la bozza",
    required: "Questo campo è obbligatorio.",
    invalidEmail: "Inserisci un indirizzo email valido.",
    invalidSummary: "Controlla i campi evidenziati.",
    saved: "Bozza salvata su questo dispositivo. Non è stato inviato nulla.",
    savedInMemory:
      "Bozza conservata temporaneamente per questa visita. La memoria del browser non è disponibile e non è stato inviato nulla.",
    cleared: "Bozza cancellata da questo dispositivo.",
    restored: "La bozza salvata è stata ripristinata.",
    storageUnavailable:
      "La memoria del browser non è disponibile. Puoi compilare il modulo, ma la bozza potrebbe sparire quando esci.",
    corruptStorage:
      "Una bozza danneggiata è stata ignorata. Puoi ricominciare in sicurezza.",
  },
  he: {
    eyebrow: "הזמנות ועבודות זמינות",
    title: "בואו נתחיל שיחה.",
    lede:
      "ספרו לנו על קיר, חלל או יצירה שמעניינת אתכם. זוהי טיוטת עבודה פרטית.",
    privacy:
      "דבר לא נשלח מהטופס הזה. השמירה משאירה את הטיוטה רק במכשיר הזה.",
    kindLegend: "מה מעניין אתכם?",
    commission: "הזמנת יצירה",
    product: "בקשה לגבי יצירה זמינה",
    contactName: "שם",
    email: "אימייל",
    phone: "טלפון (לא חובה)",
    selectedProduct: "מוצר או מהדורה",
    selectedWork: "יצירה קשורה (לא חובה)",
    projectType: "סוג הפרויקט או החלל",
    location: "מיקום",
    dimensions: "מידות (לא חובה)",
    budget: "טווח תקציב (לא חובה)",
    timeline: "לוח זמנים מועדף (לא חובה)",
    message: "ספרו לנו עוד",
    save: "שמירת הטיוטה במכשיר",
    clear: "מחיקת הטיוטה",
    required: "זהו שדה חובה.",
    invalidEmail: "יש להזין כתובת אימייל תקינה.",
    invalidSummary: "נא לבדוק את השדות המסומנים.",
    saved: "הטיוטה נשמרה במכשיר הזה. דבר לא נשלח.",
    savedInMemory:
      "הטיוטה נשמרה זמנית לביקור הזה. אחסון הדפדפן אינו זמין ודבר לא נשלח.",
    cleared: "הטיוטה נמחקה מהמכשיר הזה.",
    restored: "הטיוטה השמורה שוחזרה.",
    storageUnavailable:
      "אחסון הדפדפן אינו זמין. אפשר להמשיך למלא את הטופס, אך הטיוטה עלולה להיעלם ביציאה.",
    corruptStorage:
      "טיוטה שמורה פגומה לא נטענה. אפשר להתחיל מחדש בבטחה.",
  },
} satisfies Record<InquiryLocale, InquiryCopy>;
