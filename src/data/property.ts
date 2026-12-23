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
  const pent = f === 20,
    premium = f >= 17;
  const w = pent ? 11 : premium ? 10 : 9,
    split = pent ? 2 : 0;
  const rooms = [
    {
      name: pent ? "Grand salon" : "Living room",
      x: -4,
      z: 2,
      yaw: 0,
      area: pent ? 54 : 42,
      info: "A curved seating group framed by floor-to-ceiling glass.",
    },
    {
      name: "Dining room",
      x: split + 2,
      z: 2,
      yaw: 0,
      area: 24,
      info: "A stone dining table under a trio of pendant lights.",
    },
    {
      name: "Kitchen",
      x: w - 2,
      z: 1,
      yaw: 2.9,
      area: 18,
      info: "Walnut cabinetry and a marble preparation island.",
    },
    {
      name: "Master suite",
      x: -(w + 3) / 2,
      z: -3.6,
      yaw: 3.14,
      area: 6 * (w - 3),
      info: "A king bed with integrated bedside lighting.",
    },
    {
      name: "Walk-in wardrobe",
      x: -1.6,
      z: -4,
      yaw: 3.14,
      area: 16,
      info: "Full-height, open walnut shelving.",
    },
    {
      name: pent ? "Private spa" : "Bathroom",
      x: 1.6,
      z: -4,
      yaw: 3.14,
      area: 16,
      info: pent
        ? "A private jacuzzi and a stone vanity."
        : "A sculptural bath and stone vanity.",
    },
    {
      name: pent ? "Penthouse lounge" : "Guest bedroom",
      x: (w + 3) / 2,
      z: -3.6,
      yaw: 3.14,
      area: 6 * (w - 3),
      info: pent
        ? "An intimate second lounge for evening entertaining."
        : "A quiet guest suite with a padded headboard.",
    },
    {
      name: pent ? "Outdoor terrace" : "Private balcony",
      x: 0,
      z: 6.4,
      yaw: 0,
      area: w * (pent ? 6 : 4),
      info: "An open-air retreat above the marina.",
    },
  ];
  return {
    rooms,
    w,
    pent,
    premium,
    type: types[pent ? 2 : premium ? 1 : 0],
    area: 2 * w * (pent ? 15 : 14),
  };
}
export const assets: {
  floor?: string;
  plans: Partial<Record<(typeof types)[number], string>>;
  panoramas: Record<string, string>;
  hdr?: string;
} = { plans: {}, panoramas: {} };
