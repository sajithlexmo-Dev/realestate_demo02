"use client";

import { useState } from "react";
import { money } from "@/lib/content";

export default function Repayments({ price }: { price: number }) {
  const [deposit, setDeposit] = useState(20);
  const [rate, setRate] = useState(6);
  const [years, setYears] = useState(30);
  const loan = price * (1 - deposit / 100);
  const r = rate / 1200;
  const monthly = (loan * r) / (1 - (1 + r) ** (-years * 12));

  return (
    <section className="repay">
      <div>
        <h2>Monthly repayments</h2>
        <p>An estimate only. Taxes, insurance and fees are not included.</p>
        <output>{money(monthly)}</output>
        <p>Borrowing {money(loan)}</p>
      </div>
      <div className="sliders">
        <label><span>Deposit <b>{deposit}% ({money(price - loan)})</b></span>
          <input type="range" min={5} max={60} step={5} value={deposit} onChange={(e) => setDeposit(+e.target.value)} /></label>
        <label><span>Interest rate <b>{rate}%</b></span>
          <input type="range" min={1} max={12} step={0.25} value={rate} onChange={(e) => setRate(+e.target.value)} /></label>
        <label><span>Loan length <b>{years} years</b></span>
          <input type="range" min={5} max={30} step={5} value={years} onChange={(e) => setYears(+e.target.value)} /></label>
      </div>
    </section>
  );
}
