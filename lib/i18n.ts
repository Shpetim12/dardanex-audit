export const LOCALES = ["en", "sq", "de"] as const;
export type Locale = (typeof LOCALES)[number];
export const DEFAULT_LOCALE: Locale = "en";

export const LOCALE_LABELS: Record<Locale, { short: string; name: string }> = {
  en: { short: "EN", name: "English" },
  sq: { short: "SQ", name: "Shqip" },
  de: { short: "DE", name: "Deutsch" },
};

const en = {
  header: {
    back: "Back to dardanex.com",
    language: "Language",
  },
  hero: {
    eyebrow: "Free website speed test",
    title: "How fast is your website?",
    subtitle:
      "Get your Google performance score for mobile and desktop, your Core Web Vitals and the top fixes in under 30 seconds.",
    label: "Website URL",
    placeholder: "yourwebsite.com",
    button: "Run Free Audit",
    powered: "Powered by Google PageSpeed Insights · Mobile + Desktop · No signup needed",
    features: ["Mobile + Desktop", "Core Web Vitals", "Results in ~30 s"],
  },
  loading: {
    title: "Auditing {host}",
    note: "This usually takes 10–30 seconds. Please keep this tab open.",
    steps: ["Loading page…", "Measuring Core Web Vitals…", "Analyzing assets…", "Preparing your report…"],
  },
  results: {
    title: "Results for",
    cached: "Showing a cached result from {time}.",
    newAudit: "Test another website",
    performance: "Performance",
    mobile: "Mobile",
    desktop: "Desktop",
    legendPoor: "0–49 Poor",
    legendAverage: "50–89 Needs work",
    legendGood: "90–100 Good",
    cwvTitle: "Core Web Vitals",
    cwvSubtitle: "The metrics Google uses to judge how users experience your page.",
    pass: "Pass",
    fail: "Fail",
    field: "Real users",
    lab: "Lab",
    tbtNote: "No real-user INP data is available for this site yet, so Total Blocking Time (lab) is shown instead.",
    oppTitle: "Top 3 opportunities",
    oppSubtitle: "The fixes with the biggest estimated impact on load time.",
    savings: "Est. savings",
    noOpps: "No major opportunities found. Nice work!",
  },
  metrics: {
    lcp: { name: "Largest Contentful Paint", hint: "When the main content becomes visible. Good: ≤ 2.5 s" },
    cls: { name: "Cumulative Layout Shift", hint: "How much the layout jumps while loading. Good: ≤ 0.1" },
    inp: { name: "Interaction to Next Paint", hint: "How quickly the page reacts to taps and clicks. Good: ≤ 200 ms" },
    tbt: { name: "Total Blocking Time", hint: "How long the page is frozen by JavaScript. Good: ≤ 200 ms" },
    fcp: { name: "First Contentful Paint", hint: "When the first text or image appears. Good: ≤ 1.8 s" },
    si: { name: "Speed Index", hint: "How quickly the content is visibly filled in." },
  },
  gate: {
    previewTitle: "Full Report",
    title: "Unlock your full report",
    subtitle: "Free, instant, on this page. We'll also email you if you'd like help fixing the issues.",
    bullets: [
      "All {count} opportunities with estimated savings",
      "{count} diagnostics explained",
      "Image, JavaScript & CSS weight breakdown",
      "Dardanex recommendations for your site",
    ],
    name: "Full name",
    email: "Email",
    phone: "Phone",
    company: "Company",
    optional: "optional",
    consent:
      "I agree that Dardanex may store my details and contact me about this audit. I can withdraw consent at any time.",
    privacy: "Privacy Policy",
    submit: "Unlock Full Report",
    submitting: "Unlocking…",
    errName: "Please enter your name.",
    errEmail: "Please enter a valid email address.",
    errPhone: "Please enter a valid phone number.",
    errConsent: "Please accept to continue.",
    errRateLimited: "Too many attempts from your connection. Please try again in an hour.",
    secure: "Your data stays with Dardanex. No spam, ever.",
  },
  report: {
    unlocked: "Thanks, {name}! Here's your full report.",
    allOpps: "All opportunities",
    diagnostics: "Diagnostics",
    noDiagnostics: "No failed diagnostics. Great!",
    resources: "Page weight breakdown",
    totalWeight: "Total page weight",
    requests: "Requests",
    thirdParty: "Third-party",
    types: {
      script: "JavaScript",
      stylesheet: "CSS",
      image: "Images",
      font: "Fonts",
      document: "HTML",
      media: "Media",
      other: "Other",
    },
    recsTitle: "Dardanex recommendations",
    recsSubtitle: "What we'd tackle first on your site, based on this audit.",
  },
  recs: {
    images: {
      title: "Optimize your images",
      body: "Convert images to WebP/AVIF, serve responsive sizes and lazy-load anything below the fold. This is usually the fastest win.",
    },
    javascript: {
      title: "Cut down JavaScript",
      body: "Remove unused scripts, split bundles per page and defer non-critical code so the main thread is free for user input.",
    },
    css: {
      title: "Remove render-blocking CSS",
      body: "Inline critical CSS, load the rest asynchronously and purge unused styles so the first paint isn't delayed.",
    },
    fonts: {
      title: "Load fonts smarter",
      body: "Self-host and subset your fonts, preload the main one and use font-display: swap to avoid invisible text.",
    },
    server: {
      title: "Speed up the server response",
      body: "Add page caching, a CDN and compression (Brotli/Gzip), and avoid redirect chains to cut the time to first byte.",
    },
    caching: {
      title: "Use long-lived browser caching",
      body: "Set long cache lifetimes on static assets with versioned filenames so returning visitors load instantly.",
    },
    thirdParty: {
      title: "Tame third-party scripts",
      body: "Audit chat widgets, trackers and embeds; load them after interaction or replace heavy embeds with lightweight facades.",
    },
    layout: {
      title: "Stop layout shifts",
      body: "Reserve space for images, ads and embeds with explicit dimensions, and avoid injecting content above existing content.",
    },
    dom: {
      title: "Simplify the page structure",
      body: "Reduce the number of DOM elements, especially from page builders, so rendering and interactions stay fast.",
    },
    general: {
      title: "Keep it fast with monitoring",
      body: "Set a performance budget and re-test after every release so new features don't slowly undo your speed gains.",
    },
  },
  cta: {
    title: "Want us to fix this?",
    subtitle: "Dardanex builds and optimizes fast websites that rank and convert. Get a free 20-minute call to walk through your results.",
    button: "Book a free call",
  },
  errors: {
    invalid_url: "That doesn't look like a valid website address. Try something like example.com.",
    unreachable: "We couldn't load that website. Check that the URL is correct and the site is publicly reachable.",
    quota: "Our audit service is busy right now. Please try again in a few minutes.",
    rate_limited: "You've reached the limit of 5 audits per hour. Please try again later.",
    timeout: "The website took too long to respond. Please try again; slow sites sometimes need a second attempt.",
    invalid_input: "Some details look incorrect. Please check the form and try again.",
    not_found: "This report has expired. Please run the audit again, then unlock it.",
    server: "Something went wrong on our side. Please try again.",
    network: "Network error. Check your connection and try again.",
    retry: "Try again",
  },
  footer: {
    rights: "© {year} Dardanex. All rights reserved.",
    privacy: "Privacy",
    contact: "Contact",
  },
};

