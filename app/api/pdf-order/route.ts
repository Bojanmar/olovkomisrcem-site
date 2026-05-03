import { NextResponse } from "next/server";

import { getOlovkomPdfProductById } from "@/lib/olovkomisrcem-pdf-products";
import { createPdfOrder } from "@/lib/pdf-orders";
import {
  sendPdfOrderAdminNotification,
  sendPdfPaymentInstructionsEmail,
} from "@/lib/pdf-order-email";

type PdfOrderPayload = {
  parentName?: string;
  address?: string;
  email?: string;
  phone?: string;
  productId?: string;
  productIds?: string[];
};

export async function POST(request: Request) {
  try {
    const payload = (await request.json()) as PdfOrderPayload;
    const parentName = String(payload.parentName || "").trim();
    const address = String(payload.address || "").trim();
    const email = String(payload.email || "").trim();
    const phone = String(payload.phone || "").trim();
    const requestedIds = Array.isArray(payload.productIds)
      ? payload.productIds.map((item) => String(item || "").trim()).filter(Boolean)
      : String(payload.productId || "").trim()
        ? [String(payload.productId || "").trim()]
        : [];

    if (!parentName || !address || !phone || !email || !email.includes("@")) {
      return NextResponse.json(
        { ok: false, message: "Popunite ime i prezime, adresu, email i telefon." },
        { status: 400 },
      );
    }

    if (!requestedIds.length) {
      return NextResponse.json(
        { ok: false, message: "PDF materijal nije pronadjen." },
        { status: 400 },
      );
    }

    const products = requestedIds.reduce<
      NonNullable<ReturnType<typeof getOlovkomPdfProductById>>[]
    >((accumulator, productId) => {
      const product = getOlovkomPdfProductById(productId);

      if (product) {
        accumulator.push(product);
      }

      return accumulator;
    }, []);

    if (!products.length) {
      return NextResponse.json(
        { ok: false, message: "PDF materijal nije pronadjen." },
        { status: 400 },
      );
    }

    const orders = await Promise.all(
      products.map((product) =>
        createPdfOrder({
          brandSlug: "olovkomisrcem",
          source: "website",
          customerName: parentName,
          customerEmail: email,
          productId: product.id,
          productTitle: product.title,
          productPrice: product.priceRsd,
          productFilePath: product.filePath,
          status: "pending_payment",
        }),
      ),
    );

    await Promise.all(
      orders.flatMap((order) => [
        sendPdfPaymentInstructionsEmail(order, {
          parentName,
          address,
          phone,
        }),
        sendPdfOrderAdminNotification(order, {
          parentName,
          address,
          phone,
        }),
      ]),
    );

    return NextResponse.json({
      ok: true,
      orderIds: orders.map((order) => order.orderId),
      status: "pending_payment",
    });
  } catch (error) {
    console.error("PDF order submit failed", error);

    return NextResponse.json(
      { ok: false, message: "Neuspesno slanje zahteva za PDF." },
      { status: 500 },
    );
  }
}
