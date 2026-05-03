"use client";

import { useState } from "react";

type PdfProductOption = {
  id: string;
  title: string;
  category: string;
  priceLabel: string;
};

type WorkbookInquirySummary = {
  id: string;
  orderId: string;
  parentName: string;
  email: string;
  phone: string;
  selectedPackage: string;
  status: string;
  createdAt: string;
};

type PdfOrderSummary = {
  id: string;
  orderId: string;
  customerName: string;
  customerEmail: string;
  productTitle: string;
  status: string;
  linkedWorkbookInquiryId: string | null;
  createdAt: string;
};

type AdminClientProps = {
  adminKey: string;
  pdfProducts: PdfProductOption[];
  workbookInquiries: WorkbookInquirySummary[];
  pdfOrders: PdfOrderSummary[];
};

export function AdminClient({
  adminKey,
  pdfProducts,
  workbookInquiries,
  pdfOrders,
}: AdminClientProps) {
  const [customerName, setCustomerName] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [productId, setProductId] = useState(pdfProducts[0]?.id ?? "");
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState("");
  const [messageTone, setMessageTone] = useState<"idle" | "success" | "error">("idle");

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true);
    setMessage("");

    try {
      const response = await fetch("/api/admin/manual-pdf-delivery", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          key: adminKey,
          customerName,
          customerEmail,
          productId,
        }),
      });

      const payload = (await response.json()) as { ok: boolean; message?: string; orderId?: string; productTitle?: string };

      if (!response.ok || !payload.ok) {
        throw new Error(payload.message || "Slanje nije uspelo.");
      }

      setMessageTone("success");
      setMessage(
        `PDF pristup je poslat na ${customerEmail} za "${payload.productTitle}" (porudžbina ${payload.orderId}).`,
      );
      setCustomerName("");
      setCustomerEmail("");
      setProductId(pdfProducts[0]?.id ?? "");
    } catch (error) {
      setMessageTone("error");
      setMessage(error instanceof Error ? error.message : "Slanje nije uspelo.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="space-y-8">
      <section className="rounded-[28px] border border-[rgba(187,202,226,0.32)] bg-white/90 p-6 shadow-[0_24px_48px_-36px_rgba(32,50,79,0.22)]">
        <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#8ea3be]">
          Ručno slanje PDF pristupa
        </p>
        <h2 className="mt-2 text-[1.65rem] font-semibold tracking-[-0.05em] text-[#233750]">
          Dodaj DM porudžbinu i pošalji pristup
        </h2>
        <p className="mt-2 max-w-[42rem] text-sm leading-7 text-[#6b7f9d]">
          Za Instagram, Viber ili telefonske porudžbine unesi ime, email i izaberi PDF materijal.
          Kupcu stiže isti zaštićeni link za pregled i štampu kao i kod porudžbina sa sajta.
        </p>

        <form onSubmit={handleSubmit} className="mt-5 grid gap-4 md:grid-cols-2">
          <label className="space-y-2">
            <span className="text-sm font-medium text-[#233750]">Ime i prezime</span>
            <input
              value={customerName}
              onChange={(event) => setCustomerName(event.target.value)}
              className="min-h-12 w-full rounded-[18px] border border-[rgba(187,202,226,0.5)] bg-white px-4 text-sm text-[#233750] outline-none transition focus:border-[#df7e9f]"
              placeholder="Unesi ime kupca"
              required
            />
          </label>

          <label className="space-y-2">
            <span className="text-sm font-medium text-[#233750]">Email adresa</span>
            <input
              type="email"
              value={customerEmail}
              onChange={(event) => setCustomerEmail(event.target.value)}
              className="min-h-12 w-full rounded-[18px] border border-[rgba(187,202,226,0.5)] bg-white px-4 text-sm text-[#233750] outline-none transition focus:border-[#df7e9f]"
              placeholder="ime@email.com"
              required
            />
          </label>

          <label className="space-y-2 md:col-span-2">
            <span className="text-sm font-medium text-[#233750]">PDF materijal</span>
            <select
              value={productId}
              onChange={(event) => setProductId(event.target.value)}
              className="min-h-12 w-full rounded-[18px] border border-[rgba(187,202,226,0.5)] bg-white px-4 text-sm text-[#233750] outline-none transition focus:border-[#df7e9f]"
              required
            >
              {pdfProducts.map((product) => (
                <option key={product.id} value={product.id}>
                  {product.title} · {product.category} · {product.priceLabel}
                </option>
              ))}
            </select>
          </label>

          <div className="md:col-span-2">
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex min-h-12 items-center justify-center rounded-full bg-[linear-gradient(135deg,#e88db1,#df7e9f)] px-6 text-sm font-semibold text-white shadow-[0_22px_38px_-24px_rgba(223,126,159,0.54)] disabled:cursor-not-allowed disabled:opacity-70"
            >
              {submitting ? "Šaljem pristup..." : "Pošalji PDF pristup"}
            </button>
          </div>
        </form>

        {message ? (
          <p
            className={`mt-4 rounded-[16px] px-4 py-3 text-sm leading-6 ${
              messageTone === "success"
                ? "border border-[rgba(47,158,98,0.18)] bg-[rgba(232,248,238,0.92)] text-[#2f7a54]"
                : "border border-[rgba(180,35,24,0.12)] bg-[rgba(180,35,24,0.04)] text-[#b42318]"
            }`}
          >
            {message}
          </p>
        ) : null}
      </section>

      <section className="grid gap-8 xl:grid-cols-2">
        <article className="rounded-[28px] border border-[rgba(187,202,226,0.32)] bg-white/90 p-6 shadow-[0_24px_48px_-36px_rgba(32,50,79,0.22)]">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#8ea3be]">
                Workbook porudžbine
              </p>
              <h2 className="mt-2 text-[1.35rem] font-semibold tracking-[-0.05em] text-[#233750]">
                Sve porudžbine sa sajta
              </h2>
            </div>
            <span className="rounded-full bg-[rgba(232,248,238,0.95)] px-3 py-1 text-xs font-semibold text-[#2f9e62]">
              {workbookInquiries.length}
            </span>
          </div>

          <div className="mt-5 space-y-3">
            {workbookInquiries.map((inquiry) => (
              <div
                key={inquiry.id}
                className="rounded-[20px] border border-[rgba(187,202,226,0.32)] bg-[linear-gradient(180deg,rgba(255,255,255,0.95),rgba(248,251,255,0.92))] px-4 py-4"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-sm font-semibold text-[#233750]">{inquiry.parentName}</p>
                    <p className="mt-1 text-xs text-[#7b8ea8]">
                      #{inquiry.orderId} · {inquiry.email || "Bez email adrese"}
                    </p>
                  </div>
                  <span className="rounded-full border border-[rgba(187,202,226,0.4)] bg-white px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#6b7f9d]">
                    {inquiry.status}
                  </span>
                </div>
                <p className="mt-3 text-sm leading-6 text-[#4e6482]">{inquiry.selectedPackage}</p>
                <p className="mt-2 text-xs text-[#8ea3be]">
                  {new Date(inquiry.createdAt).toLocaleString("sr-RS")} · {inquiry.phone}
                </p>
              </div>
            ))}
          </div>
        </article>

        <article className="rounded-[28px] border border-[rgba(187,202,226,0.32)] bg-white/90 p-6 shadow-[0_24px_48px_-36px_rgba(32,50,79,0.22)]">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#8ea3be]">
                PDF porudžbine
              </p>
              <h2 className="mt-2 text-[1.35rem] font-semibold tracking-[-0.05em] text-[#233750]">
                Automatske i ručne isporuke
              </h2>
            </div>
            <span className="rounded-full bg-[rgba(255,242,247,0.95)] px-3 py-1 text-xs font-semibold text-[#df7e9f]">
              {pdfOrders.length}
            </span>
          </div>

          <div className="mt-5 space-y-3">
            {pdfOrders.map((order) => (
              <div
                key={order.id}
                className="rounded-[20px] border border-[rgba(187,202,226,0.32)] bg-[linear-gradient(180deg,rgba(255,255,255,0.95),rgba(248,251,255,0.92))] px-4 py-4"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-sm font-semibold text-[#233750]">{order.customerName || "Kupac"}</p>
                    <p className="mt-1 text-xs text-[#7b8ea8]">
                      #{order.orderId} · {order.customerEmail}
                    </p>
                  </div>
                  <span className="rounded-full border border-[rgba(187,202,226,0.4)] bg-white px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#6b7f9d]">
                    {order.status}
                  </span>
                </div>
                <p className="mt-3 text-sm leading-6 text-[#4e6482]">{order.productTitle}</p>
                <p className="mt-2 text-xs text-[#8ea3be]">
                  {new Date(order.createdAt).toLocaleString("sr-RS")}
                  {order.linkedWorkbookInquiryId ? " · povezano sa workbook porudžbinom" : " · ručno / samostalno"}
                </p>
              </div>
            ))}
          </div>
        </article>
      </section>
    </div>
  );
}
