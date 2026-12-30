"use client";

import Image from "next/image";
import { useState, ViewTransition } from "react";

export default function Gallery({ slug, name, photos }: { slug: string; name: string; photos: string[] }) {
  const [shown, setShown] = useState(0);
  return (
    <div className="gallery">
      <ViewTransition name={`home-${slug}`} share="morph" default="none">
        <div className="gallery-main">
          {photos.map((src, i) => (
            <Image key={src} src={src} alt={i === shown ? `${name}, photo ${i + 1} of ${photos.length}` : ""} aria-hidden={i !== shown} data-shown={i === shown} fill preload={i === 0} sizes="(max-width: 800px) 95vw, 88vw" />
          ))}
        </div>
      </ViewTransition>
      <div className="thumbs">
        {photos.map((src, i) => (
          <button key={src} aria-label={`Show photo ${i + 1}`} aria-pressed={i === shown} onClick={() => setShown(i)}>
            <Image src={src} alt="" fill sizes="180px" />
          </button>
        ))}
      </div>
    </div>
  );
}
