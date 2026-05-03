import { NextResponse } from "next/server";

import { canAccessPdfDelivery, buildPdfWatermark, getPdfProductDeliveryObjectKey } from "@/lib/pdf-delivery";
import { getPdfOrderByDeliveryToken } from "@/lib/pdf-orders";
import { createWatermarkedPdf } from "@/lib/pdf-watermark";
import { getR2ObjectBytes, hasR2Config } from "@/lib/r2";

export async function GET(
  _request: Request,
  context: { params: Promise<{ token: string }> },
) {
  try {
    const { token } = await context.params;
    const order = await getPdfOrderByDeliveryToken(token);

    if (!order) {
      return new NextResponse("PDF pristup nije pronađen.", { status: 404 });
    }

    if (!canAccessPdfDelivery(order)) {
      return new NextResponse("PDF pristup je istekao ili još nije aktiviran.", {
        status: 403,
      });
    }

    if (!hasR2Config()) {
      return new NextResponse("R2 pristup nije konfigurisan.", { status: 500 });
    }

    const objectKey = getPdfProductDeliveryObjectKey(order);

    if (!objectKey) {
      return new NextResponse("PDF materijal još nije povezan sa storage fajlom.", {
        status: 409,
      });
    }

    const originalPdfBytes = await getR2ObjectBytes(objectKey);
    const watermarkedPdfBytes = await createWatermarkedPdf(
      originalPdfBytes,
      buildPdfWatermark(order),
    );

    return new NextResponse(Buffer.from(watermarkedPdfBytes), {
      status: 200,
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `inline; filename="${encodeURIComponent(order.productTitle)}.pdf"`,
        "Cache-Control": "private, no-store, max-age=0",
        "X-Robots-Tag": "noindex, nofollow, noarchive",
      },
    });
  } catch (error) {
    console.error("Protected PDF access failed", error);
    return new NextResponse("Došlo je do greške pri otvaranju PDF materijala.", {
      status: 500,
    });
  }
}
