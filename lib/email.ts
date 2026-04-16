import nodemailer from "nodemailer";

import { siteConfig } from "@/lib/site-config";

const BRAND_ACCENT = "#7b5948";
const BRAND_TEXT = "#4e3d32";
const BRAND_MUTED = "#7f675a";
const EMAIL_SURFACE = "#fbf3ec";
const EMAIL_BORDER = "rgba(123,89,72,0.12)";
const DETAILS_SURFACE = "#f9efe7";
const DETAILS_VALUE = "#5a4438";
const DETAILS_LABEL = "#8f7568";
const EMAIL_HEADER = "#f4e6db";
const NOTE_SURFACE = "#fff8f3";
const FOOTER_TEXT = "#9a7f72";

export type EmailTheme = {
  accent: string;
  text: string;
  muted: string;
  surface: string;
  border: string;
  detailsSurface: string;
  detailsValue: string;
  detailsLabel: string;
  header: string;
  noteSurface: string;
  footerText: string;
};

const defaultEmailTheme: EmailTheme = {
  accent: BRAND_ACCENT,
  text: BRAND_TEXT,
  muted: BRAND_MUTED,
  surface: EMAIL_SURFACE,
  border: EMAIL_BORDER,
  detailsSurface: DETAILS_SURFACE,
  detailsValue: DETAILS_VALUE,
  detailsLabel: DETAILS_LABEL,
  header: EMAIL_HEADER,
  noteSurface: NOTE_SURFACE,
  footerText: FOOTER_TEXT,
};

