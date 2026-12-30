"use client";

import { useRef, useState } from "react";
import { listings } from "@/lib/content";
import PropertyCard from "./PropertyCard";
import SearchPanel from "./SearchPanel";
import NoResults from "./NoResults";

export default function Properties() {
  const [results, setResults] = useState(listings);
  const [round, setRound] = useState(0);
  const head = useRef<HTMLDivElement>(null);
  const section = useRef<HTMLElement>(null);

  return (
    <>
      <section className="wrap search" id="search">
        <div className="head">
          <h2>Your Primary Home Might<br />Begin to Feel Left Out.</h2>
          <p>Each listing offers unique features, exceptional quality, and prime locations</p>
        </div>
        <SearchPanel key={round} onResults={(r) => { setResults(r); section.current?.scrollIntoView(); }} />
      </section>

      <section className="wrap properties" id="properties" ref={section}>
        <div className="head" ref={head}>
          <h2>Explore our<br />Premier Houses</h2>
          <p>Each listing offers unique features, exceptional quality, and prime locations, ensuring an exclusive living experience.</p>
        </div>
        {results.length ? (
          <ul className="grid">
            {results.map((l, i) => <PropertyCard key={l.slug} listing={l} head={i === 1 ? head : undefined} />)}
          </ul>
        ) : (
          <NoResults onClear={() => { setResults(listings); setRound(round + 1); }} />
        )}
      </section>
    </>
  );
}
