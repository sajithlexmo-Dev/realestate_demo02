"use client";

import { motion } from "motion/react";
import { stats } from "@/lib/content";

export default function Offer() {
  return (
    <section className="wrap offer" id="offer">
      <div className="head">
        <h2>See What we offer<br />and how it works</h2>
        <p>Each listing offers unique features, exceptional quality, and prime locations</p>
      </div>
      <div className="stat-cards">
        {stats.map((s) => (
          <motion.article key={s.label} className="stat" initial="low" whileInView="high" viewport={{ once: true, amount: 0.75 }}>
            <p>{s.label}</p>
            <strong>{s.value}</strong>
            <div className="bars" aria-hidden="true">
              {s.bars.map((h, i) => (
                <motion.i
                  key={i}
                  variants={{ low: { height: `${h * 0.08}%` }, high: { height: `${h}%` } }}
                  transition={{ duration: 1, delay: 0.15 + i * 0.025, ease: [0.5, 0, 0.1, 1] }}
                />
              ))}
            </div>
          </motion.article>
        ))}
      </div>
    </section>
  );
}
