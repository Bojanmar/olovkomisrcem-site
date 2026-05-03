import { activatePdfDeliveryAccess } from "@/lib/pdf-orders";
import {
  getPdfDeliveryLink,
  getPdfDeliveryValidityDays,
  getPdfProductDeliveryObjectKey,
} from "@/lib/pdf-delivery";
import { ensureR2ObjectExists, hasR2Config } from "@/lib/r2";
import { siteConfig } from "@/lib/site-config";
import type { PdfOrderRecord } from "@/lib/storage/types";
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
      "Hvala vam na porudžbini. U nastavku su podaci za uplatu i IPS QR kod za vaš PDF materijal.",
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
          { label: "Status", value: "Čeka uplatu" },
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
          "Uplatu možete izvršiti skeniranjem QR koda ili unosom podataka ispod.",
          olovkomPaymentConfig.recipient,
          olovkomPaymentConfig.accountNumber,
          olovkomPaymentConfig.address,
          `Poziv na broj: ${order.orderId}`,
        ],
        olovkomEmailTheme,
      )}
      ${renderSoftNote(
        "Važno",
        [
          "Kada uplata bude evidentirana, PDF materijal stiže na ovu email adresu.",
          "Ako želite da ubrzate proveru, možete odgovoriti na ovaj email sa potvrdom o uplati.",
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
    "Uplatu možete izvršiti skeniranjem QR koda ili unosom podataka ispod:",
    olovkomPaymentConfig.recipient,
    olovkomPaymentConfig.accountNumber,
    olovkomPaymentConfig.address,
    `Poziv na broj: ${order.orderId}`,
    "",
    "Kada uplata bude evidentirana, PDF materijal stiže na ovu email adresu.",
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
    eyebrow: "Nova PDF porudžbina",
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
          { label: "Porudžbina", value: order.orderId },
          { label: "Status", value: "Čeka uplatu" },
        ],
        olovkomEmailTheme,
      )}
      ${renderSoftNote(
        "Sledeći korak",
        [
          "Kada uplata legne, kliknite na dugme ispod i sistem će automatski poslati odgovarajući PDF fajl kupcu.",
        ],
        olovkomEmailTheme,
      )}
      <div style="padding:22px 0 8px;text-align:center;">
        ${renderPrimaryButton(
          "Potvrdi uplatu i pošalji PDF",
          approveLink,
          olovkomEmailTheme,
        )}
      </div>
    `,
  });

  const text = [
    "Nova PDF porudžbina",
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
    `Porudžbina: ${order.orderId}`,
    `Potvrda: ${approveLink}`,
  ].join("\n");

  await transporter.sendMail({
    from: `"${config.fromName}" <${config.from}>`,
    to: olovkomTestRecipient,
    replyTo: order.customerEmail,
    subject: "Olovkom i srcem | Nova PDF porudžbina",
    html,
    text,
  });

  return { adminSent: true };
}

export async function sendPdfDeliveryEmail(order: PdfOrderRecord) {
  if (!isEmailConfigured()) {
    return { customerSent: false };
  }

  if (!hasR2Config()) {
    throw new Error("Cloudflare R2 credentials are not configured.");
  }

  const objectKey = getPdfProductDeliveryObjectKey(order);

  if (!objectKey) {
    throw new Error(`R2 delivery object key is not configured for "${order.productTitle}".`);
  }

  await ensureR2ObjectExists(objectKey);
  const deliveryOrder = order.deliveryExpiresAt
    ? order
    : await activatePdfDeliveryAccess(order.id, getPdfDeliveryValidityDays());

  if (!deliveryOrder?.deliveryToken) {
    throw new Error("Unable to activate PDF delivery access.");
  }

  const transporter = createTransporter();
  const config = getEmailConfig();
  const deliveryLink = getPdfDeliveryLink(deliveryOrder.deliveryToken);

  const html = renderEmailShell({
    eyebrow: "Olovkom i srcem",
    title: "Vaš PDF materijal je spreman",
    intro:
      "Uplata je potvrđena i omogućili smo vam zaštićen pristup PDF materijalu preko linka ispod.",
    footerBrand: "Olovkom i srcem",
    logoUrl: getBrandLogoUrl(),
    logoAlt: "Olovkom i srcem",
    theme: olovkomEmailTheme,
    body: `
      ${renderDetailsCard(
        [
          { label: "Materijal", value: deliveryOrder.productTitle },
          { label: "Cena", value: formatCurrencyRsd(deliveryOrder.productPrice) },
          { label: "Porudžbina", value: deliveryOrder.orderId },
          { label: "Kupac", value: deliveryOrder.customerName || "-" },
          { label: "Status", value: "Poslato" },
          {
            label: "Pristup važi do",
            value: deliveryOrder.deliveryExpiresAt
              ? new Date(deliveryOrder.deliveryExpiresAt).toLocaleString("sr-RS")
              : "-",
          },
        ],
        olovkomEmailTheme,
      )}
      <div style="padding:22px 0 8px;text-align:center;">
        ${renderPrimaryButton(
          "Otvori PDF za pregled i štampu",
          deliveryLink,
          olovkomEmailTheme,
        )}
      </div>
      ${renderSoftNote(
        "Pristup materijalu",
        [
          `Link važi ${getPdfDeliveryValidityDays()} dana od trenutka potvrde uplate.`,
          "Na stranici za pristup možete pregledati materijal i otvoriti verziju za štampu.",
          "Ako vam zatreba pomoć ili ponovni pristup, odgovorite na ovaj email.",
        ],
        olovkomEmailTheme,
      )}
    `,
  });

  const text = [
    "Vaš PDF materijal je spreman",
    "",
    `Materijal: ${deliveryOrder.productTitle}`,
    `Cena: ${formatCurrencyRsd(deliveryOrder.productPrice)}`,
    `Porudžbina: ${deliveryOrder.orderId}`,
    `Kupac: ${deliveryOrder.customerName || "-"}`,
    `Link važi ${getPdfDeliveryValidityDays()} dana.`,
    "",
    `Pristupni link: ${deliveryLink}`,
  ].join("\n");

  await transporter.sendMail({
    from: `"${config.fromName}" <${config.from}>`,
    to: order.customerEmail,
    subject: "Olovkom i srcem | PDF materijal",
    html,
    text,
  });

  return { customerSent: true };
}
