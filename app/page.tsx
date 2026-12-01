"use client";

import { useState } from "react";
import { formatCents, splitBill } from "@/lib/split";
import { ThemeToggle } from "./theme-toggle";

const TIP_PRESETS = [0, 15, 18, 20, 25];

function toNumber(value: string): number {
  const n = parseFloat(value);
  return Number.isFinite(n) && n >= 0 ? n : 0;
}

export default function Home() {
  const [subtotal, setSubtotal] = useState("");
  const [tax, setTax] = useState("");
  const [tip, setTip] = useState("18");
  const [names, setNames] = useState<string[]>(["", ""]);

  const result = splitBill({
    subtotal: toNumber(subtotal),
    taxPercent: toNumber(tax),
    tipPercent: toNumber(tip),
    people: names.length,
  });

  const negativeInput = [subtotal, tax, tip].some((v) => parseFloat(v) < 0);

  function updateName(index: number, value: string) {
    setNames((prev) => prev.map((n, i) => (i === index ? value : n)));
  }

  function addPerson() {
    setNames((prev) => [...prev, ""]);
  }

  function removePerson(index: number) {
    setNames((prev) => (prev.length > 1 ? prev.filter((_, i) => i !== index) : prev));
  }

  function reset() {
    setSubtotal("");
    setTax("");
    setTip("18");
    setNames(["", ""]);
  }

  return (
    <main>
      <div className="header">
        <div>
          <h1>Bill Splitter</h1>
          <p className="subtitle">Enter the bill, pick a tip, and see what everyone owes.</p>
        </div>
        <ThemeToggle />
      </div>

      <section className="card">
        <h2>The bill</h2>
        <div className="field">
          <label htmlFor="subtotal">Subtotal (before tax and tip)</label>
          <div className="money">
            <span>$</span>
            <input
              id="subtotal"
              type="number"
              inputMode="decimal"
              min="0"
              step="0.01"
              placeholder="0.00"
              value={subtotal}
              onChange={(e) => setSubtotal(e.target.value)}
            />
          </div>
        </div>

        <div className="field">
          <label htmlFor="tax">Tax (%)</label>
          <input
            id="tax"
            type="number"
            inputMode="decimal"
            min="0"
            step="0.01"
            placeholder="0"
            value={tax}
            onChange={(e) => setTax(e.target.value)}
          />
        </div>

        <div className="field">
          <label htmlFor="tip">Tip (%)</label>
          <div className="chips">
            {TIP_PRESETS.map((p) => (
              <button
                key={p}
                type="button"
                className={toNumber(tip) === p && tip !== "" ? "active" : ""}
                onClick={() => setTip(String(p))}
              >
                {p}%
              </button>
            ))}
          </div>
          <input
            id="tip"
            type="number"
            inputMode="decimal"
            min="0"
            step="1"
            placeholder="Custom tip %"
            value={tip}
            onChange={(e) => setTip(e.target.value)}
          />
          <p className="hint">Tip is calculated on the subtotal, before tax.</p>
        </div>
        {negativeInput && <p className="error">Negative numbers are treated as 0.</p>}
      </section>

      <section className="card">
        <h2>People ({names.length})</h2>
        {names.map((name, i) => (
          <div className="person" key={i}>
            <input
              aria-label={`Person ${i + 1} name`}
              placeholder={`Person ${i + 1}`}
              value={name}
              onChange={(e) => updateName(i, e.target.value)}
            />
            <button
              type="button"
              className="link"
              onClick={() => removePerson(i)}
              disabled={names.length === 1}
              aria-label={`Remove person ${i + 1}`}
            >
              Remove
            </button>
          </div>
        ))}
        <button type="button" onClick={addPerson}>
          + Add person
        </button>
      </section>

      <section className="card">
        <h2>Summary</h2>
        <div className="summary-line">
          <span>Subtotal</span>
          <span>{formatCents(result.subtotalCents)}</span>
        </div>
        <div className="summary-line">
          <span>Tax</span>
          <span>{formatCents(result.taxCents)}</span>
        </div>
        <div className="summary-line">
          <span>Tip</span>
          <span>{formatCents(result.tipCents)}</span>
        </div>
        <div className="summary-line total">
          <span>Total</span>
          <span>{formatCents(result.totalCents)}</span>
        </div>
      </section>

      <section className="card">
        <h2>Each person pays</h2>
        <ul className="shares">
          {result.shares.map((cents, i) => (
            <li key={i}>
              <span>{names[i].trim() || `Person ${i + 1}`}</span>
              <strong>{formatCents(cents)}</strong>
            </li>
          ))}
        </ul>
        {new Set(result.shares).size > 1 && (
          <p className="hint">
            The total doesn&apos;t divide evenly, so some people pay one extra cent.
          </p>
        )}
      </section>

      <button type="button" className="primary" onClick={reset}>
        Start over
      </button>
    </main>
  );
}
