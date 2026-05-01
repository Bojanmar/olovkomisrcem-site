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

type OlovkomPdfProductDefinition = Omit<OlovkomPdfProduct, "priceLabel"> & {
  sortOrder: number;
};

const srpskiPlaceholderFile = "public/pdfs/olovkomisrcem-slova-i-glasovi.pdf";
const matematikaPlaceholderFile = "public/pdfs/olovkomisrcem-brojevi-i-logika.pdf";

function formatCurrencyRsd(amount: number) {
  return `${amount.toLocaleString("sr-RS")} RSD`;
}

const olovkomPdfProductDefinitions: OlovkomPdfProductDefinition[] = [
  {
    sortOrder: 1,
    id: "pocetno-citanje",
    category: "srpski",
    title: "Tvoj trag",
    shortTitle: "Tvoj trag",
    description: "Grafomotoricke vezbe.",
    priceRsd: 1000,
    filePath: srpskiPlaceholderFile,
    previewImagePath: "/srp1.jpeg",
  },
  {
    sortOrder: 2,
    id: "slova-i-glasovi",
    category: "srpski",
    title: "Na slovo, na slovo",
    shortTitle: "Na slovo, na slovo",
    description: "Razvijanje fonoloske svesti.",
    priceRsd: 600,
    filePath: srpskiPlaceholderFile,
    previewImagePath: "/srp2.jpeg",
  },
  {
    sortOrder: 3,
    id: "pisanje-i-povezivanje",
    category: "srpski",
    title: "Prepoznajem i pisem sva slova",
    shortTitle: "Prepoznajem i pisem sva slova",
    description: "Pocetno pisanje.",
    priceRsd: 700,
    filePath: srpskiPlaceholderFile,
    previewImagePath: "/srp3.jpeg",
  },
  {
    sortOrder: 4,
    id: "reci-i-recenice",
    category: "srpski",
    title: "Moj recnik sa mnogo reci",
    shortTitle: "Moj recnik sa mnogo reci",
    description: "Bogacenje recnika.",
    priceRsd: 350,
    filePath: srpskiPlaceholderFile,
    previewImagePath: "/srp4.jpeg",
  },
  {
    sortOrder: 5,
    id: "glasovna-analiza",
    category: "srpski",
    title: "Znam sta je rec a sta recenica",
    shortTitle: "Znam sta je rec a sta recenica",
    description: "Pisem, govorim i citam.",
    priceRsd: 350,
    filePath: srpskiPlaceholderFile,
    previewImagePath: "/srp5.jpeg",
  },
  {
    sortOrder: 6,
    id: "grafomotorika",
    category: "srpski",
    title: "Knjizevnost",
    shortTitle: "Knjizevnost",
    description: "Jezicka spretnost i misljenje.",
    priceRsd: 150,
    filePath: srpskiPlaceholderFile,
    previewImagePath: "/srp6.jpeg",
  },
  {
    sortOrder: 7,
    id: "tacka-linija-oblik-i-telo",
    category: "matematika",
    title: "Tacka, linija, oblik i telo",
    shortTitle: "Tacka, linija, oblik i telo",
    description: "Osnovni pojmovi oblika i prostora kroz jednostavne zadatke.",
    priceRsd: 250,
    filePath: matematikaPlaceholderFile,
    previewImagePath: "/matdod1.jpeg",
  },
  {
    sortOrder: 8,
    id: "hajde-da-trazimo",
    category: "matematika",
    title: "Hajde da trazimo",
    shortTitle: "Hajde da trazimo",
    description: "Vizuelna paznja i uocavanje kroz razigrane zadatke.",
    priceRsd: 170,
    filePath: matematikaPlaceholderFile,
    previewImagePath: "/matdod2.jpeg",
  },
  {
    sortOrder: 9,
    id: "vrsim-poredjenje",
    category: "matematika",
    title: "Vrsim poredjenje",
    shortTitle: "Vrsim poredjenje",
    description: "Vezbe za uocavanje odnosa vise-manje, vece-manje i jednako.",
    priceRsd: 700,
    filePath: matematikaPlaceholderFile,
    previewImagePath: "/matdod3.jpeg",
  },
  {
    sortOrder: 10,
    id: "gde-ja-pripadam",
    category: "matematika",
    title: "Gde ja pripadam",
    shortTitle: "Gde ja pripadam",
    description: "Razvrstavanje, grupisanje i logicko povezivanje pojmova.",
    priceRsd: 300,
    filePath: matematikaPlaceholderFile,
    previewImagePath: "/matdod4.jpeg",
  },
  {
    sortOrder: 11,
    id: "brojevi",
    category: "matematika",
    title: "Brojevi",
    shortTitle: "Brojevi",
    description: "Prepoznavanje brojeva kroz pregledne i jasne zadatke.",
    priceRsd: 250,
    filePath: matematikaPlaceholderFile,
    previewImagePath: "/matdod5.jpeg",
  },
  {
    sortOrder: 12,
    id: "znam-da-brojim",
    category: "matematika",
    title: "Znam da brojim",
    shortTitle: "Znam da brojim",
    description: "Brojanje i povezivanje kolicine sa odgovarajucim brojem.",
    priceRsd: 350,
    filePath: matematikaPlaceholderFile,
    previewImagePath: "/matdod6.jpeg",
  },
  {
    sortOrder: 13,
    id: "osnovne-operacije",
    category: "matematika",
    title: "Osnovne operacije",
    shortTitle: "Osnovne operacije",
    description: "Prvi koraci u sabiranju i oduzimanju kroz prilagodjene vezbe.",
    priceRsd: 250,
    filePath: matematikaPlaceholderFile,
    previewImagePath: "/matdod7.jpeg",
  },
];

export const olovkomPdfProducts: OlovkomPdfProduct[] = olovkomPdfProductDefinitions
  .slice()
  .sort((firstProduct, secondProduct) => firstProduct.sortOrder - secondProduct.sortOrder)
  .map((productDefinition) => {
    const { sortOrder, ...product } = productDefinition;
    void sortOrder;

    return {
      ...product,
      priceLabel: formatCurrencyRsd(product.priceRsd),
    };
  });

export function getOlovkomPdfProductById(productId: string) {
  return olovkomPdfProducts.find((product) => product.id === productId) ?? null;
}
