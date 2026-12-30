import Link from "next/link";
import PageHead from "@/components/PageHead";

export default function NotFound() {
  return (
    <main className="page">
      <PageHead title="Not found" />
      <div className="wrap over-title">
        <div className="panel">
          <h2>This page has moved or never existed.</h2>
          <p className="panel-copy">The home you followed a link to may have been sold.</p>
          <Link className="btn" href="/properties">See all homes</Link>
        </div>
      </div>
    </main>
  );
}
