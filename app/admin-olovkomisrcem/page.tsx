import { notFound } from "next/navigation";

import { AdminClient } from "./admin-client";
import { listWorkbookInquiries } from "@/lib/workbook-inquiries";
import { listPdfOrders } from "@/lib/pdf-orders";
import { olovkomPdfProducts } from "@/lib/olovkomisrcem-pdf-products";

export const dynamic = "force-dynamic";

type AdminPageProps = {
  searchParams: Promise<{ key?: string }>;
};

export default async function AdminOlovkomISrcemPage({
  searchParams,
}: AdminPageProps) {
  const { key = "" } = await searchParams;
  const secret = process.env.ADMIN_PANEL_SECRET || "";

  if (!secret || key !== secret) {
    notFound();
  }

  const [workbookInquiries, pdfOrders] = await Promise.all([
    listWorkbookInquiries(),
    listPdfOrders(),
  ]);

  return (
    <main className="min-h-screen bg-[linear-gradient(180deg,#fff8fb_0%,#f5faff_100%)]">
      <div className="container-shell py-6 sm:py-8">
        <section className="mx-auto max-w-[84rem] rounded-[34px] border border-white/80 bg-[linear-gradient(180deg,rgba(255,255,255,0.96),rgba(250,252,255,0.94))] px-4 py-5 shadow-[0_28px_90px_-54px_rgba(32,50,79,0.28)] sm:px-6 sm:py-6 lg:px-8 lg:py-8">
          <div className="mx-auto max-w-[52rem] text-center">
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#8ea3be]">
              Admin
            </p>
            <h1 className="mt-2 text-[2rem] font-semibold tracking-[-0.06em] text-[#233750] sm:text-[2.6rem]">
              Olovkom i srcem porudžbine
            </h1>
            <p className="mx-auto mt-3 max-w-[44rem] text-sm leading-7 text-[#6b7f9d] sm:text-[15px]">
              Pregled svih porudžbina i ručno slanje zaštićenog PDF pristupa za kupce koji su poručili
              preko Instagram DM, Vibera ili telefona.
            </p>
          </div>

          <div className="mt-8">
            <AdminClient
              adminKey={key}
              pdfProducts={olovkomPdfProducts.map((product) => ({
                id: product.id,
                title: product.title,
                category: product.category,
                priceLabel: product.priceLabel,
              }))}
              workbookInquiries={workbookInquiries}
              pdfOrders={pdfOrders}
            />
          </div>
        </section>
      </div>
    </main>
  );
}
