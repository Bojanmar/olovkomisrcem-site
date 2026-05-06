import fs from "node:fs/promises";
import path from "node:path";

import { siteConfig } from "@/lib/site-config";
import type { WorkbookInquiryRecord } from "@/lib/storage/types";
import {
  createTransporter,
  escapeHtml,
  getEmailConfig,
  isEmailConfigured,
  renderDetailsCard,
  renderEmailShell,
  renderPrimaryButton,
  renderSoftNote,
  type EmailTheme,
} from "@/lib/email";
import { createIpsQrCodePngFromDetails } from "@/lib/ips";
import { olovkomPaymentConfig } from "@/lib/olovkomisrcem-payment";
import {
  activatePdfDeliveryAccess,
  getPdfOrdersByLinkedWorkbookInquiryId,
  markPdfOrderAsSent,
} from "@/lib/pdf-orders";
import {
  getPdfDeliveryLink,
  getPdfDeliveryValidityDays,
  getPdfProductDeliveryObjectKey,
} from "@/lib/pdf-delivery";
import { ensureR2ObjectExists, hasR2Config } from "@/lib/r2";
import { parseWorkbookSelectionRows } from "@/lib/workbook-selection";

const olovkomTestRecipient =
  process.env.WORKBOOK_INQUIRY_EMAIL || "info@olovkomisrcem.com";

const olovkomEmailTheme: Partial<EmailTheme> = {
  accent: "#e48aac",
  text: "#223754",
  muted: "#6b7f9d",
  surface: "#fff8f4",
  border: "rgba(171,191,220,0.22)",
  detailsSurface: "#fff6fb",
  detailsValue: "#223754",
  detailsLabel: "#8ea1bb",
  header: "linear-gradient(180deg,#fff1f5 0%,#eef6ff 100%)",
  noteSurface: "#f8fbff",
  footerText: "#88a0bc",
};

function formatCurrencyRsd(amount: number) {
  return `${amount.toLocaleString("sr-RS")} RSD`;
}

function getWorkbookReviewUrl(token: string) {
  return `${siteConfig.siteUrl}/review-workbook/approve/${token}`;
}

async function getBrandLogoAttachment() {
  const absolutePath = path.join(
    /*turbopackIgnore: true*/ process.cwd(),
    "public",
    "olovkomisrcem-logo.jpg",
  );
  const content = await fs.readFile(absolutePath);

  return {
    filename: "olovkomisrcem-logo.jpg",
    content,
    cid: "olovkomisrcem-logo@olovkomisrcem",
    contentType: "image/jpeg",
  };
}

async function prepareLinkedPdfDeliveries(workbookInquiryId: string) {
  if (!hasR2Config()) {
    return [];
  }

  const orders = await getPdfOrdersByLinkedWorkbookInquiryId(workbookInquiryId);
  const preparedDeliveries: Array<{ title: string; link: string }> = [];

  for (const order of orders) {
    const objectKey = getPdfProductDeliveryObjectKey(order);

    if (!objectKey) {
      continue;
    }

    try {
      await ensureR2ObjectExists(objectKey);
      const deliveryOrder = order.deliveryExpiresAt
        ? order
        : await activatePdfDeliveryAccess(order.id, getPdfDeliveryValidityDays());

      if (!deliveryOrder?.deliveryToken) {
        continue;
      }

      if (order.status !== "sent") {
        await markPdfOrderAsSent(order.id);
      }

      preparedDeliveries.push({
        title: order.productTitle,
        link: getPdfDeliveryLink(deliveryOrder.deliveryToken),
      });
    } catch (error) {
      console.error("Failed to prepare linked PDF delivery", {
        workbookInquiryId,
        pdfOrderId: order.id,
        error,
      });
    }
  }

  return preparedDeliveries;
}

