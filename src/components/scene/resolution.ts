// The canvas and the offscreen target must agree on their pixel budget.
// Use the long side to distinguish a laptop from a high-density phone.
export function renderRatio(width: number, height: number) {
  const compact = Math.max(width, height) <= 1024;
  const budget = compact ? 2_300_000 : 4_150_000;
  return Math.min(
    compact ? 2.5 : 2,
    Math.sqrt(budget / Math.max(1, width * height)),
  );
}
