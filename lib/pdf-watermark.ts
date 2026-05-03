import { degrees, PDFDocument, rgb, StandardFonts } from "pdf-lib";

export async function createWatermarkedPdf(
  sourceBytes: Uint8Array,
  watermarkText: string,
) {
  const document = await PDFDocument.load(sourceBytes);
  const font = await document.embedFont(StandardFonts.Helvetica);

  for (const page of document.getPages()) {
    const { width, height } = page.getSize();
    const positions = [
      { x: width * 0.18, y: height * 0.22 },
      { x: width * 0.52, y: height * 0.34 },
      { x: width * 0.24, y: height * 0.62 },
      { x: width * 0.6, y: height * 0.74 },
    ];

    for (const position of positions) {
      page.drawText(watermarkText, {
        x: position.x,
        y: position.y,
        size: Math.max(14, Math.min(width, height) * 0.022),
        font,
        color: rgb(0.65, 0.7, 0.78),
        opacity: 0.18,
        rotate: degrees(34),
      });
    }
  }

  return document.save();
}
