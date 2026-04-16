import type { Language } from "@/lib/types";

export type PackageGroupId = "single" | "double" | "full";

export type WorkbookPackage = {
  id: string;
  group: PackageGroupId;
  title: string;
  shortTitle: string;
  description: string;
  includes: string[];
  price: string;
  ctaLabel: string;
  badge: string;
  highlight: string;
  accent: string;
};

type PackageGroup = {
  id: PackageGroupId;
  label: string;
  eyebrow: string;
  description: string;
  packages: WorkbookPackage[];
};

type WorkbookLandingContent = {
  metadata: {
    title: string;
    description: string;
  };
  brand: {
    name: string;
    instagramLabel: string;
    instagramUrl: string;
    badge: string;
  };
  hero: {
    kicker: string;
    title: string;
    description: string;
    primaryCta: string;
    secondaryCta: string;
    details: readonly string[];
  };
  benefits: {
    label: string;
    title: string;
    description: string;
    items: ReadonlyArray<{
      title: string;
      description: string;
    }>;
  };
  packages: {
    label: string;
    title: string;
    description: string;
    selectorLabel: string;
    groups: ReadonlyArray<PackageGroup>;
    helper: string;
  };
  trust: {
    label: string;
    title: string;
    description: string;
    quote: string;
    note: string;
  };
  order: {
    label: string;
    title: string;
    description: string;
    fields: {
      parentName: string;
      phone: string;
      email: string;
      selectedPackage: string;
      message: string;
    };
    placeholders: {
      parentName: string;
      phone: string;
      email: string;
      message: string;
      selectPackage: string;
    };
    submitLabel: string;
    submittingLabel: string;
    successBadge: string;
    successTitle: string;
    successDescription: string;
    resetLabel: string;
    helper: string;
    optionalLabel: string;
  };
  faq: {
    label: string;
    title: string;
    description: string;
    items: ReadonlyArray<{
      question: string;
      answer: string;
    }>;
  };
  footerCta: {
    title: string;
    description: string;
    button: string;
  };
};

const singlePackagesSr: WorkbookPackage[] = [
  {
    id: "grafomotorika-osnove",
    group: "single",
    title: "Radna sveska - Srpski jezik",
    shortTitle: "Srpski jezik",
    description:
      "Pazljivo osmisljeni zadaci za glasove, slova, razumevanje i jezicku sigurnost pred polazak u prvi razred.",
    includes: [
      "Zadaci za slova, glasove i govor",
      "Vezbe paznje i razumevanja",
      "Lagane aktivnosti za rad kod kuce",
    ],
    price: "2.400 RSD",
    ctaLabel: "Zelim ovu svesku",
    badge: "Pocetni korak",
    highlight: "#f9dbe4",
    accent: "#ec8db3",
  },
  {
    id: "slova-i-govor",
    group: "single",
    title: "Radna sveska - Matematika",
    shortTitle: "Matematika",
    description:
      "Topla i jasna priprema za brojanje, poredjenje, oblike i prve matematicke pojmove kroz igru.",
    includes: [
      "Brojevi, oblici i osnovni odnosi",
      "Zadaci za logicko povezivanje",
      "Vezbe prilagodjene predskolskom uzrastu",
    ],
    price: "2.400 RSD",
    ctaLabel: "Poruci ovu svesku",
    badge: "Predcitanje",
    highlight: "#dff1ff",
    accent: "#67aee8",
  },
  {
    id: "brojevi-logika",
    group: "single",
    title: "Radna sveska - Svet oko nas",
    shortTitle: "Svet oko nas",
    description:
      "Radoznale teme i zadaci koji pomazu detetu da upozna svet oko sebe i razvija sigurnost u razmisljanju.",
    includes: [
      "Teme iz svakodnevnog okruzenja",
      "Pitanja, uocavanje i povezivanje",
      "Aktivnosti za radoznalost i pripremu za skolu",
    ],
    price: "2.400 RSD",
    ctaLabel: "Izaberi ovu svesku",
    badge: "Logika i rutina",
    highlight: "#fff0bf",
    accent: "#e1ba4d",
  },
];

