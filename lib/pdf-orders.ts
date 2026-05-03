import { randomBytes, randomUUID } from "node:crypto";

import { ensurePostgresSchema, hasPostgresStorage } from "@/lib/storage/db";
import { withDatabase } from "@/lib/storage/store";
import type { PdfOrderRecord, PdfOrderStatus } from "@/lib/storage/types";

type PdfOrderInput = {
  brandSlug: string;
  source?: "website" | "manual";
  linkedWorkbookInquiryId?: string | null;
  customerName: string;
  customerEmail: string;
  productId: string;
  productTitle: string;
  productPrice: number;
  productFilePath: string;
  status?: PdfOrderStatus;
};

function getNextPdfOrderId(orders: PdfOrderRecord[]) {
  const maxValue = orders.reduce((highest, order) => {
    const numeric = Number.parseInt(order.orderId, 10);
    return Number.isFinite(numeric) ? Math.max(highest, numeric) : highest;
  }, 50000);

  return String(maxValue + 1);
}

export async function createPdfOrder(input: PdfOrderInput) {
  if (hasPostgresStorage()) {
    const database = await ensurePostgresSchema();

    if (database) {
      const now = new Date().toISOString();
      const rows = await database.sql`
        INSERT INTO pdf_orders (
          id,
          order_code,
          brand_slug,
          source,
          linked_workbook_inquiry_id,
          customer_name,
          customer_email,
          product_id,
          product_title,
          product_price,
          product_file_path,
          status,
          approval_token,
          delivery_token,
          delivery_expires_at,
          paid_at,
          sent_at,
          created_at,
          updated_at
        ) VALUES (
          ${randomUUID()},
          nextval('pdf_order_code_seq'),
          ${input.brandSlug},
          ${input.source || "website"},
          ${input.linkedWorkbookInquiryId || null},
          ${input.customerName.trim()},
          ${input.customerEmail.trim()},
          ${input.productId},
          ${input.productTitle},
          ${input.productPrice},
          ${input.productFilePath},
          ${input.status || "pending_payment"},
          ${randomBytes(18).toString("hex")},
          ${randomBytes(24).toString("hex")},
          ${null},
          ${null},
          ${null},
          ${now},
          ${now}
        )
        RETURNING *
      `;

      return database.mapPdfOrderRow(rows[0]);
    }
  }

  return withDatabase((database) => {
    const now = new Date().toISOString();
    const nextRecord: PdfOrderRecord = {
      id: randomUUID(),
      orderId: getNextPdfOrderId(database.pdfOrders),
      brandSlug: input.brandSlug,
      source: input.source || "website",
      linkedWorkbookInquiryId: input.linkedWorkbookInquiryId || null,
      customerName: input.customerName.trim(),
      customerEmail: input.customerEmail.trim(),
      productId: input.productId,
      productTitle: input.productTitle,
      productPrice: input.productPrice,
      productFilePath: input.productFilePath,
      status: input.status || "pending_payment",
      approvalToken: randomBytes(18).toString("hex"),
      deliveryToken: randomBytes(24).toString("hex"),
      deliveryExpiresAt: null,
      createdAt: now,
      updatedAt: now,
      paidAt: null,
      sentAt: null,
    };

    database.pdfOrders.push(nextRecord);
    return nextRecord;
  });
}

export async function getPdfOrdersByLinkedWorkbookInquiryId(workbookInquiryId: string) {
  if (hasPostgresStorage()) {
    const database = await ensurePostgresSchema();

    if (database) {
      const rows = await database.sql`
        SELECT *
        FROM pdf_orders
        WHERE linked_workbook_inquiry_id = ${workbookInquiryId}
        ORDER BY created_at ASC
      `;

      return rows.map((row) => database.mapPdfOrderRow(row));
    }
  }

  return withDatabase((database) =>
    database.pdfOrders
      .filter((order) => order.linkedWorkbookInquiryId === workbookInquiryId)
      .sort((firstOrder, secondOrder) => firstOrder.createdAt.localeCompare(secondOrder.createdAt)),
  );
}

