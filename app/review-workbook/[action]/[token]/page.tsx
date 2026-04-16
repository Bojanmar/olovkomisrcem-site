import Link from "next/link";
import { Check } from "lucide-react";
import { notFound } from "next/navigation";

import {
  getWorkbookInquiryByApprovalToken,
  updateWorkbookInquiryStatus,
} from "@/lib/workbook-inquiries";
import { sendWorkbookConfirmedEmail } from "@/lib/workbook-inquiry-email";

export default async function ReviewWorkbookInquiryPage({
  params,
}: {
  params: Promise<{ action: string; token: string }>;
}) {
  const { action, token } = await params;

  if (action !== "approve") {
    notFound();
  }

  const inquiry = await getWorkbookInquiryByApprovalToken(token);

  if (!inquiry) {
    notFound();
  }

  if (inquiry.status !== "confirmed") {
    const confirmedInquiry =
      inquiry.status === "pending_payment" || inquiry.status === "paid"
        ? await updateWorkbookInquiryStatus(inquiry.id, "confirmed")
        : inquiry;

    if (confirmedInquiry) {
      try {
        await sendWorkbookConfirmedEmail(confirmedInquiry);
        inquiry.status = confirmedInquiry.status;
        inquiry.updatedAt = confirmedInquiry.updatedAt;
        inquiry.paidAt = confirmedInquiry.paidAt;
        inquiry.confirmedAt = confirmedInquiry.confirmedAt;
      } catch (error) {
        console.error("Failed to send workbook confirmation after review", error);
      }
    }
  }

  return (
    <main className="min-h-screen">
      <div className="container-shell flex min-h-screen items-center justify-center py-6">
        <section className="surface-card w-full max-w-xl px-6 py-7 text-center sm:px-8">
          <p className="section-label mx-auto">Potvrda workbook porudzbine</p>
          <div className="mx-auto mt-5 flex h-20 w-20 items-center justify-center rounded-full bg-[var(--primary)] text-white shadow-[0_24px_52px_-26px_rgba(74,49,39,0.42)]">
            <Check className="h-10 w-10" strokeWidth={2.4} />
          </div>
          <p className="mt-4 text-[11px] font-semibold uppercase tracking-[0.18em] text-[rgba(11,31,59,0.58)]">
            Uspesno ste potvrdili uplatu
          </p>
          <h1 className="mt-5 text-[2.2rem] font-semibold tracking-[-0.06em] text-[var(--primary)]">
            Paket je spreman za slanje
          </h1>
          <p className="mt-4 text-sm leading-7 text-[var(--muted)] sm:text-[15px]">
            Sistem je oznacio porudzbinu kao potvrdjenu i kupcu je automatski poslat
            email da je paket prihvacen i ide na slanje.
          </p>

          <div className="mt-6 rounded-[20px] border border-[rgba(11,31,59,0.08)] bg-[var(--surface)] px-5 py-5 text-left">
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[rgba(11,31,59,0.58)]">
              Detalji porudzbine
            </p>
            <p className="mt-3 text-lg font-semibold text-[var(--primary)]">
              {inquiry.selectedPackage}
            </p>
            <p className="mt-2 font-mono text-xs text-[var(--muted)]">
              Order ID: {inquiry.orderId}
            </p>
            <p className="mt-2 text-sm text-[var(--muted)]">{inquiry.email}</p>
            <p className="mt-2 text-sm text-[var(--muted)]">
              Status: {inquiry.status}
            </p>
          </div>

          <Link
            href="/"
            className="mt-6 inline-flex min-h-11 items-center justify-center rounded-full bg-[var(--primary)] px-5 text-sm font-semibold text-white"
          >
            Povratak na pocetnu
          </Link>
        </section>
      </div>
    </main>
  );
}
