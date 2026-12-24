import type { model } from "./model";

type Kit = ReturnType<typeof model>;
const stone = "#d0bea5",
  trim = "#ede2cf",
  frame = "#433e36",
  paving = "#b7a997",
  lamp = "#ffdfa0";
const asphalt = "#48494b";
export const neighbours = [
  { x: -67, z: -15, floors: 11, curved: false },
  { x: 21, z: -63, floors: 14, curved: true },
];

// The podium and two neighbours share one instancing pass with the amenities.
// All coordinates are metres from the centre of the main lobby, +Z faces entry.
export function district(kit: Kit) {
  const { add, rand, plant, border, contact } = kit;
  const sides = [-1, 1];
  // Retaining wall, coping, footpaths and the planted central parcel.
  add("#797266", 0, -1.67, -10, 183, 2.35, 156);
  add(paving, 0, -0.355, -10, 182, 0.28, 155);
  add("#76805a", 0, -0.188, 0, 78, 0.11, 56, "stone", "slab");
  add(trim, 0, -0.15, 0, 66, 0.14, 49, "stone", "slab");
  add("#77845a", 0, -0.18, -63, 168, 0.1, 36, "stone", "slab");

  function palm(x: number, z: number, h: number) {
    const y = -0.225;
    contact(x, y + 0.03, z, 5.5, 5.5);
    add("#876448", x, y + h * 0.5, z, 0.32, h, 0.32, "stone", "spindle");
    add("#68462c", x, y + h - 0.45, z, 0.62, 1, 0.62, "stone", "spindle");
    for (let j = 0; j < 16; j++) {
      const l = h * (0.36 + rand() * 0.115);
      add(
        ["#42512c", "#6c7736", "#3b582e", "#859046"][j % 4],
        x,
        h + y,
        z,
        l,
        l * 0.88,
        l,
        "plaster",
        "frond",
        j * 2.4 + h,
        j * 0.069 - 0.36,
      );
    }
  }
  function post(x: number, z: number, dir: number) {
    add(frame, x, 2.59, z, 0.124, 5.65, 0.124, "brass", "spindle");
    add(frame, x, 5.39, z + 0.5 * dir, 0.26, 0.14, 1.25, "brass");
    add(lamp, x, 5.306, z + 0.83 * dir, 0.22, 0.055, 0.52, "light");
  }
  // Two through streets, four-way intersections and marked crossings.
  for (const s of sides) {
    const z = s * 36;
    add(asphalt, 0, -0.21, z, 176, 0.1, 12);
    add(asphalt, s * 85, -0.21, 0, 6, 0.1, 60);
    for (let i = -3; i <= 3; i++)
      add("#d9cbb6", s * 85, -0.143, i * 8, 0.114, 0.02, 4);
    for (const k of sides) {
      add(stone, s * 88.16, -0.11, k * 18, 0.32, 0.22, 36);
      add(stone, s * 81.84, -0.11, k * 18, 0.32, 0.22, 36);
    }
    add(asphalt, 46 * s, -0.215, 0, 10, 0.1, 61);
    for (const k of sides) {
      add(stone, 46 * s + k * 5.19, -0.112, 0, 0.38, 0.22, 59.9);
      for (let j = -2; j <= 2; j++)
        add("#d4cfc0", 46 * s + 1.72 * k, -0.146, j * 9, 0.1, 0.018, 4.4);
      const center =
        s === 1 && k === -1
          ? [
              [-23.7, 33.6],
              [23.7, 33.6],
            ]
          : [[0, 81]];
      const outer = s === k ? 88 : 81.68;
      const width = outer - 51.3;
      for (const [x, w] of [
        [-(outer - width / 2), width],
        ...center,
        [outer - width / 2, width],
      ]) {
        add(stone, x, -0.136, z + k * 6.15, w, 0.19, 0.32);
        add("#c9b798", x, -0.143, z + k * 5.46, w, 0.023, 0.103);
      }
    }
    for (let i = -9; i <= 9; i++) {
      const x = i * 8.5;
      if (Math.abs(Math.abs(x) - 46) < 7 || (s === 1 && i === 0)) continue;
      add("#e7dbc5", x, -0.137, z, 4, 0.019, 0.15);
    }
    for (const x of [-37.5, 37.5]) {
      for (let i = -5; i <= 5; i++)
        add("#d4caba", x, -0.139, z + i * 0.91, 2.7, 0.02, 0.42);
    }
    for (let i = -3; i <= 3; i++) {
      if (s < 0 || i !== 0) {
        palm(i * 10, s * 27, 6.2 + rand() * 2);
        border(i * 10 + 2.45, -0.126, s * 26, 4.45, 0.92);
        border(i * 10 - 2.45, -0.126, s * 26, 4.45, 0.92);
      }
    }
    for (let k = -4; k <= 4; k++) {
      if (k !== 0 || s === -1) post(k * 18, s * 29, -s);
      post(k * 18 + 5, s * 43, -s);
    }
    for (let j = -4; j <= 4; j++) {
      plant(s * (35.7 + rand()), -0.14, j * 5.3, 3.15 + rand() * 2.3, true);
      contact(s * 36, -0.13, j * 5.3, 10, 9);
      add(stone, s * 32.9, 0.1, j * 5.3, 0.36, 0.55, 5.3);
      border(s * 33.35, -0.12, j * 5.3, 6, 1.62, Math.PI / 2);
      if (j % 2 === 0) palm(s * 39.1, j * 5.3, 7 + rand());
    }
    // Align the drop-off aisle with the canopy and keep the walkway clear.
    add(paving, s * 3.45, -0.092, 27.3, 6.9, 0.17, 7.1);
    add(stone, s * 7.04, 0.15, 26.55, 0.38, 0.58, 5.2);
    add(frame, s * 6.8, 1, 26, 0.17, 2.2, 0.17, "brass");
    add(lamp, s * 6.8, 2.16, 26, 0.19, 0.35, 0.19, "light");
    for (let i = 0; i < 7; i++)
      add(trim, s * 3.4, 0.004, 24.4 + i * 0.94, 6.72, 0.025, 0.045);
    for (let j = -5; j <= 5; j++) {
      const x = j * 14.4;
      palm(x, s > 0 ? 50 : -83, 6.7 + rand() * 2.25);
      if (s > 0) {
        add("#6c7851", x, -0.15, 55, 13.98, 0.14, 12, "stone", "slab");
        for (let k = -1; k <= 1; k++)
          plant(x + k * 4, -0.13, 55 + rand() * 3, 2.25 + rand() * 2.6, true);
      }
    }
    add(stone, 0, -0.13, s > 0 ? 66.6 : -86.6, 182, 0.25, 0.62);
    add(stone, s * 90.32, -0.13, -10, 0.55, 0.25, 153);
    for (let j = -7; j <= 6; j++) {
      const z = j * 9.6 - 7;
      if (Math.abs(Math.abs(z) - 36) > 7) {
        palm(s * 89, z, 6.9 + rand() * 2);
        if (Math.abs(z) > 44) plant(s * 81, -0.22, z, 2.3 + rand() * 2.9, true);
      }
    }
    // Small quay lights at the promenade edge.
    for (let j = -14; j <= 14; j++) {
      add(frame, j * 6, 0.14, s > 0 ? 65 : -85, 0.18, 0.72, 0.18, "brass");
      add(lamp, j * 6, 0.55, s > 0 ? 65 : -85, 0.19, 0.17, 0.19, "light");
    }
  }
  // Floating pontoons run below the retaining wall. Keep their decks just
  // above the harbour surface, with fingers between the moored launches.
  for (const s of sides) {
    const edge = s === 1 ? 67 : -87;
    for (const x of [-55, 0, 55]) {
      add("#77634d", x, -1.85, edge + s * 15, 2.8, 0.83, 31, "walnut");
      add(
        paving,
        x,
        -0.98,
        edge + s * 4,
        2.1,
        0.22,
        9,
        "stone",
        "box",
        0,
        0,
        0.179 * s,
      );
      for (let j = 0; j < 4; j++) {
        const z = edge + s * (9 + j * 7);
        add("#96765b", x, -1.85, z, 27, 0.74, 1.15, "walnut");
        for (const k of sides) {
          add(
            frame,
            x + 13 * k,
            -1.43,
            z,
            0.29,
            1.94,
            0.29,
            "brass",
            "spindle",
          );
          add(lamp, x + 13 * k, -0.46, z, 0.3, 0.11, 0.3, "light");
          if (j === 3 || rand() < 0.25) continue;
          const u = x + k * 7.55,
            v = z + s * 3.4;
          add(trim, u, -1.55, v, 10.8, 1.39, 3.63, "plaster", "slab");
          add("#926444", u, -0.83, v, 9.8, 0.14, 3, "walnut", "slab");
          add(
            "#324754",
            u + k * 0.24,
            -0.31,
            v,
            6.37,
            0.99,
            2.93,
            "plaster",
            "slab",
          );
          add(trim, u, 0.26, v, 6.7, 0.23, 3.18, "plaster", "slab");
          add(trim, u - k * 0.89, 0.65, v, 2.97, 0.6, 2.07, "plaster", "slab");
          add(frame, u, 1.64, v, 0.062, 1.42, 0.062, "brass");
        }
      }
    }
  }
  // Secondary garden plots frame the driveways.
  for (const [x, z, w, d] of [
    [65, 0, 26, 54],
    [-65, 13, 26, 25],
    [-34, -63, 87, 30],
    [61, -63, 32, 31],
  ]) {
    add("#657446", x, -0.112, z, w, 0.078, d, "stone", "slab");
    for (let i = 0; i < Math.ceil((w * d) / 54); i++) {
      const a = x + (rand() - 0.5) * (w - 4),
        b = z + (rand() - 0.5) * (d - 4);
      plant(a, -0.1, b, 2.55 + rand() * 3.5, true);
      contact(a, -0.07, b, 8.5, 8.5);
    }
  }
  for (const site of neighbours) neighbour(kit, site);
  // Parked and passing cars give the street a human scale.
  for (const [x, z, color] of [
    [-57, 38.7, trim],
    [-23, 33.2, "#384657"],
    [13, 38.8, "#eae6dc"],
    [29, 33.1, "#6b3833"],
    [61, 38.8, "#293034"],
    [-10, -33.4, "#e0d8cc"],
    [4, -38.65, "#35404b"],
    [30, -33.4, trim],
    [-69, -38.6, trim],
  ] as const) {
    const side = z - Math.sign(z) * 36 > 0 ? 1 : -1;
    contact(x, -0.15, z, 6, 2.8);
    add(color, x, 0.42, z, 4.5, 0.81, 1.86, "plaster", "soft");
    add(
      "#27323a",
      x - 0.18 * side,
      0.92,
      z,
      2.74,
      0.67,
      1.68,
      "plaster",
      "soft",
    );
    add(color, x - 0.27 * side, 1.26, z, 2.02, 0.12, 1.57, "plaster", "soft");
    for (const k of sides) {
      add(
        lamp,
        x + side * 2.246,
        0.525,
        z + k * 0.55,
        0.042,
        0.11,
        0.44,
        "light",
      );
      for (const j of sides)
        add(
          "#191b1a",
          x + j * 1.39,
          0.203,
          z + k * 0.86,
          0.727,
          0.284,
          0.727,
          "plaster",
          "spindle",
          0,
          0,
          Math.PI / 2,
        );
    }
  }
}

