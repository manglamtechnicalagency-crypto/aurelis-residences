import { residences } from "./residences";
export const property = {
  name: "Aurelis",
  suffix: "Residences",
  location: "Dubai Harbour, UAE",
  agency: "Manglam Technical Agency",
  url: "https://manglamtechnicalagency.com",
  site:
    process.env.NEXT_PUBLIC_SITE_URL || "https://aurelis-residences.pages.dev",
  brand: "Aurelis Residences",
};
export const times = [
  "Sunrise",
  "Morning",
  "Midday",
  "Golden hour",
  "Sunset",
  "Blue hour",
  "Night",
];
export const amenities = [
  ["Main entrance", "A sheltered arrival court beside the reflecting pools."],
  ["Reception lobby", "A double-height welcome with a walnut reception desk."],
  ["Porte-cochère", "A bronze-lined canopy above the private drop-off."],
  ["Garden", "Shaded paths and a quiet courtyard beneath the trees."],
  ["Swimming pool", "A garden pool with a sun deck and loungers."],
  [
    "Wellness center",
    "A private studio for stretching and low-impact training.",
  ],
  ["Rooftop lounge", "An open-air terrace with panoramic harbour views."],
];
export const types = [
  "Luxury residence",
  "Premium residence",
  "Signature penthouse",
] as const;
export const rooftopLevel = 21;
export const floors = Array.from({ length: 20 }, (_, i) => 20 - i);
export function layout(f: number) {
  const home = residences[f - 1] ?? residences[0];
  return { ...home, type: types[home.pent ? 2 : home.premium ? 1 : 0] };
}
export const assets: {
  floor?: string;
  plans: Partial<Record<(typeof types)[number], string>>;
  panoramas: Record<string, string>;
  hdr?: string;
} = { plans: {}, panoramas: {} };
