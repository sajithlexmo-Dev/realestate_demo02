"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import { viewPhoto } from "@/lib/content";

export default function Closing() {
  const view = useRef<HTMLDivElement>(null);
  const still = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: view, offset: ["start end", "end 0.4"] });
  const scale = useTransform(scrollYProgress, [0.35, 1], [1, still ? 1 : 1.14]);

  return (
      <section className="closing" >
        <div className="closing-card">
          <h2>Ready to Make Your Dream <br />Property a Reality?</h2>
          <p>Explore a curated selection of properties that align with your vision and goals.</p>
          <Link className="btn" href="/properties">Get Started</Link>
        </div>
        <div className="view" ref={view}>
          <motion.div className="view-cut" style={{ scale }}>
            <Image src={viewPhoto} alt="A person in a straw hat, arms open, looking over a green bay" fill sizes="115vw" />
          </motion.div>
        </div>
      </section>
  );
}
