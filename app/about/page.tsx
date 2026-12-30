import type { Metadata } from "next";
import Image from "next/image";
import Agents from "@/components/Agents";
import Closing from "@/components/Closing";
import PageHead from "@/components/PageHead";
import { numbers, steps, teamPhoto } from "@/lib/content";

export const metadata: Metadata = { title: "About us", description: "Who we are and how we help you find a home." };

export default function Page() {
  return (
    <>
      <main>
        <PageHead title="About us" active="/about" />
        <div className="wrap over-title">
          <div className="about-photo">
            <Image src={teamPhoto} alt="Two colleagues sharing a high five over a desk" fill preload sizes="88vw" />
          </div>
          <div className="about-story">
            <h2>We help people find the home they stay in.</h2>
            <div>
              <p>LUXESTATE began with three agents and one rule: only show people homes we would live in ourselves. That still decides what makes it onto our list.</p>
              <p>Every home is visited, measured and photographed by our own team. You deal with one agent from the first call to the day you get your keys.</p>
            </div>
          </div>
          <dl className="about-numbers">
            {numbers.map(([n, l]) => <div key={l}><dt>{l}</dt><dd>{n}</dd></div>)}
          </dl>
          <section className="how" id="how">
            <h2>How we work</h2>
            <ol>
              {steps.map((s) => <li key={s.title}><h3>{s.title}</h3><p>{s.text}</p></li>)}
            </ol>
          </section>
        </div>
        <Agents />
      </main>
      <Closing />
    </>
  );
}
