import { NextResponse } from "next/server";

import { olovkomPdfProducts } from "@/lib/olovkomisrcem-pdf-products";
import { createPdfOrder } from "@/lib/pdf-orders";
import { createWorkbookInquiry } from "@/lib/workbook-inquiries";
import {
  sendWorkbookAdminNotification,
  sendWorkbookPaymentInstructionsEmail,
} from "@/lib/workbook-inquiry-email";
import { extractWorkbookAddonTitles } from "@/lib/workbook-selection";

type WorkbookInquiryPayload = {
  locale: "en" | "sr";
  brandName: string;
  parentName: string;
  address: string;
  phone: string;
  email?: string;
  selectedPackage: string;
  priceRsd?: number;
  message?: string;
};

function parsePriceRsd(input: string) {
  const match = input.match(/(\d{1,3}(?:[.,]\d{3})+|\d+)/);

  if (!match) {
    return 0;
  }

  return Number(match[1].replace(/[.,]/g, ""));
}

export async function POST(request: Request) {
  try {
    const payload = (await request.json()) as WorkbookInquiryPayload;
    const priceRsd =
      typeof payload.priceRsd === "number" && Number.isFinite(payload.priceRsd)
        ? payload.priceRsd
        : parsePriceRsd(payload.selectedPackage);

    const inquiry = await createWorkbookInquiry({
      brandSlug: "olovkomisrcem",
      brandName: payload.brandName,
      source: "website",
      parentName: payload.parentName,
      address: payload.address,
      phone: payload.phone,
      email: payload.email || "",
      selectedPackage: payload.selectedPackage,
      priceRsd,
      message: payload.message,
    });

    const addonTitles = extractWorkbookAddonTitles(inquiry.selectedPackage);
    const addonProducts = addonTitles
      .map((title) => olovkomPdfProducts.find((product) => product.title === title))
      .filter((product): product is NonNullable<typeof product> => Boolean(product));

    await Promise.all(
      addonProducts.map((product) =>
        createPdfOrder({
          brandSlug: "olovkomisrcem",
          source: "website",
          linkedWorkbookInquiryId: inquiry.id,
          customerName: payload.parentName,
          customerEmail: payload.email || "",
          productId: product.id,
          productTitle: product.title,
          productPrice: product.priceRsd,
          productFilePath: product.filePath,
          status: "pending_payment",
        }),
      ),
    );

    await Promise.all([
      sendWorkbookAdminNotification(inquiry),
      sendWorkbookPaymentInstructionsEmail(inquiry),
    ]);

    return NextResponse.json({
      ok: true,
      inquiryId: inquiry.id,
      orderId: inquiry.orderId,
      status: inquiry.status,
    });
  } catch (error) {
    console.error("Workbook inquiry submit failed", error);

    return NextResponse.json(
      { ok: false, message: "Failed to send workbook inquiry" },
      { status: 500 },
    );
  }
}
