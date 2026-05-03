export function parseWorkbookSelectionRows(selectedPackage: string) {
  const normalizedParts = selectedPackage
    .split(";")
    .map((part) => part.trim())
    .filter(Boolean);

  if (!normalizedParts.length) {
    return [{ label: "Paket", value: selectedPackage || "-" }];
  }

  return normalizedParts.map((part, index) => {
    const separatorIndex = part.indexOf(":");

    if (separatorIndex === -1) {
      return {
        label: index === 0 ? "Paket" : `Stavka ${index + 1}`,
        value: part,
      };
    }

    const rawLabel = part.slice(0, separatorIndex).trim();
    const value = part.slice(separatorIndex + 1).trim() || "-";

    const labelMap: Record<string, string> = {
      Paket: "Paket",
      Package: "Paket",
      Izbor: "Izbor",
      Selection: "Izbor",
      "Dopunski PDF materijali": "Dopunski PDF",
      "PDF add-ons": "Dopunski PDF",
    };

    return {
      label: labelMap[rawLabel] || rawLabel,
      value,
    };
  });
}

export function extractWorkbookAddonTitles(selectedPackage: string) {
  const pdfRow = parseWorkbookSelectionRows(selectedPackage).find(
    (row) => row.label === "Dopunski PDF",
  );

  if (!pdfRow?.value || pdfRow.value === "-") {
    return [];
  }

  return pdfRow.value
    .split("+")
    .map((title) => title.trim())
    .filter(Boolean);
}
