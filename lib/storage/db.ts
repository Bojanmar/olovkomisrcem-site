import postgres, { type Sql } from "postgres";

import type {
  PdfOrderRecord,
  SiteVisitDailyRecord,
  WorkbookInquiryRecord,
} from "@/lib/storage/types";

declare global {
  var __olovkomSql__: Sql | undefined;
  var __olovkomSchemaReady__: Promise<void> | undefined;
}

function getConnectionString() {
  return process.env.POSTGRES_URL || process.env.POSTGRES_URL_NON_POOLING || "";
}

export function hasPostgresStorage() {
  return Boolean(getConnectionString());
}

function getSql() {
  const connectionString = getConnectionString();

  if (!connectionString) {
    return null;
  }

  if (!global.__olovkomSql__) {
    global.__olovkomSql__ = postgres(connectionString, {
      prepare: false,
    });
  }

  return global.__olovkomSql__;
}

function mapPdfOrderRow(row: Record<string, unknown>): PdfOrderRecord {
  return {
    id: String(row.id),
    orderId: String(row.order_code || ""),
    brandSlug: String(row.brand_slug),
    source:
      String(row.source || "website") === "manual" ? "manual" : "website",
    linkedWorkbookInquiryId: row.linked_workbook_inquiry_id
      ? String(row.linked_workbook_inquiry_id)
      : null,
    customerName: String(row.customer_name || ""),
    customerEmail: String(row.customer_email),
    productId: String(row.product_id),
    productTitle: String(row.product_title),
    productPrice: Number(row.product_price),
    productFilePath: String(row.product_file_path),
    status: String(row.status) as PdfOrderRecord["status"],
    approvalToken: String(row.approval_token || ""),
    deliveryToken: String(row.delivery_token || ""),
    deliveryExpiresAt: row.delivery_expires_at
      ? new Date(String(row.delivery_expires_at)).toISOString()
      : null,
    createdAt: new Date(String(row.created_at)).toISOString(),
    updatedAt: new Date(String(row.updated_at)).toISOString(),
    paidAt: row.paid_at ? new Date(String(row.paid_at)).toISOString() : null,
    sentAt: row.sent_at ? new Date(String(row.sent_at)).toISOString() : null,
  };
}

function mapWorkbookInquiryRow(
  row: Record<string, unknown>,
): WorkbookInquiryRecord {
  return {
    id: String(row.id),
    brandSlug: String(row.brand_slug),
    brandName: String(row.brand_name),
    source:
      String(row.source || "website") === "manual" ? "manual" : "website",
    parentName: String(row.parent_name),
    address: String(row.address),
    phone: String(row.phone),
    email: String(row.email),
    selectedPackage: String(row.selected_package),
    priceRsd: Number(row.price_rsd || 0),
    orderId: String(row.order_code || ""),
    status: String(row.status || "pending_payment") as WorkbookInquiryRecord["status"],
    approvalToken: String(row.approval_token || ""),
    message: row.message ? String(row.message) : null,
    createdAt: new Date(String(row.created_at)).toISOString(),
    updatedAt: new Date(String(row.updated_at || row.created_at)).toISOString(),
    paidAt: row.paid_at ? new Date(String(row.paid_at)).toISOString() : null,
    confirmedAt: row.confirmed_at
      ? new Date(String(row.confirmed_at)).toISOString()
      : null,
  };
}

function mapSiteVisitDailyRow(row: Record<string, unknown>): SiteVisitDailyRecord {
  return {
    id: String(row.id || row.date),
    date: String(row.date),
    count: Number(row.count || 0),
    updatedAt: new Date(String(row.updated_at)).toISOString(),
  };
}

