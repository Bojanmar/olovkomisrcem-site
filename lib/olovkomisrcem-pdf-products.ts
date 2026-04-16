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
};

const srpskiPlaceholderFile = "public/pdfs/olovkomisrcem-slova-i-glasovi.pdf";
const matematikaPlaceholderFile = "public/pdfs/olovkomisrcem-brojevi-i-logika.pdf";

export const olovkomPdfProducts: OlovkomPdfProduct[] = [
  {
    id: "grafomotorika",
    category: "srpski",
    title: "Grafomotorika",
    shortTitle: "Grafomotorika",
    description: "Linije, potezi i vezbe za sigurnije drzanje olovke i mirniju ruku.",
    priceRsd: 990,
    priceLabel: "990 RSD",
    filePath: srpskiPlaceholderFile,
  },
  {
    id: "slova-i-glasovi",
    category: "srpski",
    title: "Slova i glasovi",
    shortTitle: "Slova i glasovi",
    description: "Kratke vezbe za prepoznavanje glasova, slova i pocetno citanje.",
    priceRsd: 990,
    priceLabel: "990 RSD",
    filePath: srpskiPlaceholderFile,
  },
  {
    id: "pocetno-citanje",
    category: "srpski",
    title: "Pocetno citanje",
    shortTitle: "Pocetno citanje",
    description: "Lagani zadaci za povezivanje slova, slogova i prvih reci.",
    priceRsd: 990,
    priceLabel: "990 RSD",
    filePath: srpskiPlaceholderFile,
  },
  {
    id: "pisanje-i-povezivanje",
    category: "srpski",
    title: "Pisanje i povezivanje",
    shortTitle: "Pisanje i povezivanje",
    description: "Vezbe pracenja, dopunjavanja i samostalnog pisanja jednostavnih oblika.",
    priceRsd: 990,
    priceLabel: "990 RSD",
    filePath: srpskiPlaceholderFile,
  },
  {
    id: "reci-i-recenice",
    category: "srpski",
    title: "Reci i recenice",
    shortTitle: "Reci i recenice",
    description: "Prepoznavanje reci, slaganje kratkih recenica i jezik kroz igru.",
    priceRsd: 990,
    priceLabel: "990 RSD",
    filePath: srpskiPlaceholderFile,
  },
  {
    id: "glasovna-analiza",
    category: "srpski",
    title: "Glasovna analiza",
    shortTitle: "Glasovna analiza",
    description: "Slusanje, razlikovanje i rastavljanje reci na glasove na zabavan nacin.",
    priceRsd: 990,
    priceLabel: "990 RSD",
    filePath: srpskiPlaceholderFile,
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