export async function sendWorkbookPaymentInstructionsEmail(
  inquiry: WorkbookInquiryRecord,
) {
  if (!isEmailConfigured() || !inquiry.email) {
    return { customerSent: false };
  }

  const transporter = createTransporter();
  const config = getEmailConfig();
  const logoAttachment = await getBrandLogoAttachment();
  const selectionRows = parseWorkbookSelectionRows(inquiry.selectedPackage);
  const qrAttachment = await createIpsQrCodePngFromDetails(
    {
      recipient: olovkomPaymentConfig.recipient,
      accountNumber: olovkomPaymentConfig.accountNumber,
      amountRsd: inquiry.priceRsd,
      purpose: olovkomPaymentConfig.paymentPurpose,
      referenceNumber: inquiry.orderId,
    },
    inquiry.id,
  );
  const qrCid = escapeHtml(qrAttachment.cid);

  const html = renderEmailShell({
    eyebrow: "Olovkom i srcem",
    title: "Instrukcije za uplatu",
    intro:
      "Hvala vam na porudžbini. U nastavku su podaci za uplatu i IPS QR kod za celu porudžbinu.",
    footerBrand: "Olovkom i srcem",
    logoUrl: `cid:${logoAttachment.cid}`,
    logoAlt: "Olovkom i srcem",
    theme: olovkomEmailTheme,
    body: `
      ${renderDetailsCard(
        [
          { label: "Porudžbina", value: inquiry.orderId },
          ...selectionRows,
          { label: "Iznos", value: formatCurrencyRsd(inquiry.priceRsd) },
          { label: "Status", value: "Čeka uplatu" },
        ],
        olovkomEmailTheme,
      )}
      <div style="padding:20px 0 8px;text-align:center;">
        <img src="cid:${qrCid}" alt="IPS QR kod za uplatu porudžbine" style="display:block;margin:0 auto;max-width:220px;width:100%;height:auto;border-radius:24px;border:1px solid rgba(171,191,220,0.22);background:#ffffff;padding:10px;" />
      </div>
      ${renderSoftNote(
        "Podaci za uplatu",
        [
          "Uplatu možete izvršiti skeniranjem QR koda ili unosom podataka ispod.",
          olovkomPaymentConfig.recipient,
          olovkomPaymentConfig.accountNumber,
          olovkomPaymentConfig.address,
          `Svrha uplate: ${olovkomPaymentConfig.paymentPurpose}`,
          `Poziv na broj: ${inquiry.orderId}`,
        ],
        olovkomEmailTheme,
      )}
      ${renderSoftNote(
        "Šta dalje",
        [
          "Nakon što uplata bude evidentirana, stiže novi email sa potvrdom da je porudžbina prihvaćena i da paket kreće ka vama.",
          "Ako želite da ubrzate proveru, možete odgovoriti na ovaj email sa potvrdom o uplati.",
          "Napomena: Troškovi dostave nisu uključeni u cenu porudžbine i plaća ih kupac prema cenovniku kurirske službe.",
        ],
        olovkomEmailTheme,
      )}
    `,
  });

  const text = [
    "Instrukcije za uplatu",
    "",
    `Porudžbina: ${inquiry.orderId}`,
    ...selectionRows.map((row) => `${row.label}: ${row.value}`),
    `Iznos: ${formatCurrencyRsd(inquiry.priceRsd)}`,
    "",
    "Uplatu možete izvršiti skeniranjem QR koda ili unosom podataka ispod:",
    olovkomPaymentConfig.recipient,
    olovkomPaymentConfig.accountNumber,
    olovkomPaymentConfig.address,
    `Svrha uplate: ${olovkomPaymentConfig.paymentPurpose}`,
    `Poziv na broj: ${inquiry.orderId}`,
    "",
    "Napomena: Troškove dostave snosi kupac prema cenovniku kurirske službe.",
    "",
    "Nakon evidentirane uplate stiže potvrda i obaveštenje da paket ide na slanje.",
  ].join("\n");

  await transporter.sendMail({
    from: `"${config.fromName}" <${config.from}>`,
    to: inquiry.email,
    subject: "Olovkom i srcem | Instrukcije za uplatu",
    html,
    text,
    attachments: [
      {
        filename: qrAttachment.filename,
        content: qrAttachment.content,
        cid: qrAttachment.cid,
        contentType: qrAttachment.contentType,
      },
      {
        filename: logoAttachment.filename,
        content: logoAttachment.content,
        cid: logoAttachment.cid,
        contentType: logoAttachment.contentType,
      },
    ],
  });

  return { customerSent: true };
}

export async function sendWorkbookAdminNotification(
  inquiry: WorkbookInquiryRecord,
) {
  if (!isEmailConfigured()) {
    return { adminSent: false };
  }

  const transporter = createTransporter();
  const config = getEmailConfig();
  const logoAttachment = await getBrandLogoAttachment();
  const approveLink = getWorkbookReviewUrl(inquiry.approvalToken);
  const selectionRows = parseWorkbookSelectionRows(inquiry.selectedPackage);

  const html = renderEmailShell({
    eyebrow: "Nova porudžbina",
    title: "Olovkom i srcem",
    intro:
      "Stigla je nova porudžbina sa landing stranice. Kada uplata legne, potvrdite je preko dugmeta ispod.",
    footerBrand: "Olovkom i srcem",
    logoUrl: `cid:${logoAttachment.cid}`,
    logoAlt: "Olovkom i srcem",
    theme: olovkomEmailTheme,
    body: `
      ${renderDetailsCard(
        [
          { label: "Porudžbina", value: inquiry.orderId },
          { label: "Ime i prezime", value: inquiry.parentName },
          { label: "Telefon", value: inquiry.phone },
          { label: "Email", value: inquiry.email || "-" },
          { label: "Adresa", value: inquiry.address },
          ...selectionRows,
          { label: "Cena", value: formatCurrencyRsd(inquiry.priceRsd) },
          { label: "Status", value: "Čeka uplatu" },
        ],
        olovkomEmailTheme,
      )}
      ${renderSoftNote(
        "Sledeći korak",
        [
          "Kada uplata bude evidentirana, kliknite na dugme ispod.",
          "Sistem će označiti porudžbinu kao potvrđenu i automatski poslati kupcu email da paket stiže.",
        ],
        olovkomEmailTheme,
      )}
      <div style="padding:22px 0 8px;text-align:center;">
        ${renderPrimaryButton(
          "Potvrdi uplatu i pošalji potvrdu",
          approveLink,
          olovkomEmailTheme,
        )}
      </div>
    `,
  });

  const text = [
    "Nova porudžbina - Olovkom i srcem",
    "",
    `Porudžbina: ${inquiry.orderId}`,
    `Ime i prezime: ${inquiry.parentName}`,
    `Telefon: ${inquiry.phone}`,
    `Email: ${inquiry.email || "-"}`,
    `Adresa: ${inquiry.address}`,
    ...selectionRows.map((row) => `${row.label}: ${row.value}`),
    `Cena: ${formatCurrencyRsd(inquiry.priceRsd)}`,
    `Potvrda uplate: ${approveLink}`,
  ].join("\n");

  await transporter.sendMail({
    from: `"${config.fromName}" <${config.from}>`,
    to: olovkomTestRecipient,
    replyTo: inquiry.email || undefined,
    subject: "Olovkom i srcem | Nova porudžbina",
    html,
    text,
    attachments: [
      {
        filename: logoAttachment.filename,
        content: logoAttachment.content,
        cid: logoAttachment.cid,
        contentType: logoAttachment.contentType,
      },
    ],
  });

  return { adminSent: true };
}

