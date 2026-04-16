import type { Metadata } from "next";
import { Nunito_Sans, Outfit } from "next/font/google";

import { OlovkomISrcemPage } from "@/components/landing/olovkomisrcem-page";
import { getOlovkomISrcemContent } from "@/data/olovkomisrcem-content";
import { siteConfig } from "@/lib/site-config";

const nunito = Nunito_Sans({
  variable: "--font-nunito",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  display: "swap",
});

const outfit = Outfit({
  variable: "--font-outfit",
  subsets: ["latin"],
  weight: ["500", "600", "700", "800"],
  display: "swap",
});

export async function generateMetadata(): Promise<Metadata> {
  const content = getOlovkomISrcemContent("en");
  const canonical = `${siteConfig.siteUrl}/en`;

  return {
    title: content.metadata.title,
    description: content.metadata.description,
    alternates: {
      canonical,
      languages: {
        "x-default": siteConfig.siteUrl,
        sr: siteConfig.siteUrl,
        en: canonical,
      },
    },
    openGraph: {
      title: content.metadata.title,
      description: content.metadata.description,
      url: canonical,
      type: "website",
      locale: "en_US",
    },
  };
}

export default function EnglishPage() {
  return (
    <OlovkomISrcemPage
      language="en"
      className={`${nunito.variable} ${outfit.variable}`}
    />
  );
}
