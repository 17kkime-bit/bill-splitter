export type SplitInput = {
  subtotal: number;
  taxPercent: number;
  tipPercent: number;
  people: number;
};

export type SplitResult = {
  subtotalCents: number;
  taxCents: number;
  tipCents: number;
  totalCents: number;
  shares: number[]; // cents per person, sums exactly to totalCents
};

/** Splits a bill in whole cents so the shares always add up to the total. */
export function splitBill({ subtotal, taxPercent, tipPercent, people }: SplitInput): SplitResult {
  const subtotalCents = Math.round(subtotal * 100);
  const taxCents = Math.round((subtotalCents * taxPercent) / 100);
  // Tip is calculated on the pre-tax subtotal, which is the common convention.
  const tipCents = Math.round((subtotalCents * tipPercent) / 100);
  const totalCents = subtotalCents + taxCents + tipCents;

  const count = Math.max(1, Math.floor(people));
  const base = Math.floor(totalCents / count);
  const remainder = totalCents - base * count;
  // The first `remainder` people pay one extra cent.
  const shares = Array.from({ length: count }, (_, i) => base + (i < remainder ? 1 : 0));

  return { subtotalCents, taxCents, tipCents, totalCents, shares };
}

export function formatCents(cents: number): string {
  return (cents / 100).toLocaleString("en-US", { style: "currency", currency: "USD" });
}