function neighbour(
  { add, plant, rand, contact }: Kit,
  { x, z, floors, curved }: (typeof neighbours)[number],
) {
  const shape = curved ? "slab" : "box";
  const palette = curved ? "#dfd9cc" : "#a89782";
  const glass = curved ? "#779197" : "#4c6976";
  const step = 3.38;
  const roof = 4 + step * floors;
  contact(x, -0.124, z, 42, 39);
  add(stone, x, 0.045, z, 29.8, 0.56, 26.8, "stone", shape);
  add("#453d34", x, 2, z, 20, 4, 15, "window");
  add(palette, x, 3.96, z, 28.2, 0.6, 23, "stone", shape);
  add("#323734", x, roof / 2 + 2, z, 20.95, roof - 4, 14.95);
  for (let i = 0; i < floors; i++) {
    const y = 4 + i * step;
    const deep = i % 4 === 3;
    add(
      palette,
      x,
      y,
      z,
      curved ? (deep ? 27 : 25.6) : 22.6,
      curved ? 0.42 : 0.25,
      curved ? (deep ? 22 : 20) : 16.9,
      "stone",
      shape,
    );
    for (const side of [-1, 1]) {
      for (const k of [-1, 1]) {
        add(
          glass,
          x + k * 5.25,
          y + 1.73,
          z + side * 7.51,
          10.5,
          3.26,
          1,
          "window",
          "pane",
          side < 0 ? Math.PI : 0,
        );
        add(
          glass,
          x + side * 10.51,
          y + 1.73,
          z + k * 3.75,
          7.5,
          3.26,
          1,
          "window",
          "pane",
          (side * Math.PI) / 2,
        );
      }
      if (curved) {
        const rail = z + side * (deep ? 10.63 : 9.69);
        add("#304950", x, y + 0.8, rail, 20, 1.22, 0.085, "rail");
        add(frame, x, y + 1.435, rail, 20, 0.067, 0.099, "brass");
        add(
          frame,
          x + side * (deep ? 13.12 : 12.49),
          y + 1.435,
          z,
          0.09,
          0.067,
          14,
          "brass",
        );
        add(
          "#364f55",
          x + side * (deep ? 13.12 : 12.49),
          y + 0.8,
          z,
          0.085,
          1.22,
          14,
          "rail",
        );
        if (deep)
          for (let j = 0; j < 4; j++)
            plant(
              x + side * (8.75 - j * 1.54),
              y + 0.18,
              z + side * 9.1,
              0.96 + rand() * 0.45,
              true,
            );
      } else {
        add("#a59d85", x, y + 2.99, z + side * 7.62, 21.3, 0.54, 0.31, "brass");
        add(
          "#a59d85",
          x + side * 10.62,
          y + 2.99,
          z,
          0.31,
          0.54,
          15.3,
          "brass",
        );
      }
    }
  }
  for (const s of [-1, 1]) {
    for (let k = -5; k <= 5; k++) {
      add(
        curved ? frame : palette,
        x + k * 2,
        roof / 2 + 2,
        z + s * 7.89,
        curved ? 0.105 : 0.37,
        roof - 4,
        curved ? 0.76 : 1.34,
      );
      if (k % 2 === 0) add(stone, x + k * 2, 2, z + s * 8, 0.36, 4, 0.64);
    }
    for (let k = -3; k <= 3; k++)
      add(
        curved ? frame : palette,
        x + s * 10.89,
        roof / 2 + 2,
        z + k * 2,
        curved ? 0.73 : 1.21,
        roof - 4,
        curved ? 0.11 : 0.37,
      );
    if (!curved)
      for (const k of [-1, 1])
        add(
          palette,
          x + s * 11.14,
          roof / 2 + 2.4,
          z + k * 7.3,
          0.87,
          roof + 0.8,
          1.45,
        );
    for (let i = -3; i <= 3; i++)
      plant(x + i * 3.45, 0.3, z + s * 11.95, 1.55 + rand(), true);
  }
  add(
    palette,
    x,
    roof,
    z,
    curved ? 26 : 23,
    0.59,
    curved ? 21 : 17.6,
    "stone",
    shape,
  );
  add("#494944", x, roof + 1.74, z, 14.6, 3.6, 9, "window");
  add(trim, x, roof + 3.57, z, 17.2, 0.41, 10.9, "stone", shape);
  for (const k of [-1, 1]) {
    add(trim, x, roof + 0.87, z + k * 7.72, 22, 1.27, 0.34);
    for (let i = -4; i <= 4; i++)
      plant(x + i * 2.32, roof + 0.28, z + k * 6, 1.02 + rand() * 0.53, true);
  }
}
