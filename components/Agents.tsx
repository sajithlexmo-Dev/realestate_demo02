"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import { agents, phone } from "@/lib/content";

export default function Agents() {
  const [active, setActive] = useState(1);
  const row = useRef<HTMLDivElement>(null);
  const still = useReducedMotion();
  const move = (by: number) => setActive((a) => (a + by + agents.length) % agents.length);

  // Side cards start tucked against the middle one and fan out as the row arrives.
  const { scrollYProgress } = useScroll({ target: row, offset: ["start end", "start 0.35"] });
  const left = useTransform(scrollYProgress, [0.25, 1], [still ? "0%" : "75%", "0%"]);
  const right = useTransform(scrollYProgress, [0.25, 1], [still ? "0%" : "-75%", "0%"]);

  return (
    <section className="wrap agents" id="agents">
      <div className="agents-head">
        <h2>Expert agent</h2>
        <div>
          <button aria-label="Previous agent" onClick={() => move(-1)}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m14.5 6-6 6 6 6" /></svg></button>
          <button aria-label="Next agent" onClick={() => move(1)}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9.5 6 6 6-6 6" /></svg></button>
        </div>
      </div>
      <div className="agent-row" ref={row}>
        {agents.map((a, i) => (
          <motion.article
            key={a.name}
            className="agent"
            data-active={i === active}
            style={{ x: i === 0 ? left : i === 2 ? right : 0 }}
            onClick={() => setActive(i)}
          >
            <div className="agent-card">
              <div className="agent-photo"><Image src={a.image} alt={`Portrait of ${a.name}`} fill sizes="(max-width: 800px) 90vw, 34vw" /></div>
              <div className="agent-line"><h3>{a.name}</h3><small>{a.rating}.0 ({a.reviews} reviews)</small></div>
              <p>Real estate agent</p>
              <div className="agent-line">
                <span className="stars" role="img" aria-label={`${a.rating} out of 5 stars`}>
                  {[1, 2, 3, 4, 5].map((n) => (
                    <svg key={n} viewBox="0 0 24 24" data-on={n <= a.rating}><path d="m12 2 3 6.7 7.2.8-5.4 4.9 1.5 7.1L12 17.9l-6.3 3.6 1.5-7.1L1.8 9.500 9 8.700z" /></svg>
                  ))}
                </span>
                <a className="btn" href={phone.href}>
                  <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6.600 10.800a15 15 0 0 0 6.600 6.600l2.200-2.200a1 1 0 0 1 1-.25 11.400 11.400 0 0 0 3.600.6 1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.500a1 1 0 0 1 1 1c0 1.250.2 2.450.6 3.600a1 1 0 0 1-.25 1z" /></svg>
                  Call now
                </a>
              </div>
            </div>
          </motion.article>
        ))}
      </div>
    </section>
  );
}