const doublePackagesSr: WorkbookPackage[] = [
  {
    id: "paket-linije-slova",
    group: "double",
    title: "Paket 1 - Srpski jezik + Matematika",
    shortTitle: "Srpski + Matematika",
    description:
      "Najprirodnija kombinacija za roditelje koji zele pripremu za jezik i prve matematicke vestine u jednom paketu.",
    includes: [
      "Radna sveska - Srpski jezik",
      "Radna sveska - Matematika",
      "Dve kljucne oblasti pripreme za prvi razred",
    ],
    price: "4.500 RSD",
    ctaLabel: "Izaberi paket",
    badge: "Najcesci izbor",
    highlight: "#f8dbe6",
    accent: "#dd87ad",
  },
  {
    id: "paket-linije-brojevi",
    group: "double",
    title: "Paket 2 - Srpski jezik + Svet oko nas",
    shortTitle: "Srpski + Svet oko nas",
    description:
      "Odlican izbor za dete koje kroz jezik i upoznavanje sveta gradi radoznalost, recnik i sigurnost u radu.",
    includes: [
      "Radna sveska - Srpski jezik",
      "Radna sveska - Svet oko nas",
      "Sadrzaj za jezik, razumevanje i okolinu",
    ],
    price: "4.500 RSD",
    ctaLabel: "Zelim ovaj paket",
    badge: "Mirna rutina",
    highlight: "#ddf6f0",
    accent: "#76c6ad",
  },
  {
    id: "paket-slova-brojevi",
    group: "double",
    title: "Paket 3 - Matematika + Svet oko nas",
    shortTitle: "Matematika + Svet oko nas",
    description:
      "Lepa kombinacija za dete koje voli brojanje, logiku i teme iz sveta oko sebe kroz pregledne i zanimljive zadatke.",
    includes: [
      "Radna sveska - Matematika",
      "Radna sveska - Svet oko nas",
      "Logika, brojanje i istrazivanje sveta",
    ],
    price: "4.500 RSD",
    ctaLabel: "Hocu ovu kombinaciju",
    badge: "Pametan duo",
    highlight: "#e6e0ff",
    accent: "#9a88df",
  },
];

const fullPackageSr: WorkbookPackage[] = [
  {
    id: "kompletan-set",
    group: "full",
    title: "Kompletan set - Sve 3 radne sveske",
    shortTitle: "Kompletan set",
    description:
      "Najpotpunija priprema za polazak u prvi razred, osmisljena tako da dete kroz miran tempo i igru vezba kljucne predskolske vestine.",
    includes: [
      "Sve 3 radne sveske u jednom paketu",
      "Srpski jezik, Matematika i Svet oko nas",
      "Najzaokruzeniji put kroz pripremu za skolu",
      "Idealno za roditelje koji zele kompletan materijal na jednom mestu",
    ],
    price: "6.000 RSD",
    ctaLabel: "Poruci ceo set",
    badge: "Kompletna priprema",
    highlight: "#ffe9d6",
    accent: "#efac6d",
  },
];

