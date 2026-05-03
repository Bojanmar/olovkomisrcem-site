import { cookies } from "next/headers";
import { NextResponse } from "next/server";

import { hasAdminSessionCookie, isAdminSecretKeyValid } from "@/lib/admin-auth";
import { getOlovkomPdfProductById } from "@/lib/olovkomisrcem-pdf-products";
import {
  sendPdfOrderAdminNotification,
  sendPdfPaymentInstructionsEmail,
} from "@/lib/pdf-order-email";
import { createPdfOrder } from "@/lib/pdf-orders";
import {
  buildWorkbookSelectedPackage,
  getWorkbookPriceTotal,
  getWorkbookProductsByIds,
} from "@/lib/workbook-products";
import {
  sendWorkbookAdminNotification,
  sendWorkbookPaymentInstructionsEmail,
} from "@/lib/workbook-inquiry-email";
import {
  createWorkbookInquiry,
} from "@/lib/workbook-inquiries";

type ManualOrderPayload = {
  key?: string;
  customerName?: string;
  customerEmail?: string;
  customerPhone?: string;
  customerAddress?: string;
  workbookIds?: string[];
  pdfIds?: string[];
};

async function isAuthorized(key?: string) {
  if (isAdminSecretKeyValid(key)) {
    return true;
  }

  const cookieStore = await cookies();
  return hasAdminSessionCookie(cookieStore);
}

function normalizeIdArray(input: unknown) {
  if (!Array.isArray(input)) {
    return [];
  }

  return Array.from(
    new Set(
      input
        .filter((value): value is string => typeof value === "string")
        .map((value) => value.trim())
        .filter(Boolean),
    ),
  );
}

export async function POST(request: Request) {
  try {
    const payload = (await request.json()) as ManualOrderPayload;

    if (!(await isAuthorized(payload.key))) {
      return NextResponse.json({ ok: false, message: "Unauthorized" }, { status: 401 });
    }

    const customerName = payload.customerName?.trim() || "";
    const customerEmail = payload.customerEmail?.trim() || "";
    const customerPhone = payload.customerPhone?.trim() || "";
    const customerAddress = payload.customerAddress?.trim() || "";
    const workbookIds = normalizeIdArray(payload.workbookIds);
    const pdfIds = normalizeIdArray(payload.pdfIds);

    if (!customerName || !customerEmail) {
      return NextResponse.json(
        { ok: false, message: "Ime i email adresa su obavezni." },
        { status: 400 },
      );
    }

    if (!workbookIds.length && !pdfIds.length) {
      return NextResponse.json(
        { ok: false, message: "Izaberi makar jednu stavku za porudžbinu." },
        { status: 400 },
      );
    }

    const selectedWorkbooks = getWorkbookProductsByIds(workbookIds);
    const selectedPdfs = pdfIds
      .map((productId) => getOlovkomPdfProductById(productId))
      .filter((product): product is NonNullable<typeof product> => Boolean(product));

    if (workbookIds.length && !selectedWorkbooks.length) {
      return NextResponse.json(
        { ok: false, message: "Izabrane sveske nisu pronađene." },
        { status: 404 },
      );
    }

    if (pdfIds.length && !selectedPdfs.length) {
      return NextResponse.json(
        { ok: false, message: "Izabrani PDF materijali nisu pronađeni." },
        { status: 404 },
      );
    }

    if (selectedWorkbooks.length && (!customerPhone || !customerAddress)) {
      return NextResponse.json(
        {
          ok: false,
          message: "Za slanje svesaka potrebno je da uneseš i telefon i adresu kupca.",
        },
        { status: 400 },
      );
    }

    if (selectedWorkbooks.length) {
      const pdfTitles = selectedPdfs.map((product) => product.title);
      const inquiry = await createWorkbookInquiry({
        brandSlug: "olovkomisrcem",
        brandName: "Olovkom i srcem",
        source: "manual",
        parentName: customerName,
        address: customerAddress,
        phone: customerPhone,
        email: customerEmail,
        selectedPackage: buildWorkbookSelectedPackage({
          workbookIds: selectedWorkbooks.map((product) => product.id),
          pdfTitles,
        }),
        priceRsd:
          getWorkbookPriceTotal(selectedWorkbooks.map((product) => product.id)) +
          selectedPdfs.reduce((sum, product) => sum + product.priceRsd, 0),
        message: "Ručna porudžbina kreirana iz admin panela.",
      });

      for (const pdfProduct of selectedPdfs) {
        await createPdfOrder({
          brandSlug: "olovkomisrcem",
          source: "manual",
          linkedWorkbookInquiryId: inquiry.id,
          customerName,
          customerEmail,
          productId: pdfProduct.id,
          productTitle: pdfProduct.title,
          productPrice: pdfProduct.priceRsd,
          productFilePath: pdfProduct.filePath,
          status: "pending_payment",
        });
      }
      await Promise.all([
        sendWorkbookAdminNotification(inquiry),
        sendWorkbookPaymentInstructionsEmail(inquiry),
      ]);

      return NextResponse.json({
        ok: true,
        mode: selectedPdfs.length ? "combined" : "workbooks",
        orderId: inquiry.orderId,
        workbookCount: selectedWorkbooks.length,
        pdfCount: selectedPdfs.length,
        status: "pending_payment",
      });
    }

    const orders = [];

    for (const pdfProduct of selectedPdfs) {
      const order = await createPdfOrder({
        brandSlug: "olovkomisrcem",
        source: "manual",
        customerName,
        customerEmail,
        productId: pdfProduct.id,
        productTitle: pdfProduct.title,
        productPrice: pdfProduct.priceRsd,
        productFilePath: pdfProduct.filePath,
        status: "pending_payment",
      });

      orders.push(order);
    }

    await Promise.all(
      orders.flatMap((order) => [
        sendPdfPaymentInstructionsEmail(order, {
          parentName: customerName,
          address: customerAddress,
          phone: customerPhone,
        }),
        sendPdfOrderAdminNotification(order, {
          parentName: customerName,
          address: customerAddress,
          phone: customerPhone,
        }),
      ]),
    );

    return NextResponse.json({
      ok: true,
      mode: "pdf",
      orderIds: orders.map((order) => order.orderId),
      pdfCount: orders.length,
      workbookCount: 0,
      status: "pending_payment",
    });
  } catch (error) {
    console.error("Manual order delivery failed", error);

    return NextResponse.json(
      { ok: false, message: "Ručno kreiranje porudžbine nije uspelo." },
      { status: 500 },
    );
  }
}
