export type PdfOrderStatus = "pending_payment" | "paid" | "sent" | "canceled";

export type WorkbookInquiryStatus =
  | "pending_payment"
  | "paid"
  | "confirmed"
  | "canceled";

export type PdfOrderRecord = {
  id: string;
  orderId: string;
  brandSlug: string;
  source: "website" | "manual";
  linkedWorkbookInquiryId: string | null;
  customerName: string;
  customerEmail: string;
  productId: string;
  productTitle: string;
  productPrice: number;
  productFilePath: string;
  status: PdfOrderStatus;
  approvalToken: string;
  deliveryToken: string;
  deliveryExpiresAt: string | null;
  createdAt: string;
  updatedAt: string;
  paidAt: string | null;
  sentAt: string | null;
};

export type WorkbookInquiryRecord = {
  id: string;
  brandSlug: string;
  brandName: string;
  source: "website" | "manual";
  parentName: string;
  address: string;
  phone: string;
  email: string;
  selectedPackage: string;
  priceRsd: number;
  orderId: string;
  status: WorkbookInquiryStatus;
  approvalToken: string;
  message: string | null;
  createdAt: string;
  updatedAt: string;
  paidAt: string | null;
  confirmedAt: string | null;
};

export type SiteVisitDailyRecord = {
  id: string;
  date: string;
  count: number;
  updatedAt: string;
};
