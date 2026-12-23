// A cut splits the remaining span in metres, measured from the left or rear.
// The last bay takes the balance. These sections drive both the 3D model
// and the miniatures in the residence selector.
type Space =
  "living" | "dining" | "kitchen" | "master" | "wardrobe" | "bath" | "guest";
type Section =
  Space | { axis: "x" | "z"; size: number; first: Section; rest: Section };
const x = (size: number, first: Section, rest: Section): Section => ({
  axis: "x",
  size,
  first,
  rest,
});
const z = (size: number, first: Section, rest: Section): Section => ({
  axis: "z",
  size,
  first,
  rest,
});
const L = "living",
  D = "dining",
  K = "kitchen",
  M = "master",
  W = "wardrobe",
  B = "bath",
  G = "guest";
export const order = [L, D, K, M, W, B, G] as const;
export const palettes = {
  juniper: ["#79503a", "#445f51", "#e7d8be", "#b9ae91", "#f1e6d6"],
  tide: ["#59423a", "#2c5867", "#d2e1db", "#97aeb2", "#e3eced"],
  sienna: ["#88452e", "#ab5436", "#f5d8ba", "#d4a27e", "#fff1dd"],
  dune: ["#a07048", "#b08748", "#fff1dc", "#dacabc", "#f8efdf"],
  ink: ["#402f2b", "#42405d", "#d8c6b8", "#96858b", "#ebe4df"],
  olive: ["#64432f", "#717444", "#e2c9a4", "#c4b596", "#fbefd5"],
};
type Scheme = [
  name: string,
  width: number,
  terrace: number,
  palette: keyof typeof palettes,
  feature: "arcade" | "screens" | "gallery" | "island",
  guest: "bed" | "study" | "library" | "salon",
  garden: "grove" | "sunbeds" | "bistro" | "pool",
  plan: Section,
];
// Wing widths and the depths of the private rooms change independently.
// Longitudinal, transverse and stepped plans share the same tower envelope.
const designs: Scheme[] = [
  [
    "Garden Court",
    18,
    3,
    "juniper",
    "arcade",
    "bed",
    "grove",
    x(7, z(6.5, M, L), z(5.5, x(3, W, x(3, B, G)), x(5.5, D, K))),
  ],
  [
    "Marina Loft",
    18,
    2,
    "tide",
    "island",
    "study",
    "bistro",
    x(5, z(5, G, K), x(6, z(3.5, x(3, B, W), D), z(6, M, L))),
  ],
  [
    "Clay House",
    19,
    2,
    "sienna",
    "screens",
    "bed",
    "sunbeds",
    z(6, x(3, B, x(6, G, x(3, W, M))), x(6, K, x(7.5, L, D))),
  ],
  [
    "Palm Gallery",
    18,
    2.5,
    "olive",
    "gallery",
    "library",
    "grove",
    x(3.5, z(6, B, W), x(6, z(5, K, D), z(5.5, x(5, M, G), L))),
  ],
  [
    "Tidal Pavilion",
    19,
    3.5,
    "tide",
    "arcade",
    "bed",
    "pool",
    x(6, z(5.5, G, D), x(7, z(5, x(3, W, B), L), z(6.5, M, K))),
  ],
  [
    "Dune Studio",
    18,
    2,
    "dune",
    "screens",
    "study",
    "bistro",
    x(6, z(5.5, M, K), z(6.5, x(3, W, x(6, G, B)), x(7, L, D))),
  ],
  [
    "Indigo Suite",
    19,
    2.5,
    "ink",
    "gallery",
    "bed",
    "sunbeds",
    x(6, z(6, K, M), x(7, z(6, L, x(3.5, B, W)), z(6.5, D, G))),
  ],
  [
    "Olive Loggia",
    19,
    3,
    "olive",
    "arcade",
    "library",
    "grove",
    z(5.5, x(6, G, x(3, B, x(7, M, W))), x(6, D, x(5, K, L))),
  ],
  [
    "Pearl Atrium",
    18,
    2.5,
    "dune",
    "island",
    "bed",
    "sunbeds",
    x(6.5, z(5, M, L), x(5.5, z(6.5, K, x(2.75, W, B)), z(6, D, G))),
  ],
  [
    "Azure Court",
    19,
    3.5,
    "tide",
    "screens",
    "study",
    "pool",
    x(6, z(6, M, D), x(9.5, z(5.5, x(4, G, K), L), z(5, W, B))),
  ],
  [
    "Cedar House",
    18,
    2.5,
    "juniper",
    "gallery",
    "bed",
    "bistro",
    x(6, z(6, G, L), x(6, z(5.5, x(3, B, W), K), z(6.5, M, D))),
  ],
  [
    "Sunset Arcade",
    19,
    3,
    "sienna",
    "arcade",
    "bed",
    "grove",
    x(7.5, z(6.5, M, L), x(5.5, z(5, x(2.75, B, W), D), z(5.5, G, K))),
  ],
  [
    "Ink Library",
    20,
    2.5,
    "ink",
    "screens",
    "library",
    "bistro",
    x(3.5, z(6.5, W, B), x(10, z(6.5, L, x(5, D, K)), z(5, G, M))),
  ],
  [
    "Seagrass Villa",
    19,
    3,
    "olive",
    "island",
    "bed",
    "sunbeds",
    z(6.5, x(6, D, x(7.5, L, K)), x(6.5, M, x(3, W, x(6, G, B)))),
  ],
  [
    "Lagoon Loft",
    20,
    3.5,
    "juniper",
    "gallery",
    "study",
    "pool",
    x(6.5, z(6, K, G), x(7.5, z(6.5, L, M), z(6, D, x(3, B, W)))),
  ],
  [
    "Coral Veranda",
    19,
    2.5,
    "sienna",
    "screens",
    "bed",
    "bistro",
    x(6.5, z(6.5, D, G), x(6.5, z(6, L, M), z(4.5, x(3, W, B), K))),
  ],
  [
    "Horizon House",
    20,
    3,
    "dune",
    "arcade",
    "library",
    "grove",
    x(8, z(5.5, x(4, G, B), L), x(6, z(6.5, M, D), z(5, W, K))),
  ],
  [
    "Azure Gallery",
    21,
    3.5,
    "tide",
    "gallery",
    "bed",
    "pool",
    x(7, z(6.5, M, K), x(8, z(5.5, x(4, W, B), L), z(6, G, D))),
  ],
  [
    "Amber Pavilion",
    21,
    3,
    "sienna",
    "screens",
    "bed",
    "sunbeds",
    x(7, z(6.5, L, G), x(6, z(5, x(3, W, B), D), z(6.5, K, M))),
  ],
  [
    "The Crown",
    22,
    4,
    "ink",
    "arcade",
    "salon",
    "pool",
    x(8.5, z(5.5, M, L), x(7.5, z(6.5, x(3.5, W, B), D), z(6, G, K))),
  ],
];

