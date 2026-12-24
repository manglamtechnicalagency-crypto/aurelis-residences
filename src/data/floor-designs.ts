// Architectural design signatures for conceptual residences; no inventory claims.
type FacadeStyle = "arcade" | "fins" | "loggia" | "gallery" | "pavilion";
type CeilingStyle = "ribbed" | "cove" | "coffer" | "halo" | "linear";
type Signature = readonly [
  FacadeStyle,
  CeilingStyle,
  number,
  number,
  number,
  string,
  string,
];
const designs: readonly Signature[] = [
  ["arcade", "ribbed", 1.1, 1.1, 3, "#c4a471", "#80694d"],
  ["fins", "linear", -0.7, 0.7, 5, "#718c99", "#54696c"],
  ["loggia", "coffer", 0.65, -0.25, 2, "#b96d43", "#985a41"],
  ["gallery", "halo", -1.15, 0.9, 4, "#b9b08d", "#77764c"],
  ["pavilion", "cove", 1.35, 1.7, 3, "#a2c9c7", "#52777c"],
  ["fins", "ribbed", -0.4, -0.4, 7, "#d8bd8b", "#a47c4a"],
  ["gallery", "linear", 0.8, 0.25, 3, "#9488af", "#554965"],
  ["arcade", "coffer", -1.2, 1, 4, "#b4b38c", "#706c40"],
  ["pavilion", "halo", 0.4, 0.65, 2, "#d4c7a8", "#a38d60"],
  ["loggia", "cove", -0.9, 1.9, 4, "#85b5bd", "#456b76"],
  ["gallery", "ribbed", 1.2, 0.4, 5, "#a58a64", "#685b46"],
  ["arcade", "linear", -0.35, 0.9, 5, "#dc986d", "#995a3e"],
  ["fins", "coffer", 0.75, 0.2, 9, "#8b7992", "#5e4b65"],
  ["pavilion", "halo", -1.1, 1.2, 3, "#c1d0ad", "#737b50"],
  ["gallery", "cove", 1.4, 1.8, 6, "#8eaea0", "#516957"],
  ["loggia", "ribbed", -0.5, 0.5, 3, "#d39a73", "#a86345"],
  ["arcade", "coffer", 0.3, 1.4, 6, "#d8b98c", "#ac8556"],
  ["gallery", "linear", -1.3, 1.65, 4, "#a9d2d1", "#527b86"],
  ["fins", "halo", 1.2, 1.05, 11, "#c69560", "#82563a"],
  ["pavilion", "coffer", 0, 2.1, 4, "#d6b486", "#67536d"],
];
export function signature(floor: number) {
  const [facade, ceiling, offset, terrace, bays, metal, stone] =
    designs[floor - 1] ?? designs[0];
  return { facade, ceiling, offset, terrace, bays, metal, stone };
}