const workbookContentSr: WorkbookLandingContent = {
  metadata: {
    title: "Olovkom i srcem | Radne sveske za pripremu predskolaca",
    description:
      "Topla i moderna landing stranica za radne sveske brenda Olovkom i srcem. Roditelji lako mogu da upoznaju ponudu, pregledaju pakete i posalju upit za porudzbinu.",
  },
  brand: {
    name: "Olovkom i srcem",
    instagramLabel: "@olovkomisrcem",
    instagramUrl: "https://www.instagram.com/olovkomisrcem/",
    badge: "Edukativne radne sveske",
  },
  hero: {
    kicker: "Priprema za prvi razred kroz igru, toplinu i sigurnost",
    title:
      "Nezan korak ka skoli za male predskolce i mirnije roditelje.",
    description:
      "Dobro dosli na Olovkom i srcem - mesto pazljivo osmisljenih edukativnih materijala koji podrzavaju deciji razvoj, a ucenje pretvaraju u zabavu. Program Ovo moras da znas deo je brenda Olovkom i srcem i donosi sadrzaje koji deci pomazu da se kroz igru i pazljivo osmisljene zadatke pripreme za prvi razred.",
    primaryCta: "Pogledaj pakete",
    secondaryCta: "Poruci ili posalji upit",
    details: [
      "Za predskolski uzrast",
      "Priprema za prvi razred",
      "Toplo i pregledno za roditelje",
    ],
  },
  benefits: {
    label: "Zasto roditelji biraju ovaj pristup",
    title: "Materijali koji deci prijaju, a roditeljima olaksavaju pripremu.",
    description:
      "Sadrzaj je osmisljen tako da ucenje bude blisko, lepo organizovano i dovoljno jasno da dete moze da napreduje bez pritiska.",
    items: [
      {
        title: "Vezbanje kroz igru",
        description:
          "Zadaci podsticu radoznalost i koncentraciju kroz aktivnosti koje deluju prirodno i prijatno.",
      },
      {
        title: "Postepena priprema za skolu",
        description:
          "Vestine se uvode lagano, tako da dete gradi sigurnost pre prvih skolskih obaveza.",
      },
      {
        title: "Pazljivo osmisljen materijal",
        description:
          "Svaka sveska je postavljena tako da prati razvojni ritam predskolskog uzrasta.",
      },
      {
        title: "Podrska i roditeljima",
        description:
          "Lak izbor paketa i pregledna struktura pomazu roditeljima da lako odaberu ono sto njihovom detetu najvise odgovara.",
      },
    ],
  },
  packages: {
    label: "Paketi radnih svezaka",
    title: "Izaberite paket koji najbolje prati dete na putu ka skoli.",
    description:
      "Najpre odaberite grupu paketa, a zatim lagano prevucite kroz opcije. Sve je organizovano tako da pregled ostane jednostavan i na telefonu i na vecem ekranu.",
    selectorLabel: "Grupa paketa",
    helper:
      "Sav sadrzaj je povezan kroz jednostavan data model, pa su nazivi, cene, opisi i kombinacije veoma laki za kasnije menjanje.",
    groups: [
      {
        id: "single",
        label: "Jedna radna sveska",
        eyebrow: "3 pojedinacne opcije",
        description:
          "Za roditelje koji zele da krenu od jedne oblasti i izaberu fokus koji detetu trenutno najvise znaci.",
        packages: singlePackagesSr,
      },
      {
        id: "double",
        label: "2 radne sveske",
        eyebrow: "3 pazljivo slozene kombinacije",
        description:
          "Za malo siri obuhvat pripreme, uz kombinacije koje prate razlicite potrebe i tempo deteta.",
        packages: doublePackagesSr,
      },
      {
        id: "full",
        label: "Kompletan set",
        eyebrow: "Sve 3 radne sveske",
        description:
          "Za roditelje koji zele najpotpuniju pripremu na jednom mestu, bez dodatnog razmisljanja oko kombinovanja.",
        packages: fullPackageSr,
      },
    ],
  },
  trust: {
    label: "Za roditelje",
    title: "Sadrzaj kreiran sa merom, paznjom i razumevanjem decjeg ritma.",
    description:
      "Olovkom i srcem donosi materijale koji ne deluju prenatrpano, vec podsticu dete da kroz prijatan rad postepeno gradi samopouzdanje pred polazak u skolu.",
    quote:
      "Kada je priprema bliska detetu, a jasna roditelju, ucenje postaje mirniji i lepsi deo svakodnevice.",
    note:
      "Ova stranica je osmisljena tako da roditelji brzo razumeju ponudu, uporede pakete i posalju porudzbinu bez lutanja kroz previse koraka.",
  },
  order: {
    label: "Porudzbina / upit",
    title: "Posaljite upit i izaberite paket koji zelite.",
    description:
      "Ako ste kliknuli na paket, on je vec unapred odabran u formi. Ostavite osnovne podatke i kratku napomenu ako zelite dodatne informacije pre porudzbine.",
    fields: {
      parentName: "Ime roditelja",
      phone: "Telefon",
      email: "Email",
      selectedPackage: "Odabrani paket",
      message: "Poruka ili napomena",
    },
    placeholders: {
      parentName: "Unesite ime i prezime",
      phone: "npr. 06x xxx xxxx",
      email: "Opcioni email za odgovor",
      message:
        "Napomena, pitanje ili dodatna informacija koju zelite da podelite.",
      selectPackage: "Izaberite paket",
    },
    submitLabel: "Posalji upit",
    submittingLabel: "Slanje u toku...",
    successBadge: "Upit je uspesno poslat",
    successTitle: "Hvala vam, javicemo se uskoro.",
    successDescription:
      "Vas odabrani paket i kontakt podaci su uspesno prosledjeni. Mozete poslati novi upit ili sacekati odgovor.",
    resetLabel: "Posalji jos jedan upit",
    helper:
      "Najbrze odgovaramo na poruke koje sadrze izabran paket i broj telefona.",
    optionalLabel: "opciono",
  },
  faq: {
    label: "Cesta pitanja",
    title: "Kratki odgovori za roditelje pre porudzbine.",
    description:
      "Sadrzaj FAQ sekcije je jednostavan za kasnije menjanje i dopunu kako ponuda bude rasla.",
    items: [
      {
        question: "Za koji uzrast su namenjene radne sveske?",
        answer:
          "Prvenstveno su namenjene predskolcima, odnosno deci koja se pripremaju za polazak u prvi razred.",
      },
      {
        question: "Da li su pogodne kao priprema za prvi razred?",
        answer:
          "Da. Materijali su osmisljenji tako da kroz igru i vezbu podrze vestine koje su korisne pre polaska u skolu.",
      },
      {
        question: "Kako mogu da porucim?",
        answer:
          "Potrebno je samo da izaberete paket i posaljete upit kroz formu na ovoj stranici.",
      },
      {
        question: "Da li mogu da uzmem samo jednu radnu svesku?",
        answer:
          "Naravno. U sekciji sa paketima postoje tri pojedinacne radne sveske koje mozete zasebno da odaberete.",
      },
    ],
  },
  footerCta: {
    title: "Izaberite paket koji najlepse prati dete u pripremi za skolu.",
    description:
      "Bilo da zelite jednu svesku, dve pazljivo slozene kombinacije ili ceo komplet, sve je spremno za brz i prijatan izbor.",
    button: "Vrati me na pakete",
  },
};

