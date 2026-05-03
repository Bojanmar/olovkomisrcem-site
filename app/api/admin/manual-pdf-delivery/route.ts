import { NextResponse } from "next/server";

import { getOlovkomPdfProductById } from "@/lib/olovkomisrcem-pdf-products";
import {
  createPdfOrder,
  markPdfOrderAsSent,
  updatePdfOrderStatus,
} from "@/lib/pdf-orders";
import { sendPdfDeliveryEmail } from "@/lib/pdf-order-email";

type ManualPdfDeliveryPayload = {
  key?: string;
  customerName?: string;
  customerEmail?: string;
  productId?: string;
};

function isAuthorized(key?: string) {
  return Boolean(process.env.ADMIN_PANEL_SECRET) && key === process.env.ADMIN_PANEL_SECRET;
}

export async function POST(request: Request) {
  try {
    const payload = (await request.json()) as ManualPdfDeliveryPayload;

    if (!isAuthorized(payload.key)) {
      return NextResponse.json({ ok: false, message: "Unauthorized" }, { status: 401 });
    }

    const customerName = payload.customerName?.trim() || "";
    const customerEmail = payload.customerEmail?.trim() || "";
    const productId = payload.productId?.trim() || "";

    if (!customerName || !customerEmail || !productId) {
      return NextResponse.json(
        { ok: false, message: "Ime, email i PDF materijal su obavezni." },
        { status: 400 },
      );
    }

    const product = getOlovkomPdfProductById(productId);

    if (!product) {
      return NextResponse.json(
        { ok: false, message: "Izabrani PDF materijal nije pronađen." },
        { status: 404 },
      );
    }

    const order = await createPdfOrder({
      brandSlug: "olovkomisrcem",
      customerName,
      customerEmail,
      productId: product.id,
      productTitle: product.title,
      productPrice: product.priceRsd,
      productFilePath: product.filePath,
      status: "paid",
    });

    const paidOrder =
      order.status === "paid" ? order : await updatePdfOrderStatus(order.id, "paid");

    if (!paidOrder) {
      throw new Error("Nije moguće pripremiti PDF porudžbinu.");
    }

    await sendPdfDeliveryEmail(paidOrder);
    const sentOrder = await markPdfOrderAsSent(order.id);

    return NextResponse.json({
      ok: true,
      orderId: sentOrder?.orderId || order.orderId,
      productTitle: product.title,
      customerEmail,
    });
  } catch (error) {
    console.error("Manual PDF delivery failed", error);

    return NextResponse.json(
      { ok: false, message: "Ručno slanje PDF pristupa nije uspelo." },
      { status: 500 },
    );
  }
}
