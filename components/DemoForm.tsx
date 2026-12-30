"use client";

import { useState, type ReactNode } from "react";

/**
 * Validates in the browser and shows a confirmation, but sends nothing.
 * To go live, post `new FormData(e.currentTarget)` to your backend in onSubmit.
 */
export default function DemoForm({ button, done, children }: { button: string; done: string; children: ReactNode }) {
  const [finished, setFinished] = useState(false);

  if (finished)
    return (
      <div className="form-done" role="status">
        <h2>{done}</h2>
        <p>This is a demo form, so nothing was sent or saved.</p>
        <button className="btn" onClick={() => setFinished(false)}>Back to the form</button>
      </div>
    );

  return (
    <form className="form" onSubmit={(e) => { e.preventDefault(); setFinished(true); }}>
      {children}
      <button className="btn">{button}</button>
    </form>
  );
}
