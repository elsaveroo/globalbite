import type { Metadata, Viewport } from "next";
import { Fraunces, Inter } from "next/font/google";
import { Providers } from "@/components/providers";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import "./globals.css";

const fraunces = Fraunces({ subsets: ["latin"], variable: "--font-fraunces", display: "swap" });
const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });

const SITE = "Global Bite";
const DESC =
  "Discover local flavors wherever you travel. Personalized food discovery for curious travelers — find dishes that match your taste in 100+ cities.";

export const metadata: Metadata = {
  metadataBase: new URL("https://globalbite.app"),
  title: {
    default: `${SITE} — Taste the world, your way`,
    template: `%s · ${SITE}`,
  },
  description: DESC,
  applicationName: SITE,
  keywords: ["travel food", "food discovery", "local dishes", "culinary travel", "food guide"],
  openGraph: { title: SITE, description: DESC, type: "website", siteName: SITE, locale: "en_US" },
  twitter: { card: "summary_large_image", title: SITE, description: DESC },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: "#F7FAFA",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${fraunces.variable} ${inter.variable}`}>
      <body className="flex min-h-screen flex-col font-sans">
        <Providers>
          <Navbar />
          <main id="main" className="flex-1">{children}</main>
          <Footer />
        </Providers>
      </body>
    </html>
  );
}
