import Link from "next/link";
import { Printer } from "lucide-react";

import {
  canAccessPdfDelivery,
  getPdfDeliveryDocumentLink,
  getPdfDeliveryValidityDays,
  getPdfProductDeliveryObjectKey,
  isPdfDeliveryExpired,
} from "@/lib/pdf-delivery";
import { getPdfOrderByDeliveryToken } from "@/lib/pdf-orders";

export default async function PdfAccessPage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;
  const order = await getPdfOrderByDeliveryToken(token);

  if (!order) {
    return (
      <main className="min-h-screen">
        <div className="container-shell flex min-h-screen items-center justify-center py-6">
          <section className="surface-card w-full max-w-2xl px-6 py-7 text-center sm:px-8">
            <p className="section-label mx-auto">PDF pristup</p>
            <h1 className="mt-5 text-[2.1rem] font-semibold tracking-[-0.06em] text-[var(--primary)]">
              Link nije pronađen
            </h1>
            <p className="mt-4 text-sm leading-7 text-[var(--muted)] sm:text-[15px]">
              Ovaj pristupni link nije važeći. Ako mislite da je u pitanju greška,
              odgovorite na email koji ste dobili uz porudžbinu.
            </p>
          </section>
        </div>
      </main>
    );
  }

  const isActive = canAccessPdfDelivery(order);
  const objectKey = getPdfProductDeliveryObjectKey(order);
  const documentUrl = getPdfDeliveryDocumentLink(order.deliveryToken);

  return (
    <main className="min-h-screen bg-[linear-gradient(180deg,#fff8fb_0%,#f6faff_100%)]">
      <div className="container-shell py-5 sm:py-7">
        <section className="surface-card mx-auto w-full max-w-6xl overflow-hidden px-4 py-5 sm:px-6 sm:py-6">
          <div className="flex flex-col gap-4 border-b border-[rgba(187,202,226,0.32)] pb-5 md:flex-row md:items-start md:justify-between">
            <div>
              <p className="section-label">PDF pristup</p>
              <h1 className="mt-3 text-[1.9rem] font-semibold tracking-[-0.06em] text-[var(--primary)] sm:text-[2.3rem]">
                {order.productTitle}
              </h1>
              <p className="mt-3 max-w-2xl text-sm leading-7 text-[var(--muted)] sm:text-[15px]">
                Materijal je dostupan za pregled i štampu kroz zaštićeni link koji važi{" "}
                {getPdfDeliveryValidityDays()} dana od potvrde uplate.
              </p>
            </div>
            <div className="rounded-[20px] border border-[rgba(187,202,226,0.35)] bg-white/82 px-4 py-3 text-sm text-[var(--muted)] shadow-[0_14px_30px_-24px_rgba(32,50,79,0.2)]">
              <p className="font-semibold text-[var(--primary)]">{order.customerName || "Kupac"}</p>
              <p className="mt-1">{order.customerEmail}</p>
              <p className="mt-1 font-mono text-xs">Porudžbina: {order.orderId}</p>
              <p className="mt-1">
                Važi do:{" "}
                {order.deliveryExpiresAt
                  ? new Date(order.deliveryExpiresAt).toLocaleString("sr-RS")
                  : "-"}
              </p>
            </div>
          </div>

          {!objectKey ? (
            <div className="mt-5 rounded-[24px] border border-[rgba(180,35,24,0.12)] bg-[rgba(180,35,24,0.04)] px-5 py-5 text-sm leading-7 text-[#b42318]">
              Ovaj PDF materijal još nije povezan sa odgovarajućim fajlom u storage-u.
              Pošaljite poruku na {order.customerEmail ? "isti email thread" : "kontakt email"} i
              poslaćemo novi pristup čim materijal bude postavljen.
            </div>
          ) : null}

          {isActive && objectKey ? (
            <>
              <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
                <p className="text-sm leading-6 text-[var(--muted)]">
                  U samom dokumentu je dodat watermark sa imenom, email adresom i brojem porudžbine.
                </p>
                <a
                  href={documentUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-[var(--primary)] px-5 text-sm font-semibold text-white shadow-[0_20px_40px_-24px_rgba(32,50,79,0.28)]"
                >
                  <Printer className="h-4 w-4" />
                  Otvori za štampu
                </a>
              </div>

              <div className="mt-5 overflow-hidden rounded-[28px] border border-[rgba(187,202,226,0.3)] bg-white shadow-[0_22px_48px_-34px_rgba(32,50,79,0.22)]">
                <iframe
                  title={order.productTitle}
                  src={`${documentUrl}#toolbar=0&navpanes=0&scrollbar=0`}
                  className="h-[72vh] w-full border-0"
                />
              </div>
            </>
          ) : (
            <div className="mt-5 rounded-[24px] border border-[rgba(187,202,226,0.32)] bg-white/82 px-5 py-5 text-sm leading-7 text-[var(--muted)]">
              <p className="font-semibold text-[var(--primary)]">
                {isPdfDeliveryExpired(order)
                  ? "Pristupni link je istekao"
                  : "Pristup još nije aktivan"}
              </p>
              <p className="mt-2">
                {isPdfDeliveryExpired(order)
                  ? "Link više nije aktivan jer je istekao rok od 7 dana. Ako vam je potreban novi pristup, odgovorite na email koji ste dobili uz porudžbinu."
                  : "PDF će biti dostupan čim uplata bude potvrđena i pošaljemo vam završni pristupni link."}
              </p>
            </div>
          )}

          <div className="mt-6 text-center">
            <Link
              href="/"
              className="inline-flex min-h-10 items-center justify-center rounded-full border border-[rgba(187,202,226,0.35)] bg-white px-4 text-sm font-semibold text-[var(--primary)]"
            >
              Povratak na početnu
            </Link>
          </div>
        </section>
      </div>
    </main>
  );
}
