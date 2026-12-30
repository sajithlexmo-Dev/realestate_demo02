"use client";

import { useState } from "react";
import { listings } from "@/lib/content";
import NoResults from "./NoResults";
import PropertyCard from "./PropertyCard";
import SearchPanel from "./SearchPanel";

const sorts = {
  featured: () => 0,
  low: (a: { price: number }, b: { price: number }) => a.price - b.price,
  high: (a: { price: number }, b: { price: number }) => b.price - a.price,
};

export default function PropertyList() {
  const [results, setResults] = useState(listings);
  const [sort, setSort] = useState<keyof typeof sorts>("featured");
  const [round, setRound] = useState(0);

  return (
    <section className="wrap over-title">
      <SearchPanel key={round} onResults={setResults} />
      <div className="list-bar">
        <p role="status">{results.length} {results.length === 1 ? "home" : "homes"} for sale</p>
        <label>
          Sort by
          <select value={sort} onChange={(e) => setSort(e.target.value as keyof typeof sorts)}>
            <option value="featured">Featured</option>
            <option value="low">Lowest price</option>
            <option value="high">Highest price</option>
          </select>
        </label>
      </div>
      {results.length ? (
        <ul className="grid">
          {[...results].sort(sorts[sort]).map((l) => <PropertyCard key={l.slug} listing={l} />)}
        </ul>
      ) : (
        <NoResults onClear={() => { setResults(listings); setRound(round + 1); }} />
      )}
    </section>
  );
}
