import type { Metadata, Viewport } from "next";
import { Archivo_Black, Poppins } from "next/font/google";
import "./globals.css";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { CartDrawer } from "@/components/CartDrawer";
import { AuthSync } from "@/components/AuthSync";
import { SmoothScroll } from "@/components/SmoothScroll";

const archivo = Archivo_Black({ weight: "400", subsets: ["latin"], variable: "--font-archivo-black", display: "swap" });
const poppins = Poppins({ weight: ["300", "400", "500", "700"], subsets: ["latin"], variable: "--font-poppins", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"),
  title: { default: "BENIN HÉRITAGE — Streetwear culturel premium", template: "%s · BENIN HÉRITAGE" },
  description: "T-shirts premium qui célèbrent le patrimoine béninois : Abomey, Ganvié, Tata somba, Agojie. Streetwear culturel conçu au Bénin.",
  openGraph: { type: "website", locale: "fr_FR", siteName: "BENIN HÉRITAGE" },
  icons: { icon: "/brand/favicon.svg", apple: "/brand/apple-touch-icon.png" },
};

export const viewport: Viewport = { themeColor: "#0A0A0A" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr" className={`${archivo.variable} ${poppins.variable}`}>
      <body>
        <SmoothScroll />
        <AuthSync />
        <Header />
        <main>{children}</main>
        <Footer />
        <CartDrawer />
      </body>
    </html>
  );
}
