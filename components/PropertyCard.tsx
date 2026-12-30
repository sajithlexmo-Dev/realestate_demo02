"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState, ViewTransition, type RefObject } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import { money, type Listing } from "@/lib/content";

export default function PropertyCard({ listing: l, head }: { listing: Listing; head?: RefObject<HTMLDivElement | null> }) {
  const image = <Image src={l.image} alt={`${l.name}, ${l.style.toLowerCase()}`} fill sizes="(max-width: 800px) 90vw, 30vw" />;
  return (
    <li className="card">
      <div className="slot">
        {/* Shares its name with the details page, so the photo grows into place on click. */}
        <ViewTransition name={`home-${l.slug}`} share="morph" default="none">
          {head ? <DroppingPhoto head={head}>{image}</DroppingPhoto> : <div className="photo">{image}</div>}
        </ViewTransition>
      </div>
      <div className="card-main">
        <div>
          <h3><Link href={`/properties/${l.slug}`}>{l.name}</Link></h3>
          <p>{l.style}</p>
        </div>
        <strong>{money(l.price)}</strong>
      </div>
      <ul className="facts">
        <li>{l.area} m²</li>
        <li>{l.floors} {l.floors > 1 ? "floors" : "floor"}</li>
        <li>{l.beds} beds</li>
        <li>{l.baths} baths</li>
      </ul>
    </li>
  );
}

/** Starts as a small pill beside the section heading and drops into its card as you scroll. */
function DroppingPhoto({ head, children }: { head: RefObject<HTMLDivElement | null>; children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ rise: 0, pill: 0, full: 0 });
  const still = useReducedMotion();

  useEffect(() => {
    const measure = () => {
      const slot = ref.current?.parentElement?.getBoundingClientRect();
      const top = head.current?.getBoundingClientRect();
      if (!slot || !top) return;
      const wide = window.matchMedia("(min-width: 801px)").matches && !still;
      setSize({
        rise: wide ? top.top - slot.top : 0,
        pill: wide ? top.height : slot.height,
        full: slot.height,
      });
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(document.body);
    return () => observer.disconnect();
  }, [head, still]);

  const { scrollYProgress } = useScroll({ target: head, offset: ["start 0.82", "start 0.2"] });
  const y = useTransform(scrollYProgress, [0, 1], [size.rise, 0]);
  const height = useTransform(scrollYProgress, [0, 1], [size.pill, size.full]);

  return (
    <motion.div ref={ref} className="photo dropping" style={size.full ? { y, height } : undefined}>
      {children}
    </motion.div>
  );
}
