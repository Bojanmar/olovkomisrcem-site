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

function getWorkbookSelectionRows(selectedPackage: string) {
  const normalizedParts = selectedPackage
    .split(";")
    .map((part) => part.trim())
    .filter(Boolean);

  if (!normalizedParts.length) {
    return [{ label: "Paket", value: selectedPackage || "-" }];
  }

  return normalizedParts.map((part, index) => {
    const separatorIndex = part.indexOf(":");

    if (separatorIndex === -1) {
      return {
        label: index === 0 ? "Paket" : `Stavka ${index + 1}`,
        value: part,
      };
    }

    const rawLabel = part.slice(0, separatorIndex).trim();
    const value = part.slice(separatorIndex + 1).trim() || "-";

    const labelMap: Record<string, string> = {
      Paket: "Paket",
      Package: "Paket",
      Izbor: "Izbor",
      Selection: "Izbor",
      "Dopunski PDF materijali": "Dopunski PDF",
      "PDF add-ons": "Dopunski PDF",
    };

    return {
      label: labelMap[rawLabel] || rawLabel,
      value,
    };
  });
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

export async function sendWorkbookPaymentInstructionsEmail(
  inquiry: WorkbookInquiryRecord,
) {
  if (!isEmailConfigured() || !inquiry.email) {
    return { customerSent: false };
  }

  const transporter = createTransporter();
  const config = getEmailConfig();
  const logoAttachment = await getBrandLogoAttachment();
  const selectionRows = getWorkbookSelectionRows(inquiry.selectedPackage);
  const qrAttachment = await createIpsQrCodePngFromDetails(
    {
      recipient: olovkomPaymentConfig.recipient,
      accountNumber: olovkomPaymentConfig.accountNumber,
      amountRsd: inquiry.priceRsd,
      purpose: "Kupovina edukativnih materijala",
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
          { label: "Porudzbina", value: inquiry.orderId },
          ...selectionRows,
          { label: "Iznos", value: formatCurrencyRsd(inquiry.priceRsd) },
          { label: "Status", value: "Ceka uplatu" },
        ],
        olovkomEmailTheme,
      )}
      <div style="padding:20px 0 8px;text-align:center;">
        <img src="cid:${qrCid}" alt="IPS QR kod za uplatu porudžbine" style="display:block;margin:0 auto;max-width:220px;width:100%;height:auto;border-radius:24px;border:1px solid rgba(171,191,220,0.22);background:#ffffff;padding:10px;" />
      </div>
      ${renderSoftNote(
        "Podaci za uplatu",
        [
          "Uplatu mozete izvrsiti skeniranjem QR koda ili unosom podataka ispod.",
          olovkomPaymentConfig.recipient,
          olovkomPaymentConfig.accountNumber,
          olovkomPaymentConfig.address,
          `Poziv na broj: ${inquiry.orderId}`,
        ],
        olovkomEmailTheme,
      )}
      ${renderSoftNote(
        "Sta dalje",
        [
          "Nakon što uplata bude evidentirana, stiže novi email sa potvrdom da je porudžbina prihvaćena i da paket kreće ka vama.",
          "Ako zelite da ubrzate proveru, mozete odgovoriti na ovaj email sa potvrdom o uplati.",
        ],
        olovkomEmailTheme,
      )}
    `,
  });

  const text = [
    "Instrukcije za uplatu",
    "",
    `Porudzbina: ${inquiry.orderId}`,
    ...selectionRows.map((row) => `${row.label}: ${row.value}`),
    `Iznos: ${formatCurrencyRsd(inquiry.priceRsd)}`,
    "",
    "Uplatu možete izvršiti skeniranjem QR koda ili unosom podataka ispod:",
    olovkomPaymentConfig.recipient,
    olovkomPaymentConfig.accountNumber,
    olovkomPaymentConfig.address,
    `Poziv na broj: ${inquiry.orderId}`,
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
  const selectionRows = getWorkbookSelectionRows(inquiry.selectedPackage);

  const html = renderEmailShell({
    eyebrow: "Nova porudzbina",
    title: "Olovkom i srcem",
    intro:
      "Stigla je nova porudzbina sa landing stranice. Kada uplata legne, potvrdite je preko dugmeta ispod.",
    footerBrand: "Olovkom i srcem",
    logoUrl: `cid:${logoAttachment.cid}`,
    logoAlt: "Olovkom i srcem",
    theme: olovkomEmailTheme,
    body: `
      ${renderDetailsCard(
        [
          { label: "Porudzbina", value: inquiry.orderId },
          { label: "Ime i prezime", value: inquiry.parentName },
          { label: "Telefon", value: inquiry.phone },
          { label: "Email", value: inquiry.email || "-" },
          { label: "Adresa", value: inquiry.address },
          ...selectionRows,
          { label: "Cena", value: formatCurrencyRsd(inquiry.priceRsd) },
          { label: "Status", value: "Ceka uplatu" },
        ],
        olovkomEmailTheme,
      )}
      ${renderSoftNote(
        "Sledeci korak",
        [
          "Kada uplata bude evidentirana, kliknite na dugme ispod.",
          "Sistem ce oznaciti porudzbinu kao potvrdjenu i automatski poslati kupcu email da paket stize.",
        ],
        olovkomEmailTheme,
      )}
      <div style="padding:22px 0 8px;text-align:center;">
        ${renderPrimaryButton(
          "Potvrdi uplatu i posalji potvrdu",
          approveLink,
          olovkomEmailTheme,
        )}
      </div>
    `,
  });

  const text = [
    "Nova porudzbina - Olovkom i srcem",
    "",
    `Porudzbina: ${inquiry.orderId}`,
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
    subject: "Olovkom i srcem | Nova porudzbina",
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
  const selectionRows = getWorkbookSelectionRows(inquiry.selectedPackage);

  const html = renderEmailShell({
    eyebrow: "Olovkom i srcem",
    title: "Uplata je potvrdjena",
    intro:
      "Hvala vam. Uplata je uspesno evidentirana i paket je spreman za slanje.",
    footerBrand: "Olovkom i srcem",
    logoUrl: `cid:${logoAttachment.cid}`,
    logoAlt: "Olovkom i srcem",
    theme: olovkomEmailTheme,
    body: `
      ${renderDetailsCard(
        [
          { label: "Porudzbina", value: inquiry.orderId },
          ...selectionRows,
          { label: "Iznos", value: formatCurrencyRsd(inquiry.priceRsd) },
          { label: "Status", value: "Potvrdjeno / paket stize" },
        ],
        olovkomEmailTheme,
      )}
      ${renderSoftNote(
        "Dalji tok",
        [
          "Paket je potvrdjen i bice poslat na adresu koju ste ostavili.",
          "Ako vam zatreba dodatna pomoc, odgovorite na ovaj email.",
        ],
        olovkomEmailTheme,
      )}
    `,
  });

  const text = [
    "Uplata je potvrdjena",
    "",
    `Porudzbina: ${inquiry.orderId}`,
    ...selectionRows.map((row) => `${row.label}: ${row.value}`),
    `Iznos: ${formatCurrencyRsd(inquiry.priceRsd)}`,
    "",
    "Uplata je evidentirana i paket je spreman za slanje.",
  ].join("\n");

  await transporter.sendMail({
    from: `"${config.fromName}" <${config.from}>`,
    to: inquiry.email,
    subject: "Olovkom i srcem | Uplata potvrdjena",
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

  return { customerSent: true };
}