export async function listPdfOrders() {
  if (hasPostgresStorage()) {
    const database = await ensurePostgresSchema();

    if (database) {
      const rows = await database.sql`
        SELECT *
        FROM pdf_orders
        ORDER BY created_at DESC
      `;

      return rows.map((row) => database.mapPdfOrderRow(row));
    }
  }

  return withDatabase((database) =>
    database.pdfOrders
      .slice()
      .sort((firstOrder, secondOrder) => secondOrder.createdAt.localeCompare(firstOrder.createdAt)),
  );
}

export async function getPdfOrderByApprovalToken(token: string) {
  if (hasPostgresStorage()) {
    const database = await ensurePostgresSchema();

    if (database) {
      const rows = await database.sql`
        SELECT *
        FROM pdf_orders
        WHERE approval_token = ${token}
        LIMIT 1
      `;

      return rows[0] ? database.mapPdfOrderRow(rows[0]) : null;
    }
  }

  return withDatabase((database) =>
    database.pdfOrders.find((order) => order.approvalToken === token) ?? null,
  );
}

export async function getPdfOrderByDeliveryToken(token: string) {
  if (hasPostgresStorage()) {
    const database = await ensurePostgresSchema();

    if (database) {
      const rows = await database.sql`
        SELECT *
        FROM pdf_orders
        WHERE delivery_token = ${token}
        LIMIT 1
      `;

      return rows[0] ? database.mapPdfOrderRow(rows[0]) : null;
    }
  }

  return withDatabase((database) =>
    database.pdfOrders.find((order) => order.deliveryToken === token) ?? null,
  );
}

export async function updatePdfOrderStatus(orderId: string, status: PdfOrderStatus) {
  const paidAt = status === "paid" || status === "sent" ? new Date().toISOString() : null;

  if (hasPostgresStorage()) {
    const database = await ensurePostgresSchema();

    if (database) {
      const rows = await database.sql`
        UPDATE pdf_orders
        SET
          status = ${status},
          paid_at = CASE
            WHEN ${paidAt}::timestamptz IS NOT NULL AND paid_at IS NULL THEN ${paidAt}
            ELSE paid_at
          END,
          updated_at = ${new Date().toISOString()}
        WHERE id = ${orderId}
        RETURNING *
      `;

      return rows[0] ? database.mapPdfOrderRow(rows[0]) : null;
    }
  }

  return withDatabase((database) => {
    const order = database.pdfOrders.find((item) => item.id === orderId);

    if (!order) {
      return null;
    }

    order.status = status;
    if (!order.paidAt && (status === "paid" || status === "sent")) {
      order.paidAt = new Date().toISOString();
    }
    order.updatedAt = new Date().toISOString();
    return order;
  });
}

export async function markPdfOrderAsSent(orderId: string) {
  const sentAt = new Date().toISOString();

  if (hasPostgresStorage()) {
    const database = await ensurePostgresSchema();

    if (database) {
      const rows = await database.sql`
        UPDATE pdf_orders
        SET
          status = 'sent',
          paid_at = COALESCE(paid_at, ${sentAt}),
          sent_at = ${sentAt},
          updated_at = ${sentAt}
        WHERE id = ${orderId}
        RETURNING *
      `;

      return rows[0] ? database.mapPdfOrderRow(rows[0]) : null;
    }
  }

  return withDatabase((database) => {
    const order = database.pdfOrders.find((item) => item.id === orderId);

    if (!order) {
      return null;
    }

    order.status = "sent";
    order.paidAt = order.paidAt || sentAt;
    order.sentAt = sentAt;
    order.updatedAt = sentAt;
    return order;
  });
}

export async function activatePdfDeliveryAccess(orderId: string, daysValid = 7) {
  const expiresAt = new Date(Date.now() + daysValid * 24 * 60 * 60 * 1000).toISOString();
  const updatedAt = new Date().toISOString();

  if (hasPostgresStorage()) {
    const database = await ensurePostgresSchema();

    if (database) {
      const rows = await database.sql`
        UPDATE pdf_orders
        SET
          delivery_expires_at = ${expiresAt},
          updated_at = ${updatedAt}
        WHERE id = ${orderId}
        RETURNING *
      `;

      return rows[0] ? database.mapPdfOrderRow(rows[0]) : null;
    }
  }

  return withDatabase((database) => {
    const order = database.pdfOrders.find((item) => item.id === orderId);

    if (!order) {
      return null;
    }

    order.deliveryExpiresAt = expiresAt;
    order.updatedAt = updatedAt;
    return order;
  });
}
