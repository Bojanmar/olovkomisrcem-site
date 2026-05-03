import Link from "next/link";
import { Check } from "lucide-react";
import { notFound } from "next/navigation";

import {
  getPdfOrderByApprovalToken,
  markPdfOrderAsSent,
  updatePdfOrderStatus,
} from "@/lib/pdf-orders";
import { sendPdfDeliveryEmail } from "@/lib/pdf-order-email";

export default async function ReviewPdfOrderPage({
  params,
}: {
  params: Promise<{ action: string; token: string }>;
}) {
  const { action, token } = await params;
  let deliveryErrorMessage = "";

  if (action !== "approve") {
    notFound();
  }

  const order = await getPdfOrderByApprovalToken(token);

  if (!order) {
    notFound();
  }

  if (order.status !== "sent") {
    const paidOrder =
      order.status === "pending_payment"
        ? await updatePdfOrderStatus(order.id, "paid")
        : order;

    if (paidOrder) {
      try {
        await sendPdfDeliveryEmail(paidOrder);
        const sentOrder = await markPdfOrderAsSent(order.id);
        if (!sentOrder) {
          throw new Error("Unable to mark PDF order as sent.");
        }
        order.status = sentOrder.status;
        order.sentAt = sentOrder.sentAt;
        order.paidAt = sentOrder.paidAt;
        order.updatedAt = sentOrder.updatedAt;
      } catch (error) {
        console.error("Failed to send PDF after review confirmation", error);
        deliveryErrorMessage =
          error instanceof Error
            ? error.message
            : "PDF pristup nije mogao da bude poslat kupcu.";
      }
    }
  }

  return (
    <main className="min-h-screen">
      <div className="container-shell flex min-h-screen items-center justify-center py-6">
        <section className="surface-card w-full max-w-xl px-6 py-7 text-center sm:px-8">
          <p className="section-label mx-auto">Potvrda PDF porudžbine</p>
          <div className="mx-auto mt-5 flex h-20 w-20 items-center justify-center rounded-full bg-[var(--primary)] text-white shadow-[0_24px_52px_-26px_rgba(74,49,39,0.42)]">
            <Check className="h-10 w-10" strokeWidth={2.4} />
          </div>
          <p className="mt-4 text-[11px] font-semibold uppercase tracking-[0.18em] text-[rgba(11,31,59,0.58)]">
            Uspešno ste potvrdili uplatu
          </p>
          <h1 className="mt-5 text-[2.3rem] font-semibold tracking-[-0.06em] text-[var(--primary)]">
            {deliveryErrorMessage ? "Potvrda je zabeležena" : "PDF pristup je poslat kupcu"}
          </h1>
          <p className="mt-4 text-sm leading-7 text-[var(--muted)] sm:text-[15px]">
            {deliveryErrorMessage
              ? "Uplata je označena kao potvrđena, ali završni pristup kupcu još nije poslat."
              : "Sistem je označio porudžbinu kao plaćenu i poslao zaštićeni link za pregled i štampu na email kupca."}
          </p>

          {deliveryErrorMessage ? (
            <p className="mt-4 rounded-[16px] border border-[rgba(180,35,24,0.12)] bg-[rgba(180,35,24,0.04)] px-4 py-3 text-sm leading-6 text-[#b42318]">
              {deliveryErrorMessage}
            </p>
          ) : null}

          <div className="mt-6 rounded-[20px] border border-[rgba(11,31,59,0.08)] bg-[var(--surface)] px-5 py-5 text-left">
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[rgba(11,31,59,0.58)]">
              Detalji porudžbine
            </p>
            <p className="mt-3 text-lg font-semibold text-[var(--primary)]">
              {order.productTitle}
            </p>
            <p className="mt-2 font-mono text-xs text-[var(--muted)]">
              Order ID: {order.orderId}
            </p>
            <p className="mt-2 text-sm text-[var(--muted)]">{order.customerEmail}</p>
            <p className="mt-2 text-sm text-[var(--muted)]">
              Status: {order.status}
            </p>
          </div>

          <Link
            href="/"
            className="mt-6 inline-flex min-h-11 items-center justify-center rounded-full bg-[var(--primary)] px-5 text-sm font-semibold text-white"
          >
            Povratak na početnu
          </Link>
        </section>
      </div>
    </main>
  );
}