export async function sendWorkbookConfirmedEmail(
  inquiry: WorkbookInquiryRecord,
) {
  if (!isEmailConfigured() || !inquiry.email) {
    return { customerSent: false };
  }

  const transporter = createTransporter();
  const config = getEmailConfig();
  const logoAttachment = await getBrandLogoAttachment();
  const selectionRows = parseWorkbookSelectionRows(inquiry.selectedPackage);
  const linkedPdfDeliveries = await prepareLinkedPdfDeliveries(inquiry.id);

  const pdfAccessSection =
    linkedPdfDeliveries.length > 0
      ? `
      <div style="padding:18px 0 6px;">
        ${renderSoftNote(
          "PDF pristup",
          [
            "Dopunski PDF materijali iz vaše porudžbine su spremni za pregled i štampu.",
            `Pristup važi ${getPdfDeliveryValidityDays()} dana od potvrde uplate.`,
          ],
          olovkomEmailTheme,
        )}
        <div style="padding:14px 0 0;text-align:center;">
          ${linkedPdfDeliveries
            .map(
              (delivery) => `
                <div style="padding:0 0 12px;">
                  ${renderPrimaryButton(
                    `Otvori PDF: ${escapeHtml(delivery.title)}`,
                    delivery.link,
                    olovkomEmailTheme,
                  )}
                </div>
              `,
            )
            .join("")}
        </div>
      </div>
    `
      : "";

  const html = renderEmailShell({
    eyebrow: "Olovkom i srcem",
    title: "Uplata je potvrđena",
    intro:
      "Hvala vam. Uplata je uspešno evidentirana i paket je spreman za slanje.",
    footerBrand: "Olovkom i srcem",
    logoUrl: `cid:${logoAttachment.cid}`,
    logoAlt: "Olovkom i srcem",
    theme: olovkomEmailTheme,
    body: `
      ${renderDetailsCard(
        [
          { label: "Porudžbina", value: inquiry.orderId },
          ...selectionRows,
          { label: "Iznos", value: formatCurrencyRsd(inquiry.priceRsd) },
          {
            label: "Status",
            value:
              linkedPdfDeliveries.length > 0
                ? "Potvrđeno / paket stiže / PDF pristup spreman"
                : "Potvrđeno / paket stiže",
          },
        ],
        olovkomEmailTheme,
      )}
      ${renderSoftNote(
        "Dalji tok",
        [
          "Paket je potvrđen i biće poslat na adresu koju ste ostavili.",
          "Troškovi dostave obračunavaju se odvojeno i snosi ih kupac.",
          "Ako vam zatreba dodatna pomoć, odgovorite na ovaj email.",
        ],
        olovkomEmailTheme,
      )}
      ${pdfAccessSection}
    `,
  });

  const text = [
    "Uplata je potvrđena",
    "",
    `Porudžbina: ${inquiry.orderId}`,
    ...selectionRows.map((row) => `${row.label}: ${row.value}`),
    `Iznos: ${formatCurrencyRsd(inquiry.priceRsd)}`,
    "",
    "Uplata je evidentirana i paket je spreman za slanje.",
    "Troškovi dostave obračunavaju se odvojeno i snosi ih kupac.",
    ...(linkedPdfDeliveries.length > 0
      ? [
          "",
          `PDF pristup važi ${getPdfDeliveryValidityDays()} dana:`,
          ...linkedPdfDeliveries.map((delivery) => `${delivery.title}: ${delivery.link}`),
        ]
      : []),
  ].join("\n");

  await transporter.sendMail({
    from: `"${config.fromName}" <${config.from}>`,
    to: inquiry.email,
    subject: "Olovkom i srcem | Uplata potvrđena",
    html,
    text,
    attachments: [
      {
        filename: logoAttachment.filename,
        content: logoAttachment.content,
        cid: logoAttachment.cid,
        contentType: logoAttachment.contentType,
      },
    ],
  });

  return { customerSent: true, linkedPdfCount: linkedPdfDeliveries.length };
}
