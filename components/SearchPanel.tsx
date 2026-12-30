"use client";

import { useRef, useState, type FormEvent } from "react";
import { motion, useScroll, useTransform } from "motion/react";
import { kinds, listings, money, type Kind, type Listing } from "@/lib/content";

const locations = [...new Set(listings.map((l) => l.location))];

export default function SearchPanel({ onResults }: { onResults: (results: Listing[]) => void }) {
  const [kind, setKind] = useState<Kind | null>(null);
  const card = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: card, offset: ["center center", "end start"] });
  const scale = useTransform(scrollYProgress, [0, 1], [1, 0.93]);

  function search(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const text = String(data.get("text")).trim().toLowerCase();
    const price = Number(data.get("price")) || Infinity;
    const location = data.get("location");
    const beds = Number(data.get("beds"));
    onResults(
      listings.filter(
        (l) =>
          `${l.name} ${l.style} ${l.kinds.join(" ")}`.toLowerCase().includes(text) &&
          l.price <= price &&
          (!location || l.location === location) &&
          l.beds >= beds &&
          (!kind || l.kinds.includes(kind)),
      ),
    );
  }

  return (
    <motion.div className="search-card" ref={card} style={{ scale }}>
      <h3>Find the best place</h3>
      <form onSubmit={search}>
        <div className="fields">
          <label>Looking for<input name="text" placeholder="Name or style" /></label>
          <label>Price
            <select name="price" defaultValue="">
              <option value="">Any price</option>
              {[300000, 400000, 500000].map((p) => <option key={p} value={p}>Up to {money(p)}</option>)}
            </select>
          </label>
          <label>Locations
            <select name="location" defaultValue="">
              <option value="">Anywhere</option>
              {locations.map((l) => <option key={l}>{l}</option>)}
            </select>
          </label>
          <label>Bedrooms
            <select name="beds" defaultValue="0">
              <option value="0">Any number</option>
              {[3, 4, 5].map((b) => <option key={b} value={b}>{b} or more</option>)}
            </select>
          </label>
        </div>
        <div className="search-foot">
          <div className="filters" role="group" aria-label="Filter by type">
            <span>Filter:</span>
            {kinds.map((k) => (
              <button key={k} type="button" aria-pressed={kind === k} onClick={() => setKind(kind === k ? null : k)}>{k}</button>
            ))}
          </div>
          <button className="btn">Search Properties</button>
        </div>
      </form>
    </motion.div>
  );
}
