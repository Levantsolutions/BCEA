import type { Metadata } from "next";
import { Amiri_Quran, IBM_Plex_Sans_Arabic, Inter, Plus_Jakarta_Sans, Readex_Pro } from "next/font/google";
import "./globals.css";
import { siteConfig } from "@/config/siteConfig";
import { organizationJsonLd } from "@/lib/seo";
import { JsonLd } from "@/components/seo/JsonLd";
import { AppProviders } from "@/components/layout/AppProviders";

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["500", "600", "700", "800"],
  variable: "--font-jakarta",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-inter",
  display: "swap",
});

const readex = Readex_Pro({
  subsets: ["arabic", "latin"],
  weight: ["500", "600", "700"],
  variable: "--font-readex",
  display: "swap",
});

const plexArabic = IBM_Plex_Sans_Arabic({
  subsets: ["arabic"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-plex-arabic",
  display: "swap",
});

const amiriQuran = Amiri_Quran({
  subsets: ["arabic"],
  weight: ["400"],
  variable: "--font-quran-uthmani",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.url),
  title: {
    default: "BC Egyptian Academy | Arabic, Islamic Studies & Grade 11 BC Credit in Surrey",
    template: "%s | BC Egyptian Academy",
  },
  description:
    "BC Egyptian Academy for Arabic and Islamic Studies at Invergarry Adult Education Centre, Surrey, BC. Multi-level K–12 Arabic, Quranic & Islamic Studies, Adult Program, and Grade 11 BC Ministry Arabic second-language equivalency.",
  keywords: [
    "BC Egyptian Academy",
    "Arabic school Surrey BC",
    "BC High School Credit Arabic",
    "Grade 11 Arabic equivalency BC",
    "Islamic weekend school Surrey",
    "Quran classes Surrey",
    "Adult Arabic Greater Vancouver",
    "الأكاديمية المصرية كولومبيا البريطانية",
  ],
  openGraph: {
    type: "website",
    locale: "en_CA",
    alternateLocale: ["ar_EG"],
    url: siteConfig.url,
    siteName: siteConfig.name.en,
    title: "BC Egyptian Academy for Arabic and Islamic Studies",
    description:
      "Multi-level Arabic instruction, Quranic & Islamic Studies, Adult Program, and Grade 11 BC Ministry Credit Arabic equivalency in Surrey, BC.",
    images: [
      {
        url: "/assets/bcea/events/community-food-drive.jpg",
        width: 1536,
        height: 600,
        alt: siteConfig.name.en,
      },
    ],
  },
  alternates: { canonical: siteConfig.url },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const fonts = `${jakarta.variable} ${inter.variable} ${readex.variable} ${plexArabic.variable} ${amiriQuran.variable}`;

  return (
    <html lang="en" dir="ltr" className={`${fonts} h-full`}>
      <body className="flex min-h-full flex-col bg-canvas text-ink antialiased">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:start-4 focus:top-4 focus:z-[100] focus:rounded-full focus:bg-gold focus:px-5 focus:py-2.5 focus:font-semibold focus:text-nile"
        >
          Skip to main content
        </a>
        <JsonLd data={organizationJsonLd()} />
        <AppProviders>{children}</AppProviders>
      </body>
    </html>
  );
}
