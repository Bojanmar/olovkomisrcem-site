import { PDFDocument, rgb, StandardFonts } from "pdf-lib";

export async function createWatermarkedPdf(
  sourceBytes: Uint8Array,
  customerName: string,
) {
  const document = await PDFDocument.load(sourceBytes);
  const font = await document.embedFont(StandardFonts.Helvetica);
  const footerNotice = "Zabranjeno deljenje i umnožavanje";

  for (const page of document.getPages()) {
    const { width } = page.getSize();
    const footerY = 20;
    const nameSize = 10;
    const noticeSize = 9;
    const nameWidth = font.widthOfTextAtSize(customerName, nameSize);
    const noticeWidth = font.widthOfTextAtSize(footerNotice, noticeSize);

    page.drawLine({
      start: { x: 28, y: 38 },
      end: { x: width - 28, y: 38 },
      thickness: 0.6,
      color: rgb(0.84, 0.87, 0.92),
      opacity: 0.85,
    });

    page.drawText(customerName, {
      x: Math.max(28, (width - nameWidth) / 2),
      y: footerY + 10,
      size: nameSize,
      font,
      color: rgb(0.44, 0.49, 0.58),
      opacity: 0.82,
    });

    page.drawText(footerNotice, {
      x: Math.max(28, (width - noticeWidth) / 2),
      y: footerY - 2,
      size: noticeSize,
      font,
      color: rgb(0.57, 0.61, 0.69),
      opacity: 0.82,
    });
  }

  return document.save();
}