export async function ensurePostgresSchema() {
  const sql = getSql();

  if (!sql) {
    return null;
  }

  if (!global.__olovkomSchemaReady__) {
    global.__olovkomSchemaReady__ = (async () => {
      await sql`CREATE SEQUENCE IF NOT EXISTS pdf_order_code_seq START 50001`;
      await sql`
        CREATE TABLE IF NOT EXISTS pdf_orders (
          id TEXT PRIMARY KEY,
          order_code BIGINT UNIQUE,
          brand_slug TEXT NOT NULL,
          source TEXT NOT NULL DEFAULT 'website',
          linked_workbook_inquiry_id TEXT NULL,
          customer_name TEXT NOT NULL DEFAULT '',
          customer_email TEXT NOT NULL,
          product_id TEXT NOT NULL,
          product_title TEXT NOT NULL,
          product_price INTEGER NOT NULL,
          product_file_path TEXT NOT NULL,
          status TEXT NOT NULL,
          approval_token TEXT NOT NULL,
          delivery_token TEXT NOT NULL DEFAULT '',
          delivery_expires_at TIMESTAMPTZ NULL,
          paid_at TIMESTAMPTZ NULL,
          sent_at TIMESTAMPTZ NULL,
          created_at TIMESTAMPTZ NOT NULL,
          updated_at TIMESTAMPTZ NOT NULL
        )
      `;
      await sql`
        ALTER TABLE pdf_orders
        ADD COLUMN IF NOT EXISTS source TEXT NOT NULL DEFAULT 'website'
      `;
      await sql`
        ALTER TABLE pdf_orders
        ADD COLUMN IF NOT EXISTS linked_workbook_inquiry_id TEXT NULL
      `;
      await sql`
        ALTER TABLE pdf_orders
        ADD COLUMN IF NOT EXISTS customer_name TEXT NOT NULL DEFAULT ''
      `;
      await sql`
        ALTER TABLE pdf_orders
        ADD COLUMN IF NOT EXISTS order_code BIGINT
      `;
      await sql`
        ALTER TABLE pdf_orders
        ADD COLUMN IF NOT EXISTS delivery_token TEXT NOT NULL DEFAULT ''
      `;
      await sql`
        ALTER TABLE pdf_orders
        ADD COLUMN IF NOT EXISTS delivery_expires_at TIMESTAMPTZ NULL
      `;
      await sql`
        ALTER TABLE pdf_orders
        ADD COLUMN IF NOT EXISTS approval_token TEXT NOT NULL DEFAULT ''
      `;
      await sql`
        ALTER TABLE pdf_orders
        ADD COLUMN IF NOT EXISTS paid_at TIMESTAMPTZ NULL
      `;
      await sql`
        ALTER TABLE pdf_orders
        ADD COLUMN IF NOT EXISTS sent_at TIMESTAMPTZ NULL
      `;
      await sql`
        CREATE INDEX IF NOT EXISTS idx_pdf_orders_order_code ON pdf_orders(order_code)
      `;
      await sql`
        CREATE INDEX IF NOT EXISTS idx_pdf_orders_status_created
        ON pdf_orders(status, created_at DESC)
      `;
      await sql`
        CREATE INDEX IF NOT EXISTS idx_pdf_orders_linked_workbook
        ON pdf_orders(linked_workbook_inquiry_id)
      `;

      await sql`CREATE SEQUENCE IF NOT EXISTS workbook_order_code_seq START 70001`;
      await sql`
        CREATE TABLE IF NOT EXISTS workbook_inquiries (
          id TEXT PRIMARY KEY,
          order_code BIGINT UNIQUE,
          brand_slug TEXT NOT NULL,
          brand_name TEXT NOT NULL,
          source TEXT NOT NULL DEFAULT 'website',
          parent_name TEXT NOT NULL,
          address TEXT NOT NULL,
          phone TEXT NOT NULL,
          email TEXT NOT NULL,
          selected_package TEXT NOT NULL,
          price_rsd INTEGER NOT NULL DEFAULT 0,
          status TEXT NOT NULL DEFAULT 'pending_payment',
          approval_token TEXT NOT NULL,
          paid_at TIMESTAMPTZ NULL,
          confirmed_at TIMESTAMPTZ NULL,
          message TEXT NULL,
          created_at TIMESTAMPTZ NOT NULL,
          updated_at TIMESTAMPTZ NOT NULL
        )
      `;
      await sql`
        ALTER TABLE workbook_inquiries
        ADD COLUMN IF NOT EXISTS source TEXT NOT NULL DEFAULT 'website'
      `;
      await sql`
        ALTER TABLE workbook_inquiries
        ADD COLUMN IF NOT EXISTS order_code BIGINT
      `;
      await sql`
        ALTER TABLE workbook_inquiries
        ADD COLUMN IF NOT EXISTS price_rsd INTEGER NOT NULL DEFAULT 0
      `;
      await sql`
        ALTER TABLE workbook_inquiries
        ADD COLUMN IF NOT EXISTS status TEXT NOT NULL DEFAULT 'pending_payment'
      `;
      await sql`
        ALTER TABLE workbook_inquiries
        ADD COLUMN IF NOT EXISTS approval_token TEXT NOT NULL DEFAULT ''
      `;
      await sql`
        ALTER TABLE workbook_inquiries
        ADD COLUMN IF NOT EXISTS paid_at TIMESTAMPTZ NULL
      `;
      await sql`
        ALTER TABLE workbook_inquiries
        ADD COLUMN IF NOT EXISTS confirmed_at TIMESTAMPTZ NULL
      `;
      await sql`
        ALTER TABLE workbook_inquiries
        ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      `;
      await sql`
        CREATE INDEX IF NOT EXISTS idx_workbook_inquiries_created
        ON workbook_inquiries(created_at DESC)
      `;
      await sql`
        CREATE INDEX IF NOT EXISTS idx_workbook_inquiries_order_code
        ON workbook_inquiries(order_code)
      `;
      await sql`
        CREATE INDEX IF NOT EXISTS idx_workbook_inquiries_status_created
        ON workbook_inquiries(status, created_at DESC)
      `;
      await sql`
        CREATE TABLE IF NOT EXISTS site_visit_counts (
          id TEXT PRIMARY KEY,
          date TEXT NOT NULL UNIQUE,
          count INTEGER NOT NULL DEFAULT 0,
          updated_at TIMESTAMPTZ NOT NULL
        )
      `;
      await sql`
        CREATE INDEX IF NOT EXISTS idx_site_visit_counts_date
        ON site_visit_counts(date DESC)
      `;
    })();
  }

  await global.__olovkomSchemaReady__;

  return {
    sql,
    mapPdfOrderRow,
    mapSiteVisitDailyRow,
    mapWorkbookInquiryRow,
  };
}
