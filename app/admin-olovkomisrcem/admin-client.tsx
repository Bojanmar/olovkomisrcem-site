"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";

type WorkbookProductOption = {
  id: string;
  title: string;
  shortTitle: string;
  priceLabel: string;
};

type PdfProductOption = {
  id: string;
  title: string;
  category: string;
  curriculumArea?: string;
  priceLabel: string;
};

type WorkbookInquirySummary = {
  id: string;
  orderId: string;
  parentName: string;
  email: string;
  phone: string;
  selectedPackage: string;
  source: "website" | "manual";
  status: string;
  createdAt: string;
};

type PdfOrderSummary = {
  id: string;
  orderId: string;
  customerName: string;
  customerEmail: string;
  productTitle: string;
  source: "website" | "manual";
  status: string;
  linkedWorkbookInquiryId: string | null;
  createdAt: string;
};

type AdminClientProps = {
  adminKey: string;
  workbookProducts: WorkbookProductOption[];
  pdfProducts: PdfProductOption[];
  workbookInquiries: WorkbookInquirySummary[];
  pdfOrders: PdfOrderSummary[];
  visitCounts: Array<{
    date: string;
    count: number;
  }>;
};

type OrderFilter = "all" | "workbooks" | "pdf" | "combined";
type StatusTone = "success" | "warning" | "danger";

type UnifiedOrderRow = {
  id: string;
  orderId: string;
  customerName: string;
  customerEmail: string;
  type: Exclude<OrderFilter, "all">;
  source: "website" | "manual";
  statusLabel: string;
  statusTone: StatusTone;
  summary: string;
  createdAt: string;
};

const PAGE_SIZE = 5;

function formatDateKey(date: Date) {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Europe/Budapest",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(date);
}

function getStartOfWeekKey() {
  const now = new Date();
  const day = now.getDay();
  const diff = day === 0 ? 6 : day - 1;
  const start = new Date(now);
  start.setDate(now.getDate() - diff);
  return formatDateKey(start);
}

function sumVisitCounts(
  visitCounts: Array<{ date: string; count: number }>,
  from: string,
  to: string,
) {
  return visitCounts.reduce((sum, visit) => {
    if (visit.date >= from && visit.date <= to) {
      return sum + visit.count;
    }

    return sum;
  }, 0);
}

function normalizeWorkbookStatus(status: string) {
  if (status === "confirmed") {
    return { label: "Confirmed", tone: "success" as const };
  }

  if (status === "canceled") {
    return { label: "Declined", tone: "danger" as const };
  }

  return { label: "Pending", tone: "warning" as const };
}

function normalizePdfStatus(status: string) {
  if (status === "sent") {
    return { label: "Confirmed", tone: "success" as const };
  }

  if (status === "canceled") {
    return { label: "Declined", tone: "danger" as const };
  }

  return { label: "Pending", tone: "warning" as const };
}

function getSourceLabel(source: "website" | "manual") {
  return source === "manual" ? "Ručno" : "Sajt";
}

function getTypeLabel(type: Exclude<OrderFilter, "all">) {
  if (type === "combined") {
    return "Kombinovano";
  }

  if (type === "workbooks") {
    return "Sveske";
  }

  return "PDF";
}

function getStatusPillClass(tone: StatusTone) {
  if (tone === "success") {
    return "border-[rgba(49,139,86,0.18)] bg-[rgba(232,248,238,0.98)] text-[#2f8a55]";
  }

  if (tone === "danger") {
    return "border-[rgba(191,52,64,0.18)] bg-[rgba(255,239,241,0.98)] text-[#c0394b]";
  }

  return "border-[rgba(214,177,58,0.22)] bg-[rgba(255,247,214,0.98)] text-[#b3870f]";
}

function getFilterCount(rows: UnifiedOrderRow[], filter: OrderFilter) {
  if (filter === "all") {
    return rows.length;
  }

  return rows.filter((row) => row.type === filter).length;
}

