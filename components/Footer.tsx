import Link from "next/link";
import { email, footerLinks } from "@/lib/content";

export default function Footer() {
  return (
    <footer className="footer">
      <div className="footer-grid">
        {footerLinks.map((c) => (
          <div key={c.title}>
            <h3>{c.title}</h3>
            <ul>{c.links.map(([label, href]) => <li key={label}><Link href={href}>{label}</Link></li>)}</ul>
          </div>
        ))}
        <div>
          <h3>Get in touch</h3>
          <a className="mail" href={`mailto:${email}`}>
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 6h18v12H3zM3 7l9 6 9-6" /></svg>
            {email}
          </a>
        </div>
      </div>
      <div className="wordmark" aria-hidden="true">LUXE<b>STATE</b></div>
    </footer>
  );
}
