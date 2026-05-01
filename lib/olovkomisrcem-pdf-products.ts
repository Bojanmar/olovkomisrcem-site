export type OlovkomPdfCategory = "srpski" | "matematika";

export type OlovkomPdfProduct = {
  id: string;
  category: OlovkomPdfCategory;
  title: string;
  shortTitle: string;
  description: string;
  priceRsd: number;
  priceLabel: string;
  filePath: string;
  previewImagePath?: string;
};

const srpskiPlaceholderFile = "public/pdfs/olovkomisrcem-slova-i-glasovi.pdf";
const matematikaPlaceholderFile = "public/pdfs/olovkomisrcem-brojevi-i-logika.pdf";

export const olovkomPdfProducts: OlovkomPdfProduct[] = [
  {
    id: "pocetno-citanje",
    category: "srpski",
    title: "Tvoj trag",
    shortTitle: "Tvoj trag",
    description: "Grafomotoricke vezbe.",
    priceRsd: 1000,
    priceLabel: "1000 RSD",
    filePath: srpskiPlaceholderFile,
    previewImagePath: "/srp1.jpeg",
  },
  {
    id: "slova-i-glasovi",
    category: "srpski",
    title: "Na slovo, na slovo",
    shortTitle: "Na slovo, na slovo",
    description: "Razvijanje fonoloske svesti.",
    priceRsd: 600,
    priceLabel: "600 RSD",
    filePath: srpskiPlaceholderFile,
    previewImagePath: "/srp2.jpeg",
  },
  {
    id: "pisanje-i-povezivanje",
    category: "srpski",
    title: "Prepoznajem i pisem sva slova",
    shortTitle: "Prepoznajem i pisem sva slova",
    description: "Pocetno pisanje.",
    priceRsd: 700,
    priceLabel: "700 RSD",
    filePath: srpskiPlaceholderFile,
    previewImagePath: "/srp3.jpeg",
  },
  {
    id: "reci-i-recenice",
    category: "srpski",
    title: "Moj recnik sa mnogo reci",
    shortTitle: "Moj recnik sa mnogo reci",
    description: "Bogacenje recnika.",
    priceRsd: 350,
    priceLabel: "350 RSD",
    filePath: srpskiPlaceholderFile,
    previewImagePath: "/srp4.jpeg",
  },
  {
    id: "glasovna-analiza",
    category: "srpski",
    title: "Znam sta je rec a sta recenica",
    shortTitle: "Znam sta je rec a sta recenica",
    description: "Pisem, govorim i citam.",
    priceRsd: 350,
    priceLabel: "350 RSD",
    filePath: srpskiPlaceholderFile,
    previewImagePath: "/srp5.jpeg",
  },
  {
    id: "grafomotorika",
    category: "srpski",
    title: "Knjizevnost",
    shortTitle: "Knjizevnost",
    description: "Jezicka spretnost i misljenje.",
    priceRsd: 150,
    priceLabel: "150 RSD",
    filePath: srpskiPlaceholderFile,
    previewImagePath: "/srp6.jpeg",
  },
  {
    id: "tacka-linija-oblik-i-telo",
    category: "matematika",
    title: "Tacka, linija, oblik i telo",
    shortTitle: "Tacka, linija, oblik i telo",
    description: "Osnovni pojmovi oblika i prostora kroz jednostavne zadatke.",
    priceRsd: 250,
    priceLabel: "250 RSD",
    filePath: matematikaPlaceholderFile,
    previewImagePath: "/matdod1.jpeg",
  },
  {
    id: "hajde-da-trazimo",
    category: "matematika",
    title: "Hajde da trazimo",
    shortTitle: "Hajde da trazimo",
    description: "Vizuelna paznja i uocavanje kroz razigrane zadatke.",
    priceRsd: 170,
    priceLabel: "170 RSD",
    filePath: matematikaPlaceholderFile,
    previewImagePath: "/matdod2.jpeg",
  },
  {
    id: "vrsim-poredjenje",
    category: "matematika",
    title: "Vrsim poredjenje",
    shortTitle: "Vrsim poredjenje",
    description: "Vezbe za uocavanje odnosa vise-manje, vece-manje i jednako.",
    priceRsd: 700,
    priceLabel: "700 RSD",
    filePath: matematikaPlaceholderFile,
    previewImagePath: "/matdod3.jpeg",
  },
  {
    id: "gde-ja-pripadam",
    category: "matematika",
    title: "Gde ja pripadam",
    shortTitle: "Gde ja pripadam",
    description: "Razvrstavanje, grupisanje i logicko povezivanje pojmova.",
    priceRsd: 300,
    priceLabel: "300 RSD",
    filePath: matematikaPlaceholderFile,
    previewImagePath: "/matdod4.jpeg",
  },
  {
    id: "brojevi",
    category: "matematika",
    title: "Brojevi",
    shortTitle: "Brojevi",
    description: "Prepoznavanje brojeva kroz pregledne i jasne zadatke.",
    priceRsd: 250,
    priceLabel: "250 RSD",
    filePath: matematikaPlaceholderFile,
    previewImagePath: "/matdod5.jpeg",
  },
  {
    id: "znam-da-brojim",
    category: "matematika",
    title: "Znam da brojim",
    shortTitle: "Znam da brojim",
    description: "Brojanje i povezivanje kolicine sa odgovarajucim brojem.",
    priceRsd: 350,
    priceLabel: "350 RSD",
    filePath: matematikaPlaceholderFile,
    previewImagePath: "/matdod6.jpeg",
  },
  {
    id: "osnovne-operacije",
    category: "matematika",
    title: "Osnovne operacije",
    shortTitle: "Osnovne operacije",
    description: "Prvi koraci u sabiranju i oduzimanju kroz prilagodjene vezbe.",
    priceRsd: 250,
    priceLabel: "250 RSD",
    filePath: matematikaPlaceholderFile,
    previewImagePath: "/matdod7.jpeg",
  },
];

export function getOlovkomPdfProductById(productId: string) {
  return olovkomPdfProducts.find((product) => product.id === productId) ?? null;
}