export type Dictionary = typeof en;

const sq: Dictionary = {
  header: {
    back: "Kthehu te dardanex.com",
    language: "Gjuha",
  },
  hero: {
    eyebrow: "Test falas i shpejtësisë së faqes",
    title: "Sa e shpejtë është faqja juaj?",
    subtitle:
      "Merrni rezultatin e performancës nga Google për celular dhe desktop, Core Web Vitals dhe përmirësimet kryesore për më pak se 30 sekonda.",
    label: "Adresa e faqes",
    placeholder: "faqjajuaj.com",
    button: "Fillo auditimin falas",
    powered: "Mundësuar nga Google PageSpeed Insights · Celular + Desktop · Pa regjistrim",
    features: ["Celular + Desktop", "Core Web Vitals", "Rezultate në ~30 s"],
  },
  loading: {
    title: "Po auditohet {host}",
    note: "Zakonisht zgjat 10–30 sekonda. Ju lutemi mbajeni këtë skedë të hapur.",
    steps: ["Po ngarkohet faqja…", "Po maten Core Web Vitals…", "Po analizohen burimet…", "Po përgatitet raporti…"],
  },
  results: {
    title: "Rezultatet për",
    cached: "Po shfaqet një rezultat i ruajtur nga {time}.",
    newAudit: "Testo një faqe tjetër",
    performance: "Performanca",
    mobile: "Celular",
    desktop: "Desktop",
    legendPoor: "0–49 Dobët",
    legendAverage: "50–89 Kërkon punë",
    legendGood: "90–100 Mirë",
    cwvTitle: "Core Web Vitals",
    cwvSubtitle: "Metrikat që Google përdor për të vlerësuar përvojën e përdoruesve në faqen tuaj.",
    pass: "Kalon",
    fail: "Dështon",
    field: "Përdorues realë",
    lab: "Laborator",
    tbtNote:
      "Ende nuk ka të dhëna INP nga përdorues realë për këtë faqe, prandaj shfaqet Total Blocking Time (laborator).",
    oppTitle: "3 mundësitë kryesore",
    oppSubtitle: "Përmirësimet me ndikimin më të madh të vlerësuar në kohën e ngarkimit.",
    savings: "Kursim i vlerësuar",
    noOpps: "Nuk u gjetën mundësi të mëdha. Punë e shkëlqyer!",
  },
  metrics: {
    lcp: { name: "Largest Contentful Paint", hint: "Kur shfaqet përmbajtja kryesore. Mirë: ≤ 2.5 s" },
    cls: { name: "Cumulative Layout Shift", hint: "Sa lëviz faqja gjatë ngarkimit. Mirë: ≤ 0.1" },
    inp: { name: "Interaction to Next Paint", hint: "Sa shpejt reagon faqja ndaj klikimeve. Mirë: ≤ 200 ms" },
    tbt: { name: "Total Blocking Time", hint: "Sa gjatë bllokohet faqja nga JavaScript. Mirë: ≤ 200 ms" },
    fcp: { name: "First Contentful Paint", hint: "Kur shfaqet teksti ose imazhi i parë. Mirë: ≤ 1.8 s" },
    si: { name: "Speed Index", hint: "Sa shpejt mbushet përmbajtja e dukshme." },
  },
  gate: {
    previewTitle: "Raporti i plotë",
    title: "Zhbllokoni raportin e plotë",
    subtitle: "Falas dhe menjëherë, në këtë faqe. Mund t'ju kontaktojmë nëse dëshironi ndihmë me rregullimet.",
    bullets: [
      "Të gjitha {count} mundësitë me kursimet e vlerësuara",
      "{count} diagnostika të shpjeguara",
      "Ndarja e peshës së imazheve, JavaScript dhe CSS",
      "Rekomandimet e Dardanex për faqen tuaj",
    ],
    name: "Emri i plotë",
    email: "Email",
    phone: "Telefoni",
    company: "Kompania",
    optional: "opsionale",
    consent:
      "Pajtohem që Dardanex të ruajë të dhënat e mia dhe të më kontaktojë për këtë auditim. Mund ta tërheq pëlqimin në çdo kohë.",
    privacy: "Politika e privatësisë",
    submit: "Zhblloko raportin e plotë",
    submitting: "Duke zhbllokuar…",
    errName: "Ju lutemi shkruani emrin tuaj.",
    errEmail: "Ju lutemi shkruani një email të vlefshëm.",
    errPhone: "Ju lutemi shkruani një numër telefoni të vlefshëm.",
    errConsent: "Ju lutemi pranoni për të vazhduar.",
    errRateLimited: "Shumë tentativa nga lidhja juaj. Ju lutemi provoni sërish pas një ore.",
    secure: "Të dhënat tuaja mbeten te Dardanex. Asnjëherë spam.",
  },
  report: {
    unlocked: "Faleminderit, {name}! Ja raporti juaj i plotë.",
    allOpps: "Të gjitha mundësitë",
    diagnostics: "Diagnostikat",
    noDiagnostics: "Asnjë diagnostikë e dështuar. Shkëlqyeshëm!",
    resources: "Ndarja e peshës së faqes",
    totalWeight: "Pesha totale e faqes",
    requests: "Kërkesa",
    thirdParty: "Palë të treta",
    types: {
      script: "JavaScript",
      stylesheet: "CSS",
      image: "Imazhe",
      font: "Fonte",
      document: "HTML",
      media: "Media",
      other: "Të tjera",
    },
    recsTitle: "Rekomandimet e Dardanex",
    recsSubtitle: "Çfarë do të rregullonim së pari në faqen tuaj, bazuar në këtë auditim.",
  },
  recs: {
    images: {
      title: "Optimizoni imazhet",
      body: "Konvertoni imazhet në WebP/AVIF, shërbeni madhësi responsive dhe ngarkoni me vonesë (lazy-load) çdo gjë poshtë ekranit të parë.",
    },
    javascript: {
      title: "Zvogëloni JavaScript-in",
      body: "Hiqni skriptet e papërdorura, ndani paketat sipas faqeve dhe shtyni kodin jo-kritik që faqja të reagojë shpejt.",
    },
    css: {
      title: "Hiqni CSS-në që bllokon shfaqjen",
      body: "Vendosni CSS-në kritike inline, ngarkoni pjesën tjetër asinkronisht dhe pastroni stilet e papërdorura.",
    },
    fonts: {
      title: "Ngarkoni fontet më mençur",
      body: "Hostoni vetë dhe zvogëloni fontet, bëni preload fontit kryesor dhe përdorni font-display: swap.",
    },
    server: {
      title: "Përshpejtoni përgjigjen e serverit",
      body: "Shtoni caching të faqeve, një CDN dhe kompresim (Brotli/Gzip), dhe shmangni zinxhirët e ridrejtimeve.",
    },
    caching: {
      title: "Përdorni caching afatgjatë",
      body: "Vendosni kohë të gjata cache për burimet statike me emra të versionuar, që vizitorët e kthyer të ngarkojnë menjëherë.",
    },
    thirdParty: {
      title: "Kontrolloni skriptet e palëve të treta",
      body: "Rishikoni widget-et e chat-it, gjurmuesit dhe embed-et; ngarkojini pas ndërveprimit ose zëvendësojini me alternativa të lehta.",
    },
    layout: {
      title: "Ndaloni lëvizjet e faqes",
      body: "Rezervoni hapësirë për imazhe, reklama dhe embed-e me dimensione të qarta dhe mos shtoni përmbajtje mbi atë ekzistuese.",
    },
    dom: {
      title: "Thjeshtoni strukturën e faqes",
      body: "Zvogëloni numrin e elementeve DOM, sidomos nga page builder-at, që shfaqja dhe ndërveprimet të mbeten të shpejta.",
    },
    general: {
      title: "Mbajeni të shpejtë me monitorim",
      body: "Vendosni një buxhet performance dhe ritestoni pas çdo publikimi, që funksionet e reja të mos e ngadalësojnë faqen.",
    },
  },
  cta: {
    title: "Dëshironi që ta rregullojmë ne?",
    subtitle:
      "Dardanex ndërton dhe optimizon faqe të shpejta që renditen dhe konvertojnë. Rezervoni një telefonatë falas 20-minutëshe për rezultatet tuaja.",
    button: "Rezervo një telefonatë falas",
  },
  errors: {
    invalid_url: "Kjo nuk duket si adresë e vlefshme faqeje. Provoni diçka si shembull.com.",
    unreachable: "Nuk mundëm ta ngarkojmë këtë faqe. Kontrolloni që adresa është e saktë dhe faqja është publike.",
    quota: "Shërbimi i auditimit është i zënë tani. Ju lutemi provoni sërish pas pak minutash.",
    rate_limited: "Keni arritur kufirin prej 5 auditimesh në orë. Ju lutemi provoni më vonë.",
    timeout: "Faqja u përgjigj shumë ngadalë. Ju lutemi provoni sërish; faqet e ngadalta ndonjëherë kërkojnë një provë të dytë.",
    invalid_input: "Disa të dhëna duken të pasakta. Kontrolloni formularin dhe provoni sërish.",
    not_found: "Ky raport ka skaduar. Ju lutemi ekzekutoni auditimin sërish dhe pastaj zhbllokojeni.",
    server: "Diçka shkoi keq nga ana jonë. Ju lutemi provoni sërish.",
    network: "Gabim rrjeti. Kontrolloni lidhjen dhe provoni sërish.",
    retry: "Provo sërish",
  },
  footer: {
    rights: "© {year} Dardanex. Të gjitha të drejtat e rezervuara.",
    privacy: "Privatësia",
    contact: "Kontakt",
  },
};