const workbookContentEn: WorkbookLandingContent = {
  ...workbookContentSr,
  metadata: {
    title: "Olovkom i srcem | Preschool workbooks for first grade preparation",
    description:
      "Warm, modern landing page for Olovkom i srcem preschool workbooks. Parents can explore package options, choose a set, and send an inquiry with ease.",
  },
  hero: {
    kicker: "Gentle school preparation through play, warmth, and confidence",
    title: "A soft first step toward school for preschoolers and calmer parents.",
    description:
      "Olovkom i srcem workbooks help children practice key preschool skills through drawing, play, and carefully designed activities that support first grade readiness.",
    primaryCta: "Browse packages",
    secondaryCta: "Order or send inquiry",
    details: [
      "For preschool children",
      "Supports first grade preparation",
      "Clear and parent-friendly",
    ],
  },
  benefits: {
    label: "Why parents choose this approach",
    title: "Materials that feel pleasant for children and reassuring for parents.",
    description:
      "The content is organized to feel warm, readable, and easy to follow, while keeping the learning experience playful and calm.",
    items: [
      {
        title: "Practice through play",
        description:
          "Activities encourage curiosity and focus through tasks that feel natural and enjoyable.",
      },
      {
        title: "Thoughtful school preparation",
        description:
          "Skills are introduced gradually so children can build confidence before school starts.",
      },
      {
        title: "Carefully designed materials",
        description:
          "Each workbook follows the rhythm and needs of preschool children.",
      },
      {
        title: "Helpful for parents too",
        description:
          "A simple package structure makes it easier to choose what best fits the child.",
      },
    ],
  },
  packages: {
    ...workbookContentSr.packages,
    label: "Workbook packages",
    title: "Choose the package that best fits your child.",
    description:
      "Pick a package group first, then glide through the cards. The browsing experience is designed to stay elegant and smooth on both mobile and desktop.",
    selectorLabel: "Package group",
    helper:
      "All workbook content lives in one simple data structure, which makes future updates to names, prices, descriptions, and combinations very easy.",
    groups: workbookContentSr.packages.groups.map((group) => ({
      ...group,
      label:
        group.id === "single"
          ? "Single workbook"
          : group.id === "double"
            ? "2 workbooks"
            : "Full set",
      eyebrow:
        group.id === "single"
          ? "3 individual options"
          : group.id === "double"
            ? "3 curated combinations"
            : "All 3 workbooks",
      description:
        group.id === "single"
          ? "For parents who want to begin with one focused area and choose the workbook that matches the child best right now."
          : group.id === "double"
            ? "For a wider preparation path with combinations that support different learning needs and rhythms."
            : "For parents who want the most complete preparation in one place, without having to combine items manually.",
    })),
  },
  trust: {
    label: "For parents",
    title: "Created with care, balance, and a real feel for a child’s pace.",
    description:
      "Olovkom i srcem offers materials that do not feel overwhelming. Instead, they gently encourage children to grow more confident before school.",
    quote:
      "When preparation feels close to the child and clear to the parent, learning becomes a calmer and more beautiful part of everyday life.",
    note:
      "This page is designed so parents can quickly understand the offer, compare packages, and send an order inquiry without too many steps.",
  },
  order: {
    label: "Order / inquiry",
    title: "Send an inquiry and choose the package you want.",
    description:
      "If you clicked a package card, that choice is already filled into the form. Leave your basic details and an optional note if you want more information before ordering.",
    fields: {
      parentName: "Parent name",
      phone: "Phone",
      email: "Email",
      selectedPackage: "Selected package",
      message: "Message or note",
    },
    placeholders: {
      parentName: "Enter full name",
      phone: "e.g. +381 6x xxx xxxx",
      email: "Optional email for reply",
      message: "Any question or note you would like to share.",
      selectPackage: "Choose a package",
    },
    submitLabel: "Send inquiry",
    submittingLabel: "Sending...",
    successBadge: "Inquiry sent successfully",
    successTitle: "Thank you, we will get back to you soon.",
    successDescription:
      "Your selected package and contact details have been sent successfully. You can send another inquiry whenever you want.",
    resetLabel: "Send another inquiry",
    helper:
      "We respond fastest to inquiries that include a selected package and phone number.",
    optionalLabel: "optional",
  },
  faq: {
    label: "FAQ",
    title: "Quick answers before you place an order.",
    description:
      "The FAQ section stays intentionally short and easy to expand later.",
    items: [
      {
        question: "What age is this intended for?",
        answer:
          "The workbooks are primarily intended for preschool children preparing to start first grade.",
      },
      {
        question: "Is this suitable as first grade preparation?",
        answer:
          "Yes. The activities are designed to support useful preschool skills through calm, playful practice.",
      },
      {
        question: "How do I order?",
        answer:
          "Choose a package and send an inquiry through the form on this page.",
      },
      {
        question: "Can I choose only one workbook?",
        answer:
          "Yes. The package section includes three individual workbook options you can select separately.",
      },
    ],
  },
  footerCta: {
    title: "Choose the package that best supports your child before school.",
    description:
      "Whether you want a single workbook, a curated two-workbook combination, or the full set, the choice is simple and easy to send.",
    button: "Back to packages",
  },
};

export const olovkomISrcemContent: Record<Language, WorkbookLandingContent> = {
  sr: workbookContentSr,
  en: workbookContentEn,
};

export function getOlovkomISrcemContent(language: Language) {
  return olovkomISrcemContent[language];
}
