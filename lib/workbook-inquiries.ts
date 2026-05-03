import { randomBytes, randomUUID } from "node:crypto";

import { ensurePostgresSchema, hasPostgresStorage } from "@/lib/storage/db";
import { withDatabase } from "@/lib/storage/store";
import type {
  WorkbookInquiryRecord,
  WorkbookInquiryStatus,
} from "@/lib/storage/types";

type WorkbookInquiryInput = {
  brandSlug: string;
  brandName: string;
  source?: "website" | "manual";
  parentName: string;
  address: string;
  phone: string;
  email: string;
  selectedPackage: string;
  priceRsd: number;
  message?: string;
};

function getNextWorkbookOrderId(items: WorkbookInquiryRecord[]) {
  const maxValue = items.reduce((highest, item) => {
    const numeric = Number.parseInt(item.orderId, 10);
    return Number.isFinite(numeric) ? Math.max(highest, numeric) : highest;
  }, 70000);

  return String(maxValue + 1);
}

export async function createWorkbookInquiry(input: WorkbookInquiryInput) {
  if (hasPostgresStorage()) {
    const database = await ensurePostgresSchema();

    if (database) {
      const now = new Date().toISOString();
      const rows = await database.sql`
        INSERT INTO workbook_inquiries (
          id,
          order_code,
          brand_slug,
          brand_name,
          source,
          parent_name,
          address,
          phone,
          email,
          selected_package,
          price_rsd,
          status,
          approval_token,
          paid_at,
          confirmed_at,
          message,
          created_at,
          updated_at
        ) VALUES (
          ${randomUUID()},
          nextval('workbook_order_code_seq'),
          ${input.brandSlug},
          ${input.brandName},
          ${input.source || "website"},
          ${input.parentName.trim()},
          ${input.address.trim()},
          ${input.phone.trim()},
          ${input.email.trim()},
          ${input.selectedPackage},
          ${input.priceRsd},
          ${"pending_payment"},
          ${randomBytes(18).toString("hex")},
          ${null},
          ${null},
          ${input.message?.trim() || null},
          ${now},
          ${now}
        )
        RETURNING *
      `;

      return database.mapWorkbookInquiryRow(rows[0]);
    }
  }

  return withDatabase((database) => {
    const now = new Date().toISOString();
    const nextRecord: WorkbookInquiryRecord = {
      id: randomUUID(),
      brandSlug: input.brandSlug,
      brandName: input.brandName,
      source: input.source || "website",
      parentName: input.parentName.trim(),
      address: input.address.trim(),
      phone: input.phone.trim(),
      email: input.email.trim(),
      selectedPackage: input.selectedPackage,
      priceRsd: input.priceRsd,
      orderId: getNextWorkbookOrderId(database.workbookInquiries),
      status: "pending_payment",
      approvalToken: randomBytes(18).toString("hex"),
      message: input.message?.trim() || null,
      createdAt: now,
      updatedAt: now,
      paidAt: null,
      confirmedAt: null,
    };

    database.workbookInquiries.unshift(nextRecord);
    return nextRecord;
  });
}

export async function getWorkbookInquiryByApprovalToken(token: string) {
  if (hasPostgresStorage()) {
    const database = await ensurePostgresSchema();

    if (database) {
      const rows = await database.sql`
        SELECT *
        FROM workbook_inquiries
        WHERE approval_token = ${token}
        LIMIT 1
      `;

      return rows[0] ? database.mapWorkbookInquiryRow(rows[0]) : null;
    }
  }

  return withDatabase((database) =>
    database.workbookInquiries.find((item) => item.approvalToken === token) ?? null,
  );
}

export async function updateWorkbookInquiryStatus(
  inquiryId: string,
  status: WorkbookInquiryStatus,
) {
  const now = new Date().toISOString();
  const paidAt = status === "paid" || status === "confirmed" ? now : null;
  const confirmedAt = status === "confirmed" ? now : null;

  if (hasPostgresStorage()) {
    const database = await ensurePostgresSchema();

    if (database) {
      const rows = await database.sql`
        UPDATE workbook_inquiries
        SET
          status = ${status},
          paid_at = CASE
            WHEN ${paidAt}::timestamptz IS NOT NULL AND paid_at IS NULL THEN ${paidAt}
            ELSE paid_at
          END,
          confirmed_at = CASE
            WHEN ${confirmedAt}::timestamptz IS NOT NULL THEN ${confirmedAt}
            ELSE confirmed_at
          END,
          updated_at = ${now}
        WHERE id = ${inquiryId}
        RETURNING *
      `;

      return rows[0] ? database.mapWorkbookInquiryRow(rows[0]) : null;
    }
  }

  return withDatabase((database) => {
    const inquiry = database.workbookInquiries.find((item) => item.id === inquiryId);

    if (!inquiry) {
      return null;
    }

    inquiry.status = status;
    inquiry.updatedAt = now;

    if (!inquiry.paidAt && (status === "paid" || status === "confirmed")) {
      inquiry.paidAt = now;
    }

    if (status === "confirmed") {
      inquiry.confirmedAt = now;
    }

    return inquiry;
  });
}

export async function listWorkbookInquiries() {
  if (hasPostgresStorage()) {
    const database = await ensurePostgresSchema();

    if (database) {
      const rows = await database.sql`
        SELECT *
        FROM workbook_inquiries
        ORDER BY created_at DESC
      `;

      return rows.map((row) => database.mapWorkbookInquiryRow(row));
    }
  }

  return withDatabase((database) =>
    database.workbookInquiries
      .slice()
      .sort((firstInquiry, secondInquiry) =>
        secondInquiry.createdAt.localeCompare(firstInquiry.createdAt),
      ),
  );
}