type Rect = { x: number; z: number; width: number; depth: number };
type Bay = Rect & { key: Space };
export type Opening = { x: number; z: number; yaw: number };
function subdivide(
  section: Section,
  left: number,
  back: number,
  width: number,
  depth: number,
  result: Bay[],
) {
  if (typeof section === "string") {
    result.push({
      key: section,
      x: left + width / 2,
      z: back + depth / 2,
      width,
      depth,
    });
    return;
  }
  const { axis, size, first, rest } = section;
  if (axis === "x") {
    subdivide(first, left, back, size, depth, result);
    subdivide(rest, left + size, back, width - size, depth, result);
  } else {
    subdivide(first, left, back, width, size, result);
    subdivide(rest, left, back + size, width, depth - size, result);
  }
}
export const privateSpace = (key: string) =>
  ["master", "guest", "wardrobe", "bath"].includes(key);
export function joint(a: Rect, b: Rect) {
  const dx = b.x - a.x,
    dz = b.z - a.z;
  const vertical = Math.abs(dx) === (a.width + b.width) / 2;
  if (!vertical && Math.abs(dz) !== (a.depth + b.depth) / 2) return;
  const lo = vertical
    ? Math.max(a.z - a.depth / 2, b.z - b.depth / 2)
    : Math.max(a.x - a.width / 2, b.x - b.width / 2);
  const hi = vertical
    ? Math.min(a.z + a.depth / 2, b.z + b.depth / 2)
    : Math.min(a.x + a.width / 2, b.x + b.width / 2);
  if (hi <= lo) return;
  const mid = (lo + hi) / 2;
  return {
    x: vertical ? a.x + (Math.sign(dx) * a.width) / 2 : mid,
    z: vertical ? mid : a.z + (Math.sign(dz) * a.depth) / 2,
    length: hi - lo,
    yaw: vertical ? (Math.sign(dx) * Math.PI) / 2 : dz > 0 ? 0 : Math.PI,
  };
}
function residence(
  [name, width, terrace, palette, feature, guest, garden, section]: Scheme,
  index: number,
) {
  const w = width / 2,
    pent = index === 19;
  const bays: Bay[] = [];
  subdivide(section, -w, -7, width, 12, bays);
  const roundTable = feature === "arcade" || feature === "island";
  const names = [
    pent ? "Grand salon" : "Living room",
    "Dining room",
    "Kitchen",
    "Master suite",
    "Walk-in wardrobe",
    pent ? "Private spa" : "Bathroom",
    {
      study: "Design studio",
      library: "Private library",
      bed: "Guest bedroom",
      salon: "Penthouse lounge",
    }[guest],
  ];
  const description = [
    {
      arcade: "A curved sofa beneath a sculpted arch.",
      screens: "A slatted oak screen frames the seating area.",
      gallery: "An art wall and a pair of lounge chairs.",
      island: "A sculpted coffee table anchors the open lounge.",
    }[feature],
    roundTable
      ? "A circular dining table lit by a suspended halo."
      : "Six places around a stone table under pendant lights.",
    feature === "screens"
      ? "An open breakfast bar with ribbed timber fronts."
      : "A marble island and fitted cabinetry.",
    "A king bed and upholstered bench with pendant lighting.",
    "Open shelves with integrated lighting.",
    pent
      ? "A soaking pool framed by fluted stone."
      : "A freestanding bath and stone vanity.",
    {
      study: "A writing desk and a wall of material samples.",
      library: "A reading chair beside floor-to-ceiling bookshelves.",
      bed: "A guest suite with a padded headboard.",
      salon: "A second lounge for evening entertaining.",
    }[guest],
  ];
  const inside = order.map((key, i) => {
    const a = bays.find((b) => b.key === key)!;
    // Face each private room toward its longest shared edge with a public space.
    const edge = bays
      .filter((b) => !privateSpace(b.key) && b !== a)
      .flatMap((b) => joint(a, b) ?? [])
      .sort((a, b) => b.length - a.length)[0];
    const door = privateSpace(key) ? edge : undefined;
    if (privateSpace(key) && (!door || door.length < 1.6))
      throw Error("Missing entrance in " + name + " / " + key);
    const kitchenYaw =
      a.x + a.width / 2 === w
        ? 0
        : a.x - a.width / 2 === -w
          ? Math.PI
          : a.z - a.depth / 2 === -7
            ? Math.PI / 2
            : -Math.PI / 2;
    const yaw =
      door?.yaw ??
      (key === K
        ? kitchenYaw
        : key === D && a.depth > a.width
          ? Math.PI / 2
          : a.z - a.depth / 2 === -7
            ? Math.PI
            : 0);
    const side = Math.abs(yaw) === Math.PI / 2;
    const span = side ? a.depth : a.width,
      run = side ? a.width : a.depth;
    const sx = [0.14, -0.24, -0.32, -0.16, 0.09, -0.04, 0.13][i] * span;
    const sz = [0.425, 0.422, 0.424, 0.442, 0.37, 0.4, 0.421][i] * run;
    return {
      ...a,
      door,
      yaw,
      span,
      run,
      name: names[i],
      info: description[i],
      area: a.width * a.depth,
      eyeX: a.x + sx * Math.cos(yaw) + sz * Math.sin(yaw),
      eyeZ: a.z + sz * Math.cos(yaw) - sx * Math.sin(yaw),
      look:
        yaw + Math.atan2(sx, sz) + [0.08, -0.03, -0.11, 0, 0.07, 0.03, 0][i],
    };
  });
  const exterior = {
    key: "terrace" as const,
    door: undefined,
    yaw: Math.PI,
    span: width,
    run: terrace,
    x: 0,
    z: 5 + terrace / 2,
    width,
    depth: terrace,
    area: width * terrace,
    eyeX: 0,
    eyeZ: 5.32,
    look: Math.PI + 1.06,
    name: pent
      ? "Outdoor terrace"
      : garden === "pool"
        ? "Plunge terrace"
        : "Private balcony",
    info: {
      pool: "A private plunge pool above the marina.",
      grove: "A planted deck with shaded seating.",
      sunbeds: "Twin sunbeds facing the harbour.",
      bistro: "A breakfast table with a harbour view.",
    }[garden],
  };
  return {
    name,
    w,
    pent,
    premium: index >= 16,
    feature,
    guest,
    garden,
    terrace,
    roundTable,
    palette,
    bedrooms: guest === "bed" ? 2 : 1,
    area: width * (12 + terrace),
    rooms: [...inside, exterior],
  };
}
export const residences = designs.map(residence);
export type Residence = (typeof residences)[number];
export type Room = Residence["rooms"][number];
