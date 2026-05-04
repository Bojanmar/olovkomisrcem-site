import fs from "node:fs/promises";
import path from "node:path";
import { randomBytes } from "node:crypto";

import type {
  PdfOrderRecord,
  SiteVisitDailyRecord,
  WorkbookInquiryRecord,
} from "@/lib/storage/types";

type DatabaseShape = {
  pdfOrders: PdfOrderRecord[];
  workbookInquiries: WorkbookInquiryRecord[];
  visitCounts: SiteVisitDailyRecord[];
};

const runtimeDirectory = path.join(process.cwd(), "data", "runtime");
const databasePath = path.join(runtimeDirectory, "olovkomisrcem-db.json");

function createFallbackDatabase(): DatabaseShape {
  return {
    pdfOrders: [],
    workbookInquiries: [],
    visitCounts: [],
  };
}

export async function readDatabase(): Promise<DatabaseShape> {
  try {
    const raw = await fs.readFile(databasePath, "utf8");
    const parsed = JSON.parse(raw) as Partial<DatabaseShape>;

    return {
      pdfOrders: Array.isArray(parsed.pdfOrders)
        ? parsed.pdfOrders.map((order, index) => ({
            ...(order as PdfOrderRecord),
            source:
              (order as PdfOrderRecord).source === "manual" ? "manual" : "website",
            linkedWorkbookInquiryId:
              (order as PdfOrderRecord).linkedWorkbookInquiryId || null,
            customerName: (order as PdfOrderRecord).customerName || "",
            approvalToken:
              (order as PdfOrderRecord).approvalToken || randomBytes(18).toString("hex"),
            deliveryToken:
              (order as PdfOrderRecord).deliveryToken || randomBytes(24).toString("hex"),
            orderId: (order as PdfOrderRecord).orderId || String(50001 + index),
            deliveryExpiresAt: (order as PdfOrderRecord).deliveryExpiresAt || null,
            paidAt: (order as PdfOrderRecord).paidAt || null,
            sentAt: (order as PdfOrderRecord).sentAt || null,
          }))
        : [],
      workbookInquiries: Array.isArray(parsed.workbookInquiries)
        ? parsed.workbookInquiries.map((inquiry, index) => ({
            ...(inquiry as WorkbookInquiryRecord),
            source:
              (inquiry as WorkbookInquiryRecord).source === "manual" ? "manual" : "website",
            orderId:
              (inquiry as WorkbookInquiryRecord).orderId || String(70001 + index),
            priceRsd: (inquiry as WorkbookInquiryRecord).priceRsd || 0,
            status:
              (inquiry as WorkbookInquiryRecord).status || "pending_payment",
            approvalToken:
              (inquiry as WorkbookInquiryRecord).approvalToken ||
              randomBytes(18).toString("hex"),
            message: (inquiry as WorkbookInquiryRecord).message || null,
            updatedAt:
              (inquiry as WorkbookInquiryRecord).updatedAt ||
              (inquiry as WorkbookInquiryRecord).createdAt,
            paidAt: (inquiry as WorkbookInquiryRecord).paidAt || null,
            confirmedAt: (inquiry as WorkbookInquiryRecord).confirmedAt || null,
          }))
        : [],
      visitCounts: Array.isArray(parsed.visitCounts)
        ? parsed.visitCounts.map((visit, index) => ({
            id:
              (visit as SiteVisitDailyRecord).id ||
              `${(visit as SiteVisitDailyRecord).date || "visit"}-${index}`,
            date: (visit as SiteVisitDailyRecord).date,
            count: Number((visit as SiteVisitDailyRecord).count || 0),
            updatedAt:
              (visit as SiteVisitDailyRecord).updatedAt ||
              new Date().toISOString(),
          }))
        : [],
    };
  } catch {
    return createFallbackDatabase();
  }
}

export async function writeDatabase(nextValue: DatabaseShape) {
  await fs.mkdir(runtimeDirectory, { recursive: true });
  const tempPath = `${databasePath}.tmp`;
  await fs.writeFile(tempPath, JSON.stringify(nextValue, null, 2), "utf8");
  await fs.rename(tempPath, databasePath);
}

export async function withDatabase<T>(
  callback: (database: DatabaseShape) => Promise<T> | T,
) {
  const current = await readDatabase();
  const snapshot = JSON.stringify(current);
  const result = await callback(current);

  if (JSON.stringify(current) !== snapshot) {
    await writeDatabase(current);
  }

  return result;
}
