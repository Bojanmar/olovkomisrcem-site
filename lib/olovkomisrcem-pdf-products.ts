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
    id: "grafomotorika",
    category: "srpski",
    title: "Knjizevnost",
    shortTitle: "Knjizevnost",
    description: "Jezicka spretnost i misljenje.",
    priceRsd: 200,
    priceLabel: "200 RSD",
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
    id: "pocetno-citanje",
    category: "srpski",
    title: "Tvoj trag",
    shortTitle: "Tvoj trag",
    description: "Grafomotoricke vezbe.",
    priceRsd: 1000,
    priceLabel: "1000 RSD",
    filePath: srpskiPlaceholderFile,
    previewImagePath: "/srp3.jpeg",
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
    previewImagePath: "/srp4.jpeg",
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
    previewImagePath: "/srp5.jpeg",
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
    previewImagePath: "/srp6.jpeg",
  },
  {
    id: "brojevi-i-logika",
    category: "matematika",
    title: "Brojevi i logika",
    shortTitle: "Brojevi i logika",
    description: "Brojanje, poredjenje i jednostavno logicko povezivanje kroz igru.",
    priceRsd: 990,
    priceLabel: "990 RSD",
    filePath: matematikaPlaceholderFile,
  },
  {
    id: "skupovi-i-poredjenje",
    category: "matematika",
    title: "Skupovi i poredjenje",
    shortTitle: "Skupovi i poredjenje",
    description: "Vezbe vise-manje, jednako-razlicito i snalazenje u skupovima.",
    priceRsd: 990,
    priceLabel: "990 RSD",
    filePath: matematikaPlaceholderFile,
  },
  {
    id: "brojevi-do-10",
    category: "matematika",
    title: "Brojevi do 10",
    shortTitle: "Brojevi do 10",
    description: "Prepoznavanje cifara, brojanje predmeta i povezivanje sa kolicinom.",
    priceRsd: 990,
    priceLabel: "990 RSD",
    filePath: matematikaPlaceholderFile,
  },
  {
    id: "sabiranje-i-oduzimanje",
    category: "matematika",
    title: "Sabiranje i oduzimanje",
    shortTitle: "Sabiranje i oduzimanje",
    description: "Prvi matematici koraci kroz slike, nizove i jednostavne zadatke.",
    priceRsd: 990,
    priceLabel: "990 RSD",
    filePath: matematikaPlaceholderFile,
  },
  {
    id: "oblici-i-prostor",
    category: "matematika",
    title: "Oblici i prostor",
    shortTitle: "Oblici i prostor",
    description: "Prepoznavanje oblika, prostornih odnosa i vizuelnog snalazenja.",
    priceRsd: 990,
    priceLabel: "990 RSD",
    filePath: matematikaPlaceholderFile,
  },
  {
    id: "nizovi-i-uzorci",
    category: "matematika",
    title: "Nizovi i uzorci",
    shortTitle: "Nizovi i uzorci",
    description: "Nastavljanje nizova, otkrivanje pravila i razvoj logickog razmisljanja.",
    priceRsd: 990,
    priceLabel: "990 RSD",
    filePath: matematikaPlaceholderFile,
  },
];

export function getOlovkomPdfProductById(productId: string) {
  return olovkomPdfProducts.find((product) => product.id === productId) ?? null;
}
