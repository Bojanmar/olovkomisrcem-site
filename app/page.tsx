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
  const content = getOlovkomISrcemContent("sr");
  const ogImage = siteConfig.ogImagePath;

  return {
    title: content.metadata.title,
    description: content.metadata.description,
    alternates: {
      canonical: siteConfig.siteUrl,
      languages: {
        "x-default": siteConfig.siteUrl,
        sr: siteConfig.siteUrl,
        en: `${siteConfig.siteUrl}/en`,
      },
    },
    openGraph: {
      title: content.metadata.title,
      description: content.metadata.description,
      url: siteConfig.siteUrl,
      siteName: siteConfig.brand,
      type: "website",
      locale: "sr_RS",
      images: [
        {
          url: ogImage,
          width: 1200,
          height: 630,
          alt: "Olovkom i srcem preview",
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: content.metadata.title,
      description: content.metadata.description,
      images: [ogImage],
    },
  };
}

export default function Page() {
  return (
    <OlovkomISrcemPage
      language="sr"
      className={`${nunito.variable} ${outfit.variable}`}
    />
  );
}
