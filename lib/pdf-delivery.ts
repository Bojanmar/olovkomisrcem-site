import { getOlovkomPdfProductById } from "@/lib/olovkomisrcem-pdf-products";
import { siteConfig } from "@/lib/site-config";
import type { PdfOrderRecord } from "@/lib/storage/types";

const PDF_DELIVERY_VALID_DAYS = 7;

export function getPdfDeliveryLink(token: string) {
  return `${siteConfig.siteUrl}/pdf-pristup/${token}`;
}

export function getPdfDeliveryDocumentLink(token: string) {
  return `${siteConfig.siteUrl}/api/pdf-access/${token}`;
}

export function getPdfDeliveryValidityDays() {
  return PDF_DELIVERY_VALID_DAYS;
}

export function getPdfProductDeliveryObjectKey(order: PdfOrderRecord) {
  const product = getOlovkomPdfProductById(order.productId);
  return product?.deliveryObjectKey || "";
}

export function isPdfDeliveryExpired(order: PdfOrderRecord) {
  if (!order.deliveryExpiresAt) {
    return true;
  }

  return new Date(order.deliveryExpiresAt).getTime() < Date.now();
}

export function canAccessPdfDelivery(order: PdfOrderRecord) {
  return order.status === "sent" && !isPdfDeliveryExpired(order);
}

export function buildPdfWatermark(order: PdfOrderRecord) {
  const safeName = order.customerName || "Kupac";

  return `${safeName} • ${order.customerEmail} • ${order.orderId}`;
}
