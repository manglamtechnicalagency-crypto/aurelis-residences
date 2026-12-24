import {
  joint,
  palettes,
  privateSpace,
  type Residence,
} from "@/data/residences";
import type { model } from "./model";
import { signature } from "@/data/floor-designs";

export function architecture(
  home: Residence,
  inside: boolean,
  builder: ReturnType<typeof model>,
  floor: number,
) {
  const { add, plant, contact, border } = builder;
  const design = signature(floor);
  const { rooms, w, terrace, garden, feature } = home;
  const [wood, accent, linen, , ivory] = palettes[home.palette];
  const brass = "#bd915a",
    metal = "#392f2a",
    h = inside ? 3.26 : 1.5;
  const extent = 5 + terrace;
  const bays = rooms.slice(0, 7);
  function partition(
    x: number,
    z: number,
    length: number,
    yaw: number,
    door = false,
  ) {
    const span = door ? Math.min(1.4, length - 0.4) : 0;
    const cos = Math.cos(yaw),
      sin = Math.sin(yaw);
    function segment(offset: number, width: number) {
      const px = x + offset * cos,
        pz = z - offset * sin;
      add(ivory, px, h / 2, pz, width, h, 0.16, "plaster", "box", yaw);
      add(wood, px, 0.078, pz, width, 0.126, 0.2, "walnut", "box", yaw);
      add(
        inside ? wood : brass,
        px,
        h - 0.016,
        pz,
        width + 0.01,
        0.046,
        0.18,
        "brass",
        "box",
        yaw,
      );
    }
    if (!door) return segment(0, length);
    for (const s of [-1, 1]) {
      segment((s * (length + span)) / 4, (length - span) / 2);
      add(
        wood,
        x + (s * span * cos) / 2,
        h / 2,
        z - (s * span * sin) / 2,
        0.087,
        h,
        0.23,
        "walnut",
        "box",
        yaw,
      );
    }
    if (!inside) return;
    const high = feature === "arcade" ? 2.88 : 2.49;
    add(
      ivory,
      x,
      (3.26 + high) / 2,
      z,
      length,
      3.26 - high,
      0.16,
      "plaster",
      "box",
      yaw,
    );
    if (feature === "arcade")
      add(wood, x, 2.54, z, span + 0.08, 0.72, 0.23, "walnut", "arch", yaw);
    else add(wood, x, high, z, span + 0.08, 0.09, 0.23, "walnut", "box", yaw);
  }
  add(
    ivory,
    0,
    -0.22,
    (extent - 7) / 2,
    2 * w + 0.36,
    0.42,
    extent + 7.36,
    "marble",
  );
  add(
    brass,
    0,
    -0.41,
    (extent - 7) / 2,
    2 * w + 0.38,
    0.047,
    extent + 7.38,
    "brass",
  );
  // Keep the perimeter square under the corner windows.
  add(wood, 0, -0.11, -1, 2 * w + 0.12, 0.19, 12.1, "walnut");
  for (let j = 0; j < 2 * w * 3; j++)
    add(
      j % 3 ? "#c8bbab" : "#e6dbc7",
      -w + (j + 0.5) / 3,
      0,
      -1,
      0.332,
      0.05,
      12,
      "oak",
    );
  for (const [index, a] of bays.entries()) {
    for (const b of bays.slice(index + 1)) {
      const shared = joint(a, b);
      if (!shared || (!privateSpace(a.key) && !privateSpace(b.key))) continue;
      const { x, z, yaw, length } = shared;
      const entrance = [a.door, b.door].some((d) => d?.x === x && d.z === z);
      partition(x, z, length, yaw, entrance);
    }
    if (a.key === "bath" || a.key === "kitchen")
      add(
        a.key === "bath" ? ivory : "#c7bdac",
        a.x,
        0.016,
        a.z,
        a.width,
        0.027,
        a.depth,
        "marble",
      );
    if (a.key === "living" || a.key === "dining" || a.key === "master") {
      const inset = 0.22 + (floor % 4) * 0.06;
      const band = a.width - inset * 2;
      const length = a.depth - inset * 2;
      for (const sign of [-1, 1]) {
        add(
          design.metal,
          a.x + (sign * band) / 2,
          0.031,
          a.z,
          0.026,
          0.008,
          length,
          "brass",
        );
        add(
          design.metal,
          a.x,
          0.031,
          a.z + (sign * length) / 2,
          band,
          0.008,
          0.026,
          "brass",
        );
      }
    }
    if (inside) {
      const span = a.width - 0.15,
        run = a.depth - 0.15;
      add(ivory, a.x, 3.35, a.z, a.width, 0.2, a.depth, "plaster");
      // Individual ceiling compositions, scaled to each room rather than repeated.
      if (
        span > 3 &&
        run > 3 &&
        ["living", "dining", "master", "guest"].includes(a.key)
      ) {
        const count = design.bays;
        if (design.ceiling === "ribbed" || design.ceiling === "linear") {
          for (let k = 0; k < count; k++) {
            const x = a.x + ((k + 0.5) / count - 0.5) * span * 0.86;
            add(wood, x, 3.13, a.z, 0.085, 0.12, run * 0.8, "walnut");
            if (design.ceiling === "linear")
              add(
                "#fff0ce",
                x + 0.06,
                3.08,
                a.z,
                0.018,
                0.02,
                run * 0.68,
                "light",
              );
          }
        } else if (design.ceiling === "coffer") {
          for (const s of [-1, 1]) {
            add(
              design.stone,
              a.x + s * span * 0.23,
              3.13,
              a.z,
              0.15,
              0.13,
              run * 0.88,
              "plaster",
            );
            add(
              design.stone,
              a.x,
              3.13,
              a.z + s * run * 0.23,
              span * 0.88,
              0.13,
              0.15,
              "plaster",
            );
          }
        } else if (design.ceiling === "halo") {
          const size = Math.min(span, run) * 0.59;
          add(design.metal, a.x, 3.09, a.z, size, 0.08, size, "brass", "halo");
        } else {
          add(
            ivory,
            a.x,
            3.1,
            a.z,
            span * 0.72,
            0.14,
            run * 0.75,
            "plaster",
            "soft",
          );
          for (const s of [-1, 1])
            add(
              "#ffe3af",
              a.x + s * span * 0.37,
              3.15,
              a.z,
              0.035,
              0.03,
              run * 0.74,
              "light",
            );
        }
      }
      for (const s of [-1, 1]) {
        add(wood, a.x + (s * span) / 2, 3.2, a.z, 0.12, 0.12, run, "walnut");
        add(wood, a.x, 3.2, a.z + (s * run) / 2, span, 0.12, 0.12, "walnut");
        add(
          "#ffe4ac",
          a.x,
          3.213,
          a.z + s * (run / 2 - 0.09),
          span - 0.25,
          0.023,
          0.04,
          "light",
        );
        for (const q of [-1, 1])
          add(
            ivory,
            a.x + q * span * 0.33,
            3.23,
            a.z + s * run * 0.33,
            0.13,
            0.05,
            0.13,
            "light",
            "cylinder",
          );
      }
    }
  }
  partition(0, -7, 2 * w + 0.16, 0);
  function glazing(x: number, z: number, length: number, yaw: number) {
    const count = Math.ceil(length / 1.55);
    const cos = Math.cos(yaw),
      sin = Math.sin(yaw);
    add("#8ba9af", x, h / 2, z, length, h, 0.026, "rail", "box", yaw);
    for (let j = 0; j <= count; j++) {
      const off = (j / count - 0.5) * length;
      add(
        metal,
        x + off * cos,
        h / 2,
        z - off * sin,
        0.058,
        h,
        0.082,
        "brass",
        "box",
        yaw,
      );
      if (inside && j % 4 === 0)
        add(
          linen,
          x + off * cos - 0.18 * sin,
          1.57,
          z - off * sin - 0.18 * cos,
          0.64,
          3.1,
          0.21,
          "cloth",
          "curtain",
          yaw,
        );
    }
  }
  glazing(0, 5, 2 * w, 0);
  for (const s of [-1, 1]) {
    glazing(s * w, -1, 12, (s * Math.PI) / 2);
    add("#78939e", s * w, 0.55, 5 + terrace / 2, 0.05, 1.11, terrace, "rail");
    add(brass, s * w, 1.12, 5 + terrace / 2, 0.07, 0.045, terrace, "brass");
  }
  add("#78939e", 0, 0.55, extent, 2 * w, 1.1, 0.045, "rail");
  add(brass, 0, 1.115, extent, 2 * w, 0.048, 0.062, "brass");
  for (let i = 0; i < 2 * w; i++)
    add(wood, -w + 0.5 + i, 0, 5 + terrace / 2, 0.995, 0.048, terrace, "oak");
  const center = 5 + terrace / 2;
  for (const s of [-1, 1]) {
    plant(s * (w - 1.2), 0.025, center, 1.32, true);
    add(
      "#b5aa93",
      s * (w - 1.2),
      0.16,
      center,
      1.3,
      0.27,
      1.21,
      "stone",
      "soft",
    );
    if (garden === "grove") {
      for (let j = 0; j < 3; j++) {
        const px = s * (w - 2.45 - j * 1.19);
        add(wood, px, 0.25, extent - 0.49, 1.2, 0.45, 0.76, "walnut");
        border(px, 0.4, extent - 0.63, 1.58, 1.12, 0);
      }
    }
  }
  const ax = w * 0.47;
  if (garden === "pool") {
    add(ivory, ax, 0.25, center, 6, 0.47, terrace - 0.48, "marble", "slab");
    add(
      "#175f6b",
      ax,
      0.49,
      center,
      5.65,
      0.05,
      terrace - 0.8,
      "water",
      "slab",
    );
    for (let j = 0; j < 3; j++)
      add(
        "#478e98",
        ax - 2.5 + j * 0.29,
        0.52,
        center,
        0.28,
        0.02,
        terrace - 1.12,
        "water",
      );
  } else if (garden === "bistro") {
    add(brass, ax, 0.43, center, 0.22, 0.83, 0.22, "brass", "cylinder");
    add(ivory, ax, 0.85, center, 1.32, 0.08, 1.32, "marble", "cylinder");
    for (const s of [-1, 1])
      add(
        accent,
        ax + s * 1.23,
        0.49,
        center,
        1.05,
        0.93,
        1.13,
        "cloth",
        "club",
        s > 0 ? Math.PI : 0,
      );
  } else if (garden === "sunbeds") {
    for (const s of [-1, 1]) {
      add(
        wood,
        ax + s * 0.71,
        0.18,
        center,
        1.21,
        0.29,
        2.02,
        "walnut",
        "soft",
      );
      add(
        linen,
        ax + s * 0.71,
        0.37,
        center,
        1.11,
        0.17,
        1.95,
        "cloth",
        "soft",
      );
      add(
        accent,
        ax + s * 0.71,
        0.58,
        center - 0.65,
        1.11,
        0.19,
        0.67,
        "cloth",
        "soft",
        0,
        0,
        0.47,
      );
    }
  } else
    add(
      linen,
      ax,
      0.48,
      center - 0.36,
      1.34,
      0.91,
      3.25,
      "cloth",
      "crescent",
      -Math.PI / 2,
    );
  add(
    accent,
    -ax,
    0.49,
    center - (garden === "grove" ? 0.36 : 0),
    1.36,
    0.94,
    3.66,
    "cloth",
    "crescent",
    -Math.PI / 2,
  );
  contact(-ax, 0.027, center, 4.6, 1.94);
  plant(-ax + 2.22, 0.025, center, 0.82);
}
