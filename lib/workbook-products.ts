export type WorkbookProductOption = {
  id: string;
  title: string;
  shortTitle: string;
  priceRsd: number;
  priceLabel: string;
};

const workbookProducts: WorkbookProductOption[] = [
  {
    id: "srpski-jezik",
    title: "Radna sveska - Srpski jezik",
    shortTitle: "Srpski jezik",
    priceRsd: 2499,
    priceLabel: "2.499 RSD",
  },
  {
    id: "matematika",
    title: "Radna sveska - Matematika",
    shortTitle: "Matematika",
    priceRsd: 2499,
    priceLabel: "2.499 RSD",
  },
  {
    id: "svet-oko-nas",
    title: "Radna sveska - Svet oko nas",
    shortTitle: "Svet oko nas",
    priceRsd: 2499,
    priceLabel: "2.499 RSD",
  },
];

export function getWorkbookProducts() {
  return workbookProducts;
}

export function getWorkbookProductsByIds(ids: string[]) {
  const selectedIds = new Set(ids);
  return workbookProducts.filter((product) => selectedIds.has(product.id));
}

export function getWorkbookPriceTotal(workbookIds: string[]) {
  const products = getWorkbookProductsByIds(workbookIds);

  if (products.length === 1) {
    return 2499;
  }

  if (products.length === 2) {
    return 4499;
  }

  if (products.length >= 3) {
    return 6499;
  }

  return 0;
}

export function buildWorkbookSelectedPackage({
  workbookIds,
  pdfTitles,
}: {
  workbookIds: string[];
  pdfTitles: string[];
}) {
  const products = getWorkbookProductsByIds(workbookIds);
  const parts: string[] = [];

  if (products.length === 1) {
    parts.push("Paket: Mini ponuda");
    parts.push(`Izbor: ${products[0].shortTitle}`);
  } else if (products.length === 2) {
    parts.push("Paket: Set od dve sveske");
    parts.push(`Izbor: ${products.map((product) => product.shortTitle).join(" + ")}`);
  } else if (products.length >= 3) {
    parts.push("Paket: Kompletna ponuda");
    parts.push("Izbor: Srpski jezik + Matematika + Svet oko nas");
  } else if (pdfTitles.length) {
    parts.push("Paket: PDF materijali");
  }

  if (pdfTitles.length) {
    parts.push(`Dopunski PDF materijali: ${pdfTitles.join(" + ")}`);
  }

  return parts.join("; ");
}