function joinSelectedLabels(items: string[]) {
  if (!items.length) {
    return "Ništa nije izabrano";
  }

  return items.join(", ");
}

export function AdminClient({
  adminKey,
  workbookProducts,
  pdfProducts,
  workbookInquiries,
  pdfOrders,
  visitCounts,
}: AdminClientProps) {
  const router = useRouter();
  const [customerName, setCustomerName] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [customerAddress, setCustomerAddress] = useState("");
  const [selectedWorkbookIds, setSelectedWorkbookIds] = useState<string[]>([]);
  const [selectedPdfIds, setSelectedPdfIds] = useState<string[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState("");
  const [messageTone, setMessageTone] = useState<"idle" | "success" | "error">("idle");
  const [activeFilter, setActiveFilter] = useState<OrderFilter>("all");
  const [page, setPage] = useState(1);
  const [rangeFrom, setRangeFrom] = useState(getStartOfWeekKey);
  const [rangeTo, setRangeTo] = useState(() => formatDateKey(new Date()));

  const unifiedOrders = useMemo<UnifiedOrderRow[]>(() => {
    const workbookRows: UnifiedOrderRow[] = workbookInquiries.map((inquiry) => {
      const isCombined = inquiry.selectedPackage.includes("Dopunski PDF materijali:");
      const status = normalizeWorkbookStatus(inquiry.status);

      return {
        id: `workbook-${inquiry.id}`,
        orderId: inquiry.orderId,
        customerName: inquiry.parentName,
        customerEmail: inquiry.email || "-",
        type: isCombined ? "combined" : "workbooks",
        source: inquiry.source,
        statusLabel: status.label,
        statusTone: status.tone,
        summary: inquiry.selectedPackage,
        createdAt: inquiry.createdAt,
      };
    });

    const standalonePdfRows: UnifiedOrderRow[] = pdfOrders
      .filter((order) => !order.linkedWorkbookInquiryId)
      .map((order) => {
        const status = normalizePdfStatus(order.status);

        return {
          id: `pdf-${order.id}`,
          orderId: order.orderId,
          customerName: order.customerName || "Kupac",
          customerEmail: order.customerEmail,
          type: "pdf" as const,
          source: order.source,
          statusLabel: status.label,
          statusTone: status.tone,
          summary: order.productTitle,
          createdAt: order.createdAt,
        };
      });

    return [...workbookRows, ...standalonePdfRows].sort((firstOrder, secondOrder) =>
      secondOrder.createdAt.localeCompare(firstOrder.createdAt),
    );
  }, [pdfOrders, workbookInquiries]);

  const filteredOrders = useMemo(() => {
    if (activeFilter === "all") {
      return unifiedOrders;
    }

    return unifiedOrders.filter((row) => row.type === activeFilter);
  }, [activeFilter, unifiedOrders]);

  const totalPages = Math.max(1, Math.ceil(filteredOrders.length / PAGE_SIZE));

  useEffect(() => {
    setPage(1);
  }, [activeFilter]);

  useEffect(() => {
    if (page > totalPages) {
      setPage(totalPages);
    }
  }, [page, totalPages]);

  const paginatedOrders = filteredOrders.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  const todayKey = formatDateKey(new Date());
  const visitsToday = sumVisitCounts(visitCounts, todayKey, todayKey);
  const visitsThisWeek = sumVisitCounts(visitCounts, getStartOfWeekKey(), todayKey);
  const visitsSelectedPeriod =
    rangeFrom && rangeTo && rangeFrom <= rangeTo
      ? sumVisitCounts(visitCounts, rangeFrom, rangeTo)
      : 0;

  const selectedWorkbookLabels = workbookProducts
    .filter((product) => selectedWorkbookIds.includes(product.id))
    .map((product) => product.shortTitle);
  const selectedPdfLabels = pdfProducts
    .filter((product) => selectedPdfIds.includes(product.id))
    .map((product) => product.title);

  function toggleSelection(
    currentIds: string[],
    nextId: string,
    setter: React.Dispatch<React.SetStateAction<string[]>>,
  ) {
    setter(
      currentIds.includes(nextId)
        ? currentIds.filter((id) => id !== nextId)
        : [...currentIds, nextId],
    );
  }

  async function handleLogout() {
    await fetch("/api/admin/logout", { method: "POST" });
    router.push("/admin-olovkomisrcem/login");
    router.refresh();
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true);
    setMessage("");

    try {
      const response = await fetch("/api/admin/manual-order", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          key: adminKey,
          customerName,
          customerEmail,
          customerPhone,
          customerAddress,
          workbookIds: selectedWorkbookIds,
          pdfIds: selectedPdfIds,
        }),
      });

      const payload = (await response.json()) as {
        ok: boolean;
        message?: string;
        orderId?: string;
        orderIds?: string[];
        mode?: "workbooks" | "pdf" | "combined";
        workbookCount?: number;
        pdfCount?: number;
        status?: string;
      };

      if (!response.ok || !payload.ok) {
        throw new Error(payload.message || "Slanje nije uspelo.");
      }

      const workbookCount = payload.workbookCount ?? 0;
      const pdfCount = payload.pdfCount ?? 0;

      setMessageTone("success");
      setMessage(
        payload.mode === "pdf"
          ? `Kupcu su poslati mailovi sa instrukcijama za uplatu za ${pdfCount} PDF materijala. Kreirane porudžbine: ${(payload.orderIds || []).join(", ")}.`
          : payload.mode === "combined"
            ? `Kombinovana porudžbina ${payload.orderId} je kreirana. Kupcu je poslat mail sa instrukcijama za uplatu, a potvrda ide nakon evidentirane uplate.`
            : `Porudžbina ${payload.orderId} je kreirana. Kupcu je poslat prvi mail sa instrukcijama za uplatu za ${workbookCount} sveske.`,
      );

      setCustomerName("");
      setCustomerEmail("");
      setCustomerPhone("");
      setCustomerAddress("");
      setSelectedWorkbookIds([]);
      setSelectedPdfIds([]);
    } catch (error) {
      setMessageTone("error");
      setMessage(error instanceof Error ? error.message : "Slanje nije uspelo.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="space-y-8">
      <div className="flex justify-end">
        <button
          type="button"
          onClick={handleLogout}
          className="rounded-full border border-[rgba(187,202,226,0.42)] bg-white px-4 py-2 text-sm font-medium text-[#5f7694] transition hover:border-[rgba(223,126,159,0.28)] hover:text-[#c05a84]"
        >
          Odjavi se
        </button>
      </div>

      <section className="rounded-[28px] border border-[rgba(187,202,226,0.32)] bg-white/90 p-6 shadow-[0_24px_48px_-36px_rgba(32,50,79,0.22)]">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#8ea3be]">
              Posete
            </p>
            <h2 className="mt-2 text-[1.65rem] font-semibold tracking-[-0.05em] text-[#233750]">
              Brzi pregled posećenosti
            </h2>
            <p className="mt-2 max-w-[42rem] text-sm leading-7 text-[#6b7f9d]">
              Broje se posete javnom delu sajta i ovde ih admin može pratiti po danu, nedelji i
              izabranom periodu.
            </p>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <label className="space-y-2">
              <span className="text-xs font-semibold uppercase tracking-[0.14em] text-[#8ea3be]">
                Od
              </span>
              <input
                type="date"
                value={rangeFrom}
                onChange={(event) => setRangeFrom(event.target.value)}
                className="min-h-11 rounded-[16px] border border-[rgba(187,202,226,0.42)] bg-white px-4 text-sm text-[#233750] outline-none transition focus:border-[#df7e9f]"
              />
            </label>
            <label className="space-y-2">
              <span className="text-xs font-semibold uppercase tracking-[0.14em] text-[#8ea3be]">
                Do
              </span>
              <input
                type="date"
                value={rangeTo}
                onChange={(event) => setRangeTo(event.target.value)}
                className="min-h-11 rounded-[16px] border border-[rgba(187,202,226,0.42)] bg-white px-4 text-sm text-[#233750] outline-none transition focus:border-[#df7e9f]"
              />
            </label>
          </div>
        </div>

        <div className="mt-6 grid gap-4 md:grid-cols-3">
          {[
            { label: "Danas", value: visitsToday },
            { label: "Ove nedelje", value: visitsThisWeek },
            { label: "Izabrani period", value: visitsSelectedPeriod },
          ].map((card) => (
            <article
              key={card.label}
              className="rounded-[22px] border border-[rgba(187,202,226,0.32)] bg-[linear-gradient(180deg,rgba(255,255,255,0.95),rgba(248,251,255,0.92))] px-5 py-5"
            >
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#8ea3be]">
                {card.label}
              </p>
              <p className="mt-3 text-[2rem] font-semibold tracking-[-0.05em] text-[#233750]">
                {card.value}
              </p>
              <p className="mt-2 text-sm text-[#6b7f9d]">Ukupan broj zabeleženih poseta</p>
            </article>
          ))}
        </div>
      </section>

      <section className="rounded-[28px] border border-[rgba(187,202,226,0.32)] bg-white/90 p-6 shadow-[0_24px_48px_-36px_rgba(32,50,79,0.22)]">
        <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#8ea3be]">
          Ručna porudžbina
        </p>
        <h2 className="mt-2 text-[1.65rem] font-semibold tracking-[-0.05em] text-[#233750]">
          Dodaj DM porudžbinu i pošalji kupcu isti email tok
        </h2>
        <p className="mt-2 max-w-[46rem] text-sm leading-7 text-[#6b7f9d]">
          Ovde možeš da uneseš porudžbinu sa Instagrama, Vibera ili telefona. Podržani su samo
          PDF materijali, samo sveske ili kombinovano, a kupcu stiže isti email kao i kod porudžbine
          sa sajta.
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

          <label className="space-y-2">
            <span className="text-sm font-medium text-[#233750]">Telefon</span>
            <input
              value={customerPhone}
              onChange={(event) => setCustomerPhone(event.target.value)}
              className="min-h-12 w-full rounded-[18px] border border-[rgba(187,202,226,0.5)] bg-white px-4 text-sm text-[#233750] outline-none transition focus:border-[#df7e9f]"
              placeholder="Opcionalno za PDF, obavezno za sveske"
            />
          </label>

          <label className="space-y-2">
            <span className="text-sm font-medium text-[#233750]">Adresa</span>
            <input
              value={customerAddress}
              onChange={(event) => setCustomerAddress(event.target.value)}
              className="min-h-12 w-full rounded-[18px] border border-[rgba(187,202,226,0.5)] bg-white px-4 text-sm text-[#233750] outline-none transition focus:border-[#df7e9f]"
              placeholder="Opcionalno za PDF, obavezno za sveske"
            />
          </label>

          <div className="space-y-2 md:col-span-2">
            <span className="text-sm font-medium text-[#233750]">Sveske</span>
            <details className="rounded-[18px] border border-[rgba(187,202,226,0.5)] bg-white">
              <summary className="cursor-pointer list-none px-4 py-3 text-sm text-[#233750]">
                {joinSelectedLabels(selectedWorkbookLabels)}
              </summary>
              <div className="grid gap-3 border-t border-[rgba(187,202,226,0.25)] px-4 py-4 md:grid-cols-2">
                {workbookProducts.map((product) => (
                  <label
                    key={product.id}
                    className="flex items-start gap-3 rounded-[16px] border border-[rgba(187,202,226,0.32)] bg-[rgba(248,251,255,0.86)] px-3 py-3"
                  >
                    <input
                      type="checkbox"
                      checked={selectedWorkbookIds.includes(product.id)}
                      onChange={() =>
                        toggleSelection(
                          selectedWorkbookIds,
                          product.id,
                          setSelectedWorkbookIds,
                        )
                      }
                      className="mt-1 h-4 w-4 rounded border-[rgba(187,202,226,0.7)] text-[#df7e9f] focus:ring-[#df7e9f]"
                    />
                    <span className="space-y-1">
                      <span className="block text-sm font-medium text-[#233750]">
                        {product.shortTitle}
                      </span>
                      <span className="block text-xs text-[#7b8ea8]">{product.priceLabel}</span>
                    </span>
                  </label>
                ))}
              </div>
            </details>
          </div>

          <div className="space-y-2 md:col-span-2">
            <span className="text-sm font-medium text-[#233750]">PDF materijali</span>
            <details className="rounded-[18px] border border-[rgba(187,202,226,0.5)] bg-white">
              <summary className="cursor-pointer list-none px-4 py-3 text-sm text-[#233750]">
                {joinSelectedLabels(selectedPdfLabels)}
              </summary>
              <div className="grid gap-3 border-t border-[rgba(187,202,226,0.25)] px-4 py-4 md:grid-cols-2">
                {pdfProducts.map((product) => (
                  <label
                    key={product.id}
                    className="flex items-start gap-3 rounded-[16px] border border-[rgba(187,202,226,0.32)] bg-[rgba(248,251,255,0.86)] px-3 py-3"
                  >
                    <input
                      type="checkbox"
                      checked={selectedPdfIds.includes(product.id)}
                      onChange={() =>
                        toggleSelection(selectedPdfIds, product.id, setSelectedPdfIds)
                      }
                      className="mt-1 h-4 w-4 rounded border-[rgba(187,202,226,0.7)] text-[#df7e9f] focus:ring-[#df7e9f]"
                    />
                    <span className="space-y-1">
                      <span className="block text-sm font-medium text-[#233750]">
                        {product.title}
                      </span>
                      <span className="block text-xs text-[#7b8ea8]">
                        {product.category === "srpski" ? "Srpski jezik" : "Matematika"}
                        {product.curriculumArea ? ` · ${product.curriculumArea}` : ""}
                        {` · ${product.priceLabel}`}
                      </span>
                    </span>
                  </label>
                ))}
              </div>
            </details>
          </div>

          <div className="md:col-span-2">
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex min-h-12 items-center justify-center rounded-full bg-[linear-gradient(135deg,#e88db1,#df7e9f)] px-6 text-sm font-semibold text-white shadow-[0_22px_38px_-24px_rgba(223,126,159,0.54)] disabled:cursor-not-allowed disabled:opacity-70"
            >
              {submitting ? "Šaljem porudžbinu..." : "Pošalji ručnu porudžbinu"}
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

      <section className="rounded-[28px] border border-[rgba(187,202,226,0.32)] bg-white/90 p-6 shadow-[0_24px_48px_-36px_rgba(32,50,79,0.22)]">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#8ea3be]">
              Porudžbine
            </p>
            <h2 className="mt-2 text-[1.65rem] font-semibold tracking-[-0.05em] text-[#233750]">
              Sve porudžbine na jednom mestu
            </h2>
            <p className="mt-2 max-w-[44rem] text-sm leading-7 text-[#6b7f9d]">
              Tabela prikazuje do pet redova po strani, sa tipom porudžbine i statusom koji kasnije
              može lako da se filtrira.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            {[
              { id: "all", label: "Sve" },
              { id: "workbooks", label: "Sveske" },
              { id: "pdf", label: "PDF" },
              { id: "combined", label: "Kombinovano" },
            ].map((filter) => {
              const isActive = activeFilter === filter.id;
              const count = getFilterCount(unifiedOrders, filter.id as OrderFilter);

              return (
                <button
                  key={filter.id}
                  type="button"
                  onClick={() => setActiveFilter(filter.id as OrderFilter)}
                  className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-medium transition ${
                    isActive
                      ? "border-[rgba(223,126,159,0.28)] bg-[rgba(255,242,247,0.98)] text-[#c05a84]"
                      : "border-[rgba(187,202,226,0.42)] bg-white text-[#6b7f9d]"
                  }`}
                >
                  <span>{filter.label}</span>
                  <span className="rounded-full bg-white/80 px-2 py-0.5 text-[11px] font-semibold">
                    {count}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-6 overflow-x-auto rounded-[22px] border border-[rgba(187,202,226,0.32)]">
          <table className="min-w-full border-collapse">
            <thead className="bg-[rgba(248,251,255,0.92)]">
              <tr className="text-left text-[11px] uppercase tracking-[0.16em] text-[#8ea3be]">
                <th className="px-4 py-4 font-semibold">Porudžbina</th>
                <th className="px-4 py-4 font-semibold">Kupac</th>
                <th className="px-4 py-4 font-semibold">Tip</th>
                <th className="px-4 py-4 font-semibold">Kanal</th>
                <th className="px-4 py-4 font-semibold">Status</th>
                <th className="px-4 py-4 font-semibold">Detalji</th>
                <th className="px-4 py-4 font-semibold">Datum</th>
              </tr>
            </thead>
            <tbody>
              {paginatedOrders.length ? (
                paginatedOrders.map((order) => (
                  <tr
                    key={order.id}
                    className="border-t border-[rgba(187,202,226,0.22)] align-top text-sm text-[#4e6482]"
                  >
                    <td className="px-4 py-4 font-semibold text-[#233750]">#{order.orderId}</td>
                    <td className="px-4 py-4">
                      <p className="font-semibold text-[#233750]">{order.customerName}</p>
                      <p className="mt-1 text-xs text-[#7b8ea8]">{order.customerEmail}</p>
                    </td>
                    <td className="px-4 py-4">
                      <span className="rounded-full border border-[rgba(187,202,226,0.35)] bg-[rgba(248,251,255,0.95)] px-3 py-1 text-xs font-semibold text-[#5f7694]">
                        {getTypeLabel(order.type)}
                      </span>
                    </td>
                    <td className="px-4 py-4 text-sm text-[#5f7694]">{getSourceLabel(order.source)}</td>
                    <td className="px-4 py-4">
                      <span
                        className={`inline-flex rounded-full border px-3 py-1 text-xs font-semibold ${getStatusPillClass(order.statusTone)}`}
                      >
                        {order.statusLabel}
                      </span>
                    </td>
                    <td className="px-4 py-4 text-sm leading-6 text-[#4e6482]">{order.summary}</td>
                    <td className="px-4 py-4 whitespace-nowrap text-sm text-[#6b7f9d]">
                      {new Date(order.createdAt).toLocaleString("sr-RS")}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td
                    colSpan={7}
                    className="px-4 py-8 text-center text-sm text-[#7b8ea8]"
                  >
                    Nema porudžbina za izabrani filter.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-[#7b8ea8]">
            Strana {page} od {totalPages}
          </p>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setPage((currentPage) => Math.max(1, currentPage - 1))}
              disabled={page === 1}
              className="rounded-full border border-[rgba(187,202,226,0.42)] bg-white px-4 py-2 text-sm font-medium text-[#5f7694] transition disabled:cursor-not-allowed disabled:opacity-50"
            >
              Prethodna
            </button>
            <button
              type="button"
              onClick={() => setPage((currentPage) => Math.min(totalPages, currentPage + 1))}
              disabled={page === totalPages}
              className="rounded-full border border-[rgba(187,202,226,0.42)] bg-white px-4 py-2 text-sm font-medium text-[#5f7694] transition disabled:cursor-not-allowed disabled:opacity-50"
            >
              Sledeća
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