export function escapeHtml(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

export function getEmailConfig() {
  return {
    host: process.env.SMTP_HOST,
    port: process.env.SMTP_PORT ? Number(process.env.SMTP_PORT) : undefined,
    secure: process.env.SMTP_SECURE === "true",
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
    from: process.env.SMTP_FROM || process.env.SMTP_USER,
    fromName: process.env.SMTP_FROM_NAME || siteConfig.brand,
  };
}

export function isEmailConfigured() {
  const config = getEmailConfig();
  return Boolean(
    config.host && config.port && config.user && config.pass && config.from,
  );
}

export function createTransporter() {
  const config = getEmailConfig();

  if (!isEmailConfigured()) {
    throw new Error("SMTP is not configured.");
  }

  return nodemailer.createTransport({
    host: config.host,
    port: config.port,
    secure: config.secure,
    auth: {
      user: config.user,
      pass: config.pass,
    },
  });
}

export function renderEmailShell(options: {
  eyebrow: string;
  title: string;
  intro?: string;
  body: string;
  footerBrand?: string;
  logoUrl?: string;
  logoAlt?: string;
  theme?: Partial<EmailTheme>;
}) {
  const theme = { ...defaultEmailTheme, ...(options.theme || {}) };
  const safeLogoUrl = escapeHtml(
    options.logoUrl || `${siteConfig.siteUrl}/olovkomisrcem-logo.jpg`,
  );
  const safeSiteUrl = escapeHtml(siteConfig.siteUrl);
  const safeStudioBookingUrl = escapeHtml(siteConfig.studioBookingUrl);
  const safeEyebrow = escapeHtml(options.eyebrow);
  const safeTitle = escapeHtml(options.title);
  const safeIntro = options.intro ? escapeHtml(options.intro) : "";
  const safeFooterBrand = escapeHtml(options.footerBrand || siteConfig.brand);
  const safeLogoAlt = escapeHtml(options.logoAlt || safeFooterBrand);

  return `
    <!DOCTYPE html>
    <html lang="sr" xmlns="http://www.w3.org/1999/xhtml">
      <head>
        <meta http-equiv="Content-Type" content="text/html; charset=UTF-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        <meta name="color-scheme" content="light only" />
        <meta name="supported-color-schemes" content="light only" />
        <style>
          :root { color-scheme: light only; supported-color-schemes: light only; }
          body, table, td, div, p, a, h1 {
            font-family: Arial, sans-serif !important;
          }
          body {
            margin: 0 !important;
            padding: 0 !important;
            background: ${theme.surface} !important;
            color: ${theme.text} !important;
            -webkit-text-size-adjust: 100%;
            -ms-text-size-adjust: 100%;
          }
          a[x-apple-data-detectors], u + #body a, #MessageViewBody a {
            color: inherit !important;
            text-decoration: none !important;
            font: inherit !important;
          }
        </style>
      </head>
      <body id="body" bgcolor="${theme.surface}" style="margin:0;padding:0;background:${theme.surface};color:${theme.text};font-family:Arial,sans-serif;">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" bgcolor="${theme.surface}" style="background:${theme.surface};margin:0;padding:0;width:100%;">
          <tr>
            <td align="center" style="padding:32px 16px;">
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="max-width:640px;background:#ffffff;border:1px solid ${theme.border};border-radius:30px;overflow:hidden;box-shadow:0 20px 60px rgba(47,78,116,0.08);">
                <tr>
                  <td bgcolor="#ffffff" style="padding:20px 28px;background:${theme.header};border-bottom:1px solid ${theme.border};text-align:center;color:${theme.text};">
                    <img src="${safeLogoUrl}" alt="${safeLogoAlt}" style="display:block;margin:0 auto 14px;max-width:92px;width:100%;height:auto;border-radius:22px;box-shadow:0 12px 30px -24px rgba(47,78,116,0.34);" />
                    <div style="font-size:11px;letter-spacing:0.28em;text-transform:uppercase;color:${theme.muted};font-weight:700;">${safeEyebrow}</div>
                    <h1 style="margin:10px 0 0;font-size:30px;line-height:1.12;font-weight:700;color:${theme.text};">${safeTitle}</h1>
                    ${safeIntro ? `<p style="margin:12px auto 0;max-width:480px;font-size:14px;line-height:1.7;color:${theme.muted};">${safeIntro}</p>` : ""}
                  </td>
                </tr>
                <tr>
                  <td bgcolor="#ffffff" style="padding:28px;background:#ffffff;color:${theme.text};">
                    ${options.body}
                    <div style="padding-top:24px;text-align:center;border-top:1px solid ${theme.border};margin-top:24px;">
                      <p style="margin:0 0 14px;font-size:14px;line-height:1.6;color:${theme.footerText};">${safeFooterBrand}</p>
                      <img src="${safeLogoUrl}" alt="${safeLogoAlt}" style="display:block;margin:0 auto 10px;max-width:118px;width:100%;height:auto;" />
                      <a href="${safeSiteUrl}" target="_blank" rel="noopener noreferrer" style="font-size:13px;line-height:1.6;color:${theme.accent};text-decoration:none;">${safeSiteUrl}</a>
                      <p style="margin:12px 0 0;font-size:12px;line-height:1.6;color:${theme.footerText};">
                        Powered by
                        <a href="${safeStudioBookingUrl}" target="_blank" rel="noopener noreferrer" style="color:${theme.accent};text-decoration:none;font-weight:700;">StudioBooking</a>
                      </p>
                    </div>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
        </table>
      </body>
    </html>
  `;
}

export function renderDetailsCard(
  rows: Array<{ label: string; value: string }>,
  themeOverrides?: Partial<EmailTheme>,
) {
  const theme = { ...defaultEmailTheme, ...(themeOverrides || {}) };
  const htmlRows = rows
    .map(
      (row, index) => `
        <tr>
          <td style="padding:${index === 0 ? "18px" : "0"} 18px 14px;color:${theme.detailsLabel};font-size:13px;line-height:1.5;text-transform:uppercase;letter-spacing:0.08em;width:42%;">${escapeHtml(row.label)}</td>
          <td style="padding:${index === 0 ? "18px" : "0"} 18px 14px;color:${theme.detailsValue};font-size:15px;line-height:1.55;text-align:right;font-weight:700;">${escapeHtml(row.value)}</td>
        </tr>
      `,
    )
    .join("");

  return `
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="border-collapse:separate;border-spacing:0;background:${theme.detailsSurface};border:1px solid ${theme.border};border-radius:22px;">
      ${htmlRows}
    </table>
  `;
}

export function renderPrimaryButton(
  label: string,
  href: string,
  themeOverrides?: Partial<EmailTheme>,
) {
  const theme = { ...defaultEmailTheme, ...(themeOverrides || {}) };
  return `<a href="${escapeHtml(href)}" target="_blank" rel="noopener noreferrer" style="display:inline-block;background:${theme.accent};color:#ffffff;text-decoration:none;font-size:14px;font-weight:700;line-height:1;border-radius:999px;padding:14px 22px;min-width:220px;">${escapeHtml(label)}</a>`;
}

export function renderSoftNote(
  title: string,
  lines: string[],
  themeOverrides?: Partial<EmailTheme>,
) {
  const theme = { ...defaultEmailTheme, ...(themeOverrides || {}) };
  return `
    <div style="margin-top:18px;border:1px solid ${theme.border};border-radius:22px;background:${theme.noteSurface};padding:18px;">
      <p style="margin:0 0 8px;font-size:14px;line-height:1.5;color:${theme.text};font-weight:700;">${escapeHtml(title)}</p>
      ${lines
        .map(
          (line, index) =>
            `<p style="margin:${index === lines.length - 1 ? "0" : "0 0 6px"};font-size:14px;line-height:1.75;color:${theme.muted};">${escapeHtml(line)}</p>`,
        )
        .join("")}
    </div>
  `;
}
