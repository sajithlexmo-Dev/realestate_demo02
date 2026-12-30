"use client";

import { usePathname } from "next/navigation";
import Footer from "@/components/Footer";

/** The immersive homepage ends inside the 3D terrace engraving, so the
 *  conventional footer belongs only to the inner pages. */
export default function FooterShell() {
  const pathname = usePathname();
  if (pathname === "/") return null;
  return <Footer />;
}
