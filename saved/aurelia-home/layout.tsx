import type { Metadata } from "next";
import { Archivo, Fraunces, Inter, Poppins } from "next/font/google";
import { MotionConfig } from "motion/react";
import FooterShell from "@/components/FooterShell";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });
const poppins = Poppins({ subsets: ["latin"], weight: ["300", "400", "500", "600"], variable: "--font-poppins" });
const fraunces = Fraunces({ subsets: ["latin"], style: ["normal", "italic"], weight: ["400", "500", "600"], variable: "--font-fraunces" });
const archivo = Archivo({ subsets: ["latin"], weight: ["400", "500", "600", "700"], variable: "--font-archivo" });

export const metadata: Metadata = {
  title: { default: "Aurelia Estates — Stillwater House, Lake Bled", template: "%s | Aurelia Estates" },
  description:
    "A private film through Stillwater House on Lake Bled: engraved stone, glass, water and oak carry the story of Aurelia Estates — acquisition, architecture, interiors and stewardship.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} ${poppins.variable} ${fraunces.variable} ${archivo.variable}`} data-scroll-behavior="smooth">
      <body>
        <MotionConfig reducedMotion="user">
          {children}
          <FooterShell />
        </MotionConfig>
      </body>
    </html>
  );
}
