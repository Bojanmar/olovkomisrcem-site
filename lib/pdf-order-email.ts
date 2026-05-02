import fs from "node:fs/promises";
import path from "node:path";

import { siteConfig } from "@/lib/site-config";
import type { PdfOrderRecord } from "@/lib/storage/types";
import {
  createTransporter,
  getEmailConfig,
  isEmailConfigured,
  renderDetailsCard,
  renderEmailShell,
  renderPrimaryButton,
  renderSoftNote,
  escapeHtml,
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

type PdfCustomerDetails = {
  parentName: string;
  address: string;
  phone: string;
};

function getPdfReviewUrl(token: string) {
  return `${siteConfig.siteUrl}/review-pdf/approve/${token}`;
}

function getBrandLogoUrl() {
  return `${siteConfig.siteUrl}/olovkomisrcem-logo.jpg`;
}

async function getPdfAttachment(order: PdfOrderRecord) {
  const absolutePath = path.join(
    /*turbopackIgnore: true*/ process.cwd(),
    order.productFilePath,
  );
  const content = await fs.readFile(absolutePath);

  return {
    filename: path.basename(order.productFilePath),
    content,
    contentType: "application/pdf",
  };
}

export async function sendPdfPaymentInstructionsEmail(
  order: PdfOrderRecord,
  details?: PdfCustomerDetails,
) {
  if (!isEmailConfigured()) {
    return { customerSent: false };
  }

  const transporter = createTransporter();
  const config = getEmailConfig();
  const qrAttachment = await createIpsQrCodePngFromDetails(
    {
      recipient: olovkomPaymentConfig.recipient,
      accountNumber: olovkomPaymentConfig.accountNumber,
      amountRsd: order.productPrice,
      purpose: "Kupovina edukativnih materijala",
      referenceNumber: order.orderId,
    },
    order.id,
  );
  const qrCid = escapeHtml(qrAttachment.cid);

  const html = renderEmailShell({
    eyebrow: "Olovkom i srcem",
    title: "Instrukcije za uplatu",
    intro:
      "Hvala vam na porudzbini. U nastavku su podaci za uplatu i IPS QR kod za vas PDF materijal.",
    footerBrand: "Olovkom i srcem",
    logoUrl: getBrandLogoUrl(),
    logoAlt: "Olovkom i srcem",
    theme: olovkomEmailTheme,
    body: `
      ${renderDetailsCard(
        [
          { label: "Materijal", value: order.productTitle },
          { label: "Iznos", value: formatCurrencyRsd(order.productPrice) },
          { label: "Poziv na broj", value: order.orderId },
          { label: "Status", value: "Ceka uplatu" },
          ...(details ? [{ label: "Kupac", value: details.parentName }] : []),
        ],
        olovkomEmailTheme,
      )}
      <div style="padding:20px 0 8px;text-align:center;">
        <img src="cid:${qrCid}" alt="IPS QR kod za uplatu PDF materijala" style="display:block;margin:0 auto;max-width:220px;width:100%;height:auto;border-radius:24px;border:1px solid rgba(123,89,72,0.12);background:#ffffff;padding:10px;" />
      </div>
      ${renderSoftNote(
        "Podaci za uplatu",
        [
          "Uplatu mozete izvrsiti skeniranjem QR koda ili unosom podataka ispod.",
          olovkomPaymentConfig.recipient,
          olovkomPaymentConfig.accountNumber,
          olovkomPaymentConfig.address,
          `Poziv na broj: ${order.orderId}`,
        ],
        olovkomEmailTheme,
      )}
      ${renderSoftNote(
        "Vazno",
        [
          "Kada uplata bude evidentirana, PDF materijal stize na ovu email adresu.",
          "Ako zelite da ubrzate proveru, mozete odgovoriti na ovaj email sa potvrdom o uplati.",
        ],
        olovkomEmailTheme,
      )}
    `,
  });

  const text = [
    "Instrukcije za uplatu",
    "",
    `Materijal: ${order.productTitle}`,
    `Iznos: ${formatCurrencyRsd(order.productPrice)}`,
    `Poziv na broj: ${order.orderId}`,
    "",
    "Uplatu mozete izvrsiti skeniranjem QR koda ili unosom podataka ispod:",
    olovkomPaymentConfig.recipient,
    olovkomPaymentConfig.accountNumber,
    olovkomPaymentConfig.address,
    `Poziv na broj: ${order.orderId}`,
    "",
    "Kada uplata bude evidentirana, PDF materijal stize na ovu email adresu.",
  ].join("\n");

  await transporter.sendMail({
    from: `"${config.fromName}" <${config.from}>`,
    to: order.customerEmail,
    subject: "Instrukcije za uplatu PDF materijala",
    html,
    text,
    attachments: [
      {
        filename: qrAttachment.filename,
        content: qrAttachment.content,
        cid: qrAttachment.cid,
        contentType: qrAttachment.contentType,
      },
    ],
  });

  return { customerSent: true };
}

export async function sendPdfOrderAdminNotification(
  order: PdfOrderRecord,
  details?: PdfCustomerDetails,
) {
  if (!isEmailConfigured()) {
    return { adminSent: false };
  }

  const transporter = createTransporter();
  const config = getEmailConfig();
  const approveLink = getPdfReviewUrl(order.approvalToken);

  const html = renderEmailShell({
    eyebrow: "Nova PDF porudzbina",
    title: "Olovkom i srcem",
    intro:
      "Stigao je novi zahtev za PDF materijal. Kada uplata bude evidentirana, potvrdite slanje direktno iz ovog emaila ili admin panela.",
    footerBrand: "Olovkom i srcem",
    logoUrl: getBrandLogoUrl(),
    logoAlt: "Olovkom i srcem",
    theme: olovkomEmailTheme,
    body: `
      ${renderDetailsCard(
        [
          { label: "Email kupca", value: order.customerEmail },
          ...(details
            ? [
                { label: "Ime i prezime", value: details.parentName },
                { label: "Telefon", value: details.phone },
                { label: "Adresa", value: details.address },
              ]
            : []),
          { label: "Materijal", value: order.productTitle },
          { label: "Cena", value: formatCurrencyRsd(order.productPrice) },
          { label: "Porudzbina", value: order.orderId },
          { label: "Status", value: "Ceka uplatu" },
        ],
        olovkomEmailTheme,
      )}
      ${renderSoftNote(
        "Sledeci korak",
        [
          "Kada uplata legne, kliknite na dugme ispod i sistem ce automatski poslati odgovarajuci PDF fajl kupcu.",
        ],
        olovkomEmailTheme,
      )}
      <div style="padding:22px 0 8px;text-align:center;">
        ${renderPrimaryButton(
          "Potvrdi uplatu i posalji PDF",
          approveLink,
          olovkomEmailTheme,
        )}
      </div>
    `,
  });

  const text = [
    "Nova PDF porudzbina",
    "",
    `Email kupca: ${order.customerEmail}`,
    ...(details
      ? [
          `Ime i prezime: ${details.parentName}`,
          `Telefon: ${details.phone}`,
          `Adresa: ${details.address}`,
        ]
      : []),
    `Materijal: ${order.productTitle}`,
    `Cena: ${formatCurrencyRsd(order.productPrice)}`,
    `Porudzbina: ${order.orderId}`,
    `Potvrda: ${approveLink}`,
  ].join("\n");

  await transporter.sendMail({
    from: `"${config.fromName}" <${config.from}>`,
    to: olovkomTestRecipient,
    replyTo: order.customerEmail,
    subject: "Olovkom i srcem | Nova PDF porudzbina",
    html,
    text,
  });

  return { adminSent: true };
}

export async function sendPdfDeliveryEmail(order: PdfOrderRecord) {
  if (!isEmailConfigured()) {
    return { customerSent: false };
  }

  const transporter = createTransporter();
  const config = getEmailConfig();
  const pdfAttachment = await getPdfAttachment(order);

  const html = renderEmailShell({
    eyebrow: "Olovkom i srcem",
    title: "Vas PDF materijal je spreman",
    intro:
      "Uplata je potvrdena i odgovarajuci PDF materijal saljemo u prilogu ovog emaila.",
    footerBrand: "Olovkom i srcem",
    logoUrl: getBrandLogoUrl(),
    logoAlt: "Olovkom i srcem",
    theme: olovkomEmailTheme,
    body: `
      ${renderDetailsCard(
        [
          { label: "Materijal", value: order.productTitle },
          { label: "Cena", value: formatCurrencyRsd(order.productPrice) },
          { label: "Porudzbina", value: order.orderId },
          { label: "Status", value: "Poslato" },
        ],
        olovkomEmailTheme,
      )}
      ${renderSoftNote(
        "U prilogu",
        [
          "PDF fajl je dodat kao attachment u ovom emailu.",
          "Ako vam zatreba pomoc ili ponovni slanje, odgovorite na ovaj email.",
        ],
        olovkomEmailTheme,
      )}
    `,
  });

  const text = [
    "Vas PDF materijal je spreman",
    "",
    `Materijal: ${order.productTitle}`,
    `Cena: ${formatCurrencyRsd(order.productPrice)}`,
    `Porudzbina: ${order.orderId}`,
    "",
    "PDF fajl je dodat kao attachment u ovom emailu.",
  ].join("\n");

  await transporter.sendMail({
    from: `"${config.fromName}" <${config.from}>`,
    to: order.customerEmail,
    subject: "Olovkom i srcem | PDF materijal",
    html,
    text,
    attachments: [pdfAttachment],
  });

  return { customerSent: true };
}
