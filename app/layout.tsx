import type { Metadata } from "next";
import { Inter, Poppins } from "next/font/google";
import { MotionConfig } from "motion/react";
import Footer from "@/components/Footer";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });
const poppins = Poppins({ subsets: ["latin"], weight: ["300", "400", "500", "600"], variable: "--font-poppins" });

export const metadata: Metadata = {
  title: { default: "LUXESTATE | Build your future", template: "%s | LUXESTATE" },
  description: "Find your dream home with our wide range of properties.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} ${poppins.variable}`} data-scroll-behavior="smooth">
      <body>
        <MotionConfig reducedMotion="user">
          {children}
          <Footer />
        </MotionConfig>
      </body>
    </html>
  );
}
