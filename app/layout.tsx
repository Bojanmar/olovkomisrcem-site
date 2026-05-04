import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";

import { SiteVisitTracker } from "@/components/analytics/site-visit-tracker";
import { siteConfig } from "@/lib/site-config";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.siteUrl),
  title: "Olovkom i srcem | Radne sveske i PDF materijali",
  description:
    "Radne sveske i PDF materijali za pripremu dece pred školu. Pregledajte pakete, izaberite materijal i pošaljite porudžbinu online.",
  applicationName: siteConfig.brand,
  keywords: [
    "olovkom i srcem",
    "radne sveske",
    "priprema za školu",
    "pdf materijali",
    "predškolski zadaci",
  ],
  openGraph: {
    title: "Olovkom i srcem | Radne sveske i PDF materijali",
    description:
      "Topla i moderna landing stranica za radne sveske i PDF materijale, sa jednostavnim online poručivanjem.",
    type: "website",
    url: siteConfig.siteUrl,
    siteName: siteConfig.brand,
    locale: "sr_RS",
    alternateLocale: ["en_US"],
    images: [
      {
        url: siteConfig.ogImagePath,
        width: 1200,
        height: 630,
        alt: "Olovkom i srcem preview",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Olovkom i srcem | Radne sveske i PDF materijali",
    description:
      "Paket radnih svezaka i PDF materijala za pripremu dece pred školu.",
    images: [siteConfig.ogImagePath],
  },
  icons: {
    icon: [
      { url: "/favicon.png?v=20260502", type: "image/png" },
      { url: "/favicon.ico?v=20260502" },
    ],
    shortcut: "/favicon.ico?v=20260502",
    apple: "/apple-touch-icon.png?v=20260502",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="sr" className={`${inter.variable} h-full scroll-smooth`}>
      <body className="min-h-full bg-[var(--background)] font-sans text-[var(--foreground)] antialiased">
        {children}
        <SiteVisitTracker />
        <Analytics />
      </body>
    </html>
  );
}