const de: Dictionary = {
  header: {
    back: "Zurück zu dardanex.com",
    language: "Sprache",
  },
  hero: {
    eyebrow: "Kostenloser Website-Speedtest",
    title: "Wie schnell ist Ihre Website?",
    subtitle:
      "Erhalten Sie Ihren Google-Performance-Score für Mobil und Desktop, Ihre Core Web Vitals und die wichtigsten Verbesserungen in unter 30 Sekunden.",
    label: "Website-URL",
    placeholder: "ihrewebsite.de",
    button: "Kostenlos testen",
    powered: "Basierend auf Google PageSpeed Insights · Mobil + Desktop · Ohne Anmeldung",
    features: ["Mobil + Desktop", "Core Web Vitals", "Ergebnis in ~30 s"],
  },
  loading: {
    title: "{host} wird analysiert",
    note: "Das dauert meist 10–30 Sekunden. Bitte lassen Sie diesen Tab geöffnet.",
    steps: ["Seite wird geladen…", "Core Web Vitals werden gemessen…", "Ressourcen werden analysiert…", "Bericht wird erstellt…"],
  },
  results: {
    title: "Ergebnisse für",
    cached: "Zwischengespeichertes Ergebnis von {time}.",
    newAudit: "Andere Website testen",
    performance: "Performance",
    mobile: "Mobil",
    desktop: "Desktop",
    legendPoor: "0–49 Schwach",
    legendAverage: "50–89 Ausbaufähig",
    legendGood: "90–100 Gut",
    cwvTitle: "Core Web Vitals",
    cwvSubtitle: "Die Kennzahlen, mit denen Google die Nutzererfahrung Ihrer Seite bewertet.",
    pass: "Bestanden",
    fail: "Nicht bestanden",
    field: "Echte Nutzer",
    lab: "Labor",
    tbtNote:
      "Für diese Website liegen noch keine INP-Daten echter Nutzer vor, daher wird Total Blocking Time (Labor) angezeigt.",
    oppTitle: "Top 3 Optimierungen",
    oppSubtitle: "Die Maßnahmen mit dem größten geschätzten Einfluss auf die Ladezeit.",
    savings: "Geschätzte Ersparnis",
    noOpps: "Keine größeren Optimierungen gefunden. Gute Arbeit!",
  },
  metrics: {
    lcp: { name: "Largest Contentful Paint", hint: "Wann der Hauptinhalt sichtbar wird. Gut: ≤ 2,5 s" },
    cls: { name: "Cumulative Layout Shift", hint: "Wie stark das Layout beim Laden springt. Gut: ≤ 0,1" },
    inp: { name: "Interaction to Next Paint", hint: "Wie schnell die Seite auf Klicks reagiert. Gut: ≤ 200 ms" },
    tbt: { name: "Total Blocking Time", hint: "Wie lange JavaScript die Seite blockiert. Gut: ≤ 200 ms" },
    fcp: { name: "First Contentful Paint", hint: "Wann der erste Text oder das erste Bild erscheint. Gut: ≤ 1,8 s" },
    si: { name: "Speed Index", hint: "Wie schnell der sichtbare Inhalt aufgebaut wird." },
  },
  gate: {
    previewTitle: "Vollständiger Bericht",
    title: "Vollständigen Bericht freischalten",
    subtitle: "Kostenlos und sofort auf dieser Seite. Auf Wunsch melden wir uns, um bei der Umsetzung zu helfen.",
    bullets: [
      "Alle {count} Optimierungen mit geschätzter Ersparnis",
      "{count} Diagnosen verständlich erklärt",
      "Aufschlüsselung von Bildern, JavaScript & CSS",
      "Dardanex-Empfehlungen für Ihre Website",
    ],
    name: "Vollständiger Name",
    email: "E-Mail",
    phone: "Telefon",
    company: "Unternehmen",
    optional: "optional",
    consent:
      "Ich bin einverstanden, dass Dardanex meine Angaben speichert und mich zu dieser Analyse kontaktiert. Ich kann meine Einwilligung jederzeit widerrufen.",
    privacy: "Datenschutzerklärung",
    submit: "Bericht freischalten",
    submitting: "Wird freigeschaltet…",
    errName: "Bitte geben Sie Ihren Namen ein.",
    errEmail: "Bitte geben Sie eine gültige E-Mail-Adresse ein.",
    errPhone: "Bitte geben Sie eine gültige Telefonnummer ein.",
    errConsent: "Bitte stimmen Sie zu, um fortzufahren.",
    errRateLimited: "Zu viele Versuche von Ihrer Verbindung. Bitte versuchen Sie es in einer Stunde erneut.",
    secure: "Ihre Daten bleiben bei Dardanex. Kein Spam.",
  },
  report: {
    unlocked: "Danke, {name}! Hier ist Ihr vollständiger Bericht.",
    allOpps: "Alle Optimierungen",
    diagnostics: "Diagnosen",
    noDiagnostics: "Keine fehlgeschlagenen Diagnosen. Sehr gut!",
    resources: "Aufschlüsselung des Seitengewichts",
    totalWeight: "Gesamtgewicht der Seite",
    requests: "Anfragen",
    thirdParty: "Drittanbieter",
    types: {
      script: "JavaScript",
      stylesheet: "CSS",
      image: "Bilder",
      font: "Schriften",
      document: "HTML",
      media: "Medien",
      other: "Sonstiges",
    },
    recsTitle: "Dardanex-Empfehlungen",
    recsSubtitle: "Womit wir bei Ihrer Website auf Basis dieser Analyse beginnen würden.",
  },
  recs: {
    images: {
      title: "Bilder optimieren",
      body: "Bilder in WebP/AVIF umwandeln, responsive Größen ausliefern und alles unterhalb des sichtbaren Bereichs per Lazy-Loading laden.",
    },
    javascript: {
      title: "JavaScript reduzieren",
      body: "Ungenutzte Skripte entfernen, Bundles pro Seite aufteilen und nicht kritischen Code verzögert laden.",
    },
    css: {
      title: "Render-blockierendes CSS entfernen",
      body: "Kritisches CSS inline einbinden, den Rest asynchron laden und ungenutzte Styles entfernen.",
    },
    fonts: {
      title: "Schriften intelligenter laden",
      body: "Schriften selbst hosten und reduzieren, die wichtigste vorladen und font-display: swap verwenden.",
    },
    server: {
      title: "Serverantwort beschleunigen",
      body: "Seiten-Caching, ein CDN und Komprimierung (Brotli/Gzip) einsetzen und Weiterleitungsketten vermeiden.",
    },
    caching: {
      title: "Browser-Caching nutzen",
      body: "Lange Cache-Laufzeiten für statische Dateien mit versionierten Dateinamen setzen, damit wiederkehrende Besucher sofort laden.",
    },
    thirdParty: {
      title: "Drittanbieter-Skripte zähmen",
      body: "Chat-Widgets, Tracker und Embeds prüfen; erst nach Interaktion laden oder durch leichte Platzhalter ersetzen.",
    },
    layout: {
      title: "Layout-Verschiebungen verhindern",
      body: "Platz für Bilder, Anzeigen und Embeds mit festen Abmessungen reservieren und keine Inhalte oberhalb bestehender einfügen.",
    },
    dom: {
      title: "Seitenstruktur vereinfachen",
      body: "Die Anzahl der DOM-Elemente reduzieren, besonders bei Page-Buildern, damit Darstellung und Interaktion schnell bleiben.",
    },
    general: {
      title: "Mit Monitoring schnell bleiben",
      body: "Ein Performance-Budget festlegen und nach jedem Release erneut testen, damit neue Funktionen die Geschwindigkeit nicht bremsen.",
    },
  },
  cta: {
    title: "Sollen wir das für Sie beheben?",
    subtitle:
      "Dardanex entwickelt und optimiert schnelle Websites, die ranken und konvertieren. Buchen Sie ein kostenloses 20-minütiges Gespräch zu Ihren Ergebnissen.",
    button: "Kostenloses Gespräch buchen",
  },
  errors: {
    invalid_url: "Das sieht nicht nach einer gültigen Website-Adresse aus. Versuchen Sie z. B. beispiel.de.",
    unreachable: "Die Website konnte nicht geladen werden. Prüfen Sie die URL und ob die Seite öffentlich erreichbar ist.",
    quota: "Unser Analysedienst ist gerade ausgelastet. Bitte versuchen Sie es in ein paar Minuten erneut.",
    rate_limited: "Sie haben das Limit von 5 Analysen pro Stunde erreicht. Bitte versuchen Sie es später erneut.",
    timeout: "Die Website hat zu lange gebraucht. Bitte erneut versuchen; langsame Seiten brauchen manchmal einen zweiten Anlauf.",
    invalid_input: "Einige Angaben scheinen nicht korrekt zu sein. Bitte prüfen Sie das Formular.",
    not_found: "Dieser Bericht ist abgelaufen. Bitte starten Sie die Analyse erneut und schalten Sie ihn dann frei.",
    server: "Bei uns ist etwas schiefgelaufen. Bitte versuchen Sie es erneut.",
    network: "Netzwerkfehler. Bitte prüfen Sie Ihre Verbindung und versuchen Sie es erneut.",
    retry: "Erneut versuchen",
  },
  footer: {
    rights: "© {year} Dardanex. Alle Rechte vorbehalten.",
    privacy: "Datenschutz",
    contact: "Kontakt",
  },
};

export const dictionaries: Record<Locale, Dictionary> = { en, sq, de };

export function isLocale(v: unknown): v is Locale {
  return typeof v === "string" && (LOCALES as readonly string[]).includes(v);
}

/** Replaces {placeholders} in a string. */
export function format(template: string, vars: Record<string, string | number> = {}): string {
  return template.replace(/\{(\w+)\}/g, (_, k: string) => (k in vars ? String(vars[k]) : `{${k}}`));
}
