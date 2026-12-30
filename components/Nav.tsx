"use client";

import Link from "next/link";
import { useState } from "react";
import { motion } from "motion/react";
import { navLinks } from "@/lib/content";

/** `intro` plays the expanding menu bar; only the home page uses it. */
export default function Nav({ active, intro = false }: { active?: string; intro?: boolean }) {
  const [open, setOpen] = useState(false);
  const current = (href: string) => (active === href ? "page" : undefined);

  return (
    <>
      <motion.header
        className="nav"
        initial={intro ? ({ "--spread": 0 } as never) : false}
        animate={{ "--spread": 1 } as never}
        transition={{ duration: 1.7, ease: [0.22, 0.8, 0.2, 1] }}
      >
        <Link className="logo" href="/">LUXE<b>STATE</b></Link>
        <nav className="pill" aria-label="Main">
          <Link href="/" aria-current={current("/")}>Home</Link>
          <div className="pill-links">
            <div>
              {navLinks.map(([label, href]) => <Link key={href} href={href} aria-current={current(href)}>{label}</Link>)}
            </div>
          </div>
        </nav>
        <div className="nav-end">
          <span className="lang">
            <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9.5" /><ellipse cx="12" cy="12" rx="4.2" ry="9.5" /><path d="M2.5 12h19M4 7h16M4 17h16" /></svg>
            Eng
          </span>
          <Link className="btn" href="/sign-up">Sign up</Link>
          <button className="menu-btn" aria-expanded={open} aria-controls="mobile-menu" onClick={() => setOpen(!open)}>
            {open ? "Close" : "Menu"}
          </button>
        </div>
      </motion.header>
      {open && (
        <nav id="mobile-menu" className="mobile-menu" aria-label="Mobile">
          {[["Home", "/"], ...navLinks].map(([label, href]) => (
            <Link key={href} href={href} aria-current={current(href)} onClick={() => setOpen(false)}>{label}</Link>
          ))}
        </nav>
      )}
    </>
  );
}
