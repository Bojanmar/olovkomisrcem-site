export type OlovkomPdfCategory = "srpski" | "matematika";

export type OlovkomPdfProduct = {
  id: string;
  category: OlovkomPdfCategory;
  title: string;
  shortTitle: string;
  curriculumArea?: string;
  description: string;
  priceRsd: number;
  priceLabel: string;
  filePath: string;
  deliveryObjectKey?: string;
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
    curriculumArea: "1. oblast",
    description: "Grafomotoričke vežbe.",
    priceRsd: 1000,
    filePath: srpskiPlaceholderFile,
    deliveryObjectKey: "PDFs/Tvoj trag.pdf",
    previewImagePath: "/srp3.jpeg",
  },
  {
    sortOrder: 2,
    id: "slova-i-glasovi",
    category: "srpski",
    title: "Na slovo, na slovo",
    shortTitle: "Na slovo, na slovo",
    curriculumArea: "1. oblast",
    description: "Razvijanje fonološke svesti.",
    priceRsd: 600,
    filePath: srpskiPlaceholderFile,
    deliveryObjectKey: "PDFs/Na slovo na slovo.pdf",
    previewImagePath: "/srp2.jpeg",
  },
  {
    sortOrder: 3,
    id: "pisanje-i-povezivanje",
    category: "srpski",
    title: "Prepoznajem i pišem sva slova",
    shortTitle: "Prepoznajem i pišem sva slova",
    curriculumArea: "2. oblast",
    description: "Početno pisanje.",
    priceRsd: 700,
    filePath: srpskiPlaceholderFile,
    deliveryObjectKey: "PDFs/Prepoznajem i pisem sva slova.pdf",
    previewImagePath: "/srp4.jpeg",
  },
  {
    sortOrder: 4,
    id: "reci-i-recenice",
    category: "srpski",
    title: "Moj rečnik sa mnogo reči",
    shortTitle: "Moj rečnik sa mnogo reči",
    curriculumArea: "2. oblast",
    description: "Bogaćenje rečnika.",
    priceRsd: 350,
    filePath: srpskiPlaceholderFile,
    deliveryObjectKey: "PDFs/Moj recnik sa mnogo reci.pdf",
    previewImagePath: "/srp5.jpeg",
  },
  {
    sortOrder: 5,
    id: "glasovna-analiza",
    category: "srpski",
    title: "Znam šta je reč a šta rečenica",
    shortTitle: "Znam šta je reč a šta rečenica",
    curriculumArea: "3. oblast",
    description: "Pišem, govorim i čitam.",
    priceRsd: 350,
    filePath: srpskiPlaceholderFile,
    deliveryObjectKey: "PDFs/Znam sta je rec a sta recenica.pdf",
    previewImagePath: "/srp6.jpeg",
  },
  {
    sortOrder: 6,
    id: "grafomotorika",
    category: "srpski",
    title: "Književnost",
    shortTitle: "Književnost",
    curriculumArea: "4. oblast",
    description: "Jezička spretnost i mišljenje.",
    priceRsd: 150,
    filePath: srpskiPlaceholderFile,
    deliveryObjectKey: "PDFs/Knjizevnost.pdf",
    previewImagePath: "/srp1.jpeg",
  },
  {
    sortOrder: 7,
    id: "tacka-linija-oblik-i-telo",
    category: "matematika",
    title: "Tačka, linija, oblik i telo",
    shortTitle: "Tačka, linija, oblik i telo",
    curriculumArea: "1. oblast",
    description: "Opažanje, prepoznavanje i crtanje.",
    priceRsd: 250,
    filePath: matematikaPlaceholderFile,
    deliveryObjectKey: "PDFs/Tacna, linija, oblik i telo.pdf",
    previewImagePath: "/matdod1.jpeg",
  },
  {
    sortOrder: 8,
    id: "hajde-da-trazimo",
    category: "matematika",
    title: "Hajde da tražimo",
    shortTitle: "Hajde da tražimo",
    curriculumArea: "2. oblast",
    description: "Prostorni odnosi.",
    priceRsd: 170,
    filePath: matematikaPlaceholderFile,
    deliveryObjectKey: "PDFs/Hajde da trazimo.pdf",
    previewImagePath: "/matdod2.jpeg",
  },
  {
    sortOrder: 9,
    id: "vrsim-poredjenje",
    category: "matematika",
    title: "Vršim poređenje",
    shortTitle: "Vršim poređenje",
    curriculumArea: "3. oblast",
    description: "Uočavam da se predmeti razlikuju.",
    priceRsd: 700,
    filePath: matematikaPlaceholderFile,
    deliveryObjectKey: "PDFs/Vršim poredjenja.pdf",
    previewImagePath: "/matdod4.jpeg",
  },
  {
    sortOrder: 10,
    id: "gde-ja-pripadam",
    category: "matematika",
    title: "Gde ja pripadam",
    shortTitle: "Gde ja pripadam",
    curriculumArea: "4. oblast",
    description: "Skupovi.",
    priceRsd: 300,
    filePath: matematikaPlaceholderFile,
    deliveryObjectKey: "PDFs/Gde ja pripadam skupovi.pdf",
    previewImagePath: "/matdod3.jpeg",
  },
  {
    sortOrder: 11,
    id: "brojevi",
    category: "matematika",
    title: "Brojevi",
    shortTitle: "Brojevi",
    curriculumArea: "5. oblast",
    description: "Pišem brojeve.",
    priceRsd: 250,
    filePath: matematikaPlaceholderFile,
    deliveryObjectKey: "PDFs/Pisanje brojeva.pdf",
    previewImagePath: "/matdod5.jpeg",
  },
  {
    sortOrder: 12,
    id: "znam-da-brojim",
    category: "matematika",
    title: "Znam da brojim",
    shortTitle: "Znam da brojim",
    curriculumArea: "5. oblast",
    description: "Brojim broj.",
    priceRsd: 350,
    filePath: matematikaPlaceholderFile,
    deliveryObjectKey: "PDFs/Zadaci brojevi.pdf",
    previewImagePath: "/matdod6.jpeg",
  },
  {
    sortOrder: 13,
    id: "osnovne-operacije",
    category: "matematika",
    title: "Osnovne operacije",
    shortTitle: "Osnovne operacije",
    curriculumArea: "6. oblast",
    description: "Sabiranje i oduzimanje.",
    priceRsd: 250,
    filePath: matematikaPlaceholderFile,
    deliveryObjectKey: "PDFs/Operacije.pdf",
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
