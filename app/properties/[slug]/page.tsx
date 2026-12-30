import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import Gallery from "@/components/Gallery";
import PageHead from "@/components/PageHead";
import PropertyCard from "@/components/PropertyCard";
import Repayments from "@/components/Repayments";
import { agents, listings, money, phone } from "@/lib/content";

type Props = { params: Promise<{ slug: string }> };
const find = async ({ params }: Props) => {
  const { slug } = await params;
  return listings.find((l) => l.slug === slug);
};

export const dynamicParams = false;
export const generateStaticParams = () => listings.map(({ slug }) => ({ slug }));

export async function generateMetadata(props: Props): Promise<Metadata> {
  const home = await find(props);
  return { title: home?.name, description: home?.about };
}

export default async function Page(props: Props) {
  const home = await find(props);
  if (!home) notFound();
  const agent = agents[home.agent];

  const facts = [
    ["Floor area", `${home.area} m²`],
    ["Bedrooms", home.beds],
    ["Bathrooms", home.baths],
    ["Floors", home.floors],
    ["Year built", home.built],
    ["Location", home.location],
  ];
  // Homes sharing a type come first, then the rest, to always fill the row.
  const shared = (l: typeof home) => l.kinds.filter((k) => home.kinds.includes(k)).length;
  const similar = listings.filter((l) => l !== home).sort((a, b) => shared(b) - shared(a)).slice(0, 3);

  return (
    <main className="page">
      <PageHead title={home.name} active="/properties" />
      <div className="wrap over-title">
        <Gallery slug={home.slug} name={home.name} photos={[home.image.replace("w=1200", "w=2200"), ...home.gallery]} />

        <div className="detail">
          <div>
            <h2>{home.style}</h2>
            <p className="detail-about">{home.about}</p>
            <dl className="detail-facts">
              {facts.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}
            </dl>
            <h3>What you get</h3>
            <ul className="detail-features">{home.features.map((f) => <li key={f}>{f}</li>)}</ul>
          </div>
          <aside className="buy">
            <p>Asking price</p>
            <strong>{money(home.price)}</strong>
            <Link className="btn" href={`/contact?home=${home.slug}`}>Book a viewing</Link>
            <div className="buy-agent">
              <Image src={agent.image} alt="" width={120} height={120} />
              <div><h3>{agent.name}</h3><p>Real estate agent</p></div>
            </div>
            <a className="btn btn-light" href={phone.href}>Call {phone.label}</a>
          </aside>
        </div>

        <Repayments price={home.price} />

        <section className="similar">
          <div className="head">
            <h2>Similar homes</h2>
            <Link className="btn" href="/properties">See all homes</Link>
          </div>
          <ul className="grid">{similar.map((l) => <PropertyCard key={l.slug} listing={l} />)}</ul>
        </section>
      </div>
    </main>
  );
}
