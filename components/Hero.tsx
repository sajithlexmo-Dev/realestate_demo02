"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { motion } from "motion/react";
import Nav from "./Nav";
import { heroPhoto, heroPhotoBlurred, listings, numbers } from "@/lib/content";

const ease = [0.22, 0.8, 0.2, 1] as const;
const DURATION = 1.7;

// The photo is drawn twice with identical motion: the full scene behind the
// headline, and the cut-out tower in front of it.
const settle = {
  initial: { scale: 1.16 },
  animate: { scale: 1 },
  transition: { duration: DURATION + 0.3, ease },
};

const fade = (delay: number) => ({
  initial: { opacity: 0 },
  animate: { opacity: 1 },
  transition: { duration: 0.9, delay },
});

export default function Hero() {
  const tour = useRef<HTMLDialogElement>(null);
  const [touring, setTouring] = useState(false);

  return (
    <section className="hero" id="home">
      <motion.div className="stage scene" {...settle}>
        <Image className="mirror" src={heroPhoto} alt="" fill priority sizes="130vw" />
        <Image src={heroPhoto} alt="Apartment tower above autumn trees at sunset" fill priority sizes="130vw" />
      </motion.div>
      <div className="hero-haze" />

      <motion.h1
        className="hero-title"
        initial={{ y: "42%" }}
        animate={{ y: 0 }}
        transition={{ duration: DURATION, ease }}
      >
        <motion.span className="build" {...fade(0.35)}>Build Your </motion.span>
        <span className="future">
          <span className="future-glass" style={{ backgroundImage: `url("${heroPhotoBlurred}")` }}>Future</span>
          <motion.span
            className="future-solid"
            aria-hidden="true"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1.3, delay: 0.35, ease: "easeInOut" }}
          >
            Future
          </motion.span>
        </span>
      </motion.h1>

      <motion.div className="stage tower" aria-hidden="true" {...settle}>
        <Image src={heroPhoto} alt="" fill priority sizes="130vw" />
      </motion.div>
      <div className="hero-floor" />

      <Nav active="/" intro />

      <motion.p className="hero-copy" {...fade(0.5)}>
        Find your dream home with our wide range of properties. Whether you&rsquo;re looking for a modern
        apartment or a spacious house, we have the perfect property for you.
      </motion.p>

      <motion.dl className="hero-stats" {...fade(0.8)}>
        {numbers.map(([n, l]) => (
          <div key={l}><dt>{l}</dt><dd>{n}</dd></div>
        ))}
      </motion.dl>

      <motion.div className="hero-tour" {...fade(0.7)}>
        <button aria-label="Play property tour" onClick={() => { setTouring(true); tour.current?.showModal(); }}>
          <Image src={listings[3].image} alt="" fill sizes="160px" />
          <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10" /><path d="M10 8.3v7.4l6-3.7z" /></svg>
        </button>
        <p>One Property<br />at a Time.</p>
      </motion.div>

      <dialog ref={tour} className="tour" aria-label="Property tour" onClose={() => setTouring(false)} onClick={(e) => e.target === e.currentTarget && tour.current?.close()}>
        {touring && listings.map((l, i) => (
          <figure key={l.name} style={{ animationDelay: `${i * 4}s` }}>
            <Image src={l.image} alt={l.name} fill sizes="90vw" />
            <figcaption>{l.name}</figcaption>
          </figure>
        ))}
        <button className="btn" onClick={() => tour.current?.close()}>Close tour</button>
      </dialog>
    </section>
  );
}
