import type { Surfaces } from "./materials";
import { useMemo, useEffect, useLayoutEffect, useRef, useState } from "react";
import { Html } from "@react-three/drei";
import { useFrame, useThree } from "@react-three/fiber";
import { Plus } from "lucide-react";
import * as T from "three";
import { model, dispose } from "./model";
import { assets, layout } from "@/data/property";
import { useTour, registerVisitPreparation } from "@/stores/experience";
import { OptionalModel, PanoramaViewer } from "./Optional";
import { height } from "./levels";
import { motionState } from "./motionState";
import { architecture } from "./Architecture";
import { palettes } from "@/data/residences";
import type { Collection } from "./model";
import { colorTarget } from "./InteriorPass";
const brass = "#c08c53",
  black = "#252120";
function* apartmentSteps(
  n: number,
  inside: boolean,
  surfaces: Surfaces,
  forms: Collection,
) {
  const builder = model(surfaces, forms);
  const { add, plant, finishSteps, contact, place } = builder;
  const home = layout(n);
  const { rooms, feature, roundTable, guest, pent } = home;
  const [wood, sage, linen, rug, ivory] = palettes[home.palette];
  architecture(home, inside, builder, n);
  yield;
  const cushion = (
    x: number,
    y: number,
    z: number,
    a: number,
    b: number,
    c: number,
    color = linen,
  ) => add(color, x, y, z, a, b, c, "cloth", "soft");
  function lamp(x: number, z: number, dy = 2.25) {
    add(
      brass,
      x,
      (3.24 + dy) / 2,
      z,
      0.032,
      3.24 - dy,
      0.032,
      "brass",
      "cylinder",
    );
    add("#ffedb8", x, dy - 0.043, z, 0.295, 0.31, 0.295, "light", "sphere");
    if (feature === "screens" || feature === "arcade")
      add(linen, x, dy + 0.12, z, 0.46, 0.56, 0.46, "light", "lantern");
    else add(brass, x, dy + 0.117, z, 0.51, 0.335, 0.51, "brass", "shade");
    add(black, x, dy + 0.3, z, 0.085, 0.2, 0.085, "brass", "cylinder");
  }
  function art(x: number, y: number, z: number, w: number) {
    if (!inside) return;
    add(black, x, y, z, w + 0.09, w * 0.53 + 0.09, 0.08, "brass");
    add(brass, x, y, z + 0.043, w + 0.045, w * 0.53 + 0.045, 0.012, "brass");
    add("#ffffff", x, y, z + 0.054, w, w * 0.53, 1, "painting", "pane");
  }
  function books(x: number, y: number, z: number) {
    for (let k = 0; k < 3; k++) {
      const yaw = 0.12 * k - 0.31;
      add(
        [black, wood, sage][k],
        x,
        y + 0.025 + 0.055 * k,
        z,
        0.408,
        0.053,
        0.304,
        "plaster",
        "box",
        yaw,
      );
      add(
        "#d6c8ac",
        x + 0.005,
        y + 0.025 + 0.055 * k,
        z,
        0.402,
        0.036,
        0.307,
        "plaster",
        "box",
        yaw,
      );
    }
  }
  function lounge(x: number, z: number) {
    const rear = z - 2.785;
    const featureWall = guest === "salon" && z < 0;
    if (featureWall) art(x, 1.92, rear, 2.7);
    if (z > 0) {
      // The freestanding screen stays inside the seating area, leaving
      // a circulation strip along the perimeter of the open-plan rooms.
      if (feature === "screens") {
        for (let i = 0; i < 17; i++)
          add(
            wood,
            x - 2.31 + i * 0.202,
            1.47,
            rear,
            0.082,
            2.9,
            0.156,
            "walnut",
            "box",
            0.41,
          );
        add(brass, x - 0.7, 2.93, rear, 3.4, 0.075, 0.18, "brass");
      } else if (feature === "gallery") {
        add(wood, x - 0.15, 1.55, rear, 3.71, 3.07, 0.14, "walnut");
        art(x - 0.15, 1.82, rear + 0.08, 3.19);
        add(ivory, x - 0.15, 0.5, rear + 0.25, 3.6, 0.16, 0.51, "marble");
        books(x + 0.83, 0.59, rear + 0.23);
      } else if (feature === "arcade") {
        for (const a of [-1, 1]) {
          add(
            ivory,
            x + a * 1.69,
            1,
            rear,
            0.197,
            1.99,
            0.28,
            "stone",
            "cylinder",
          );
          add(
            brass,
            x + a * 1.69,
            1.91,
            rear,
            0.223,
            0.08,
            0.3,
            "brass",
            "cylinder",
          );
        }
        add(ivory, x, 2.49, rear, 3.58, 1.075, 0.28, "stone", "arch");
        add(brass, x, 2.44, rear + 0.06, 3.43, 1.035, 0.195, "brass", "arch");
      }
    }
    contact(x, 0.073, z, 2.63, 2.63);
    contact(x - 1.8, 0.074, z, 2.46, 5.29);
    add(rug, x, 0.048, z, 5.64, 0.044, 4.4, "cloth");
    for (const i of [-1, 1]) {
      add("#675549", x, 0.072, z + 2.06 * i, 5.42, 0.006, 0.026, "cloth");
      add("#675549", x + i * 2.7, 0.072, z, 0.027, 0.006, 4.12, "cloth");
    }
    if (feature === "screens" || feature === "gallery") {
      add(wood, x - 1.8, 0.175, z, 1.11, 0.2, 3.91, "walnut", "soft");
      cushion(x - 2.27, 0.72, z, 0.35, 0.98, 3.89);
      for (let i = -1; i <= 1; i++) {
        cushion(x - 1.75, 0.41, z + i * 1.25, 1.12, 0.35, 1.24);
        add(
          linen,
          x - 2,
          0.86,
          z + i * 1.25,
          1.18,
          0.8,
          0.34,
          "cloth",
          "pillow",
          1.57,
          0,
          -0.2,
        );
      }
      for (const s of [-1, 1])
        cushion(x - 1.78, 0.57, z + s * 1.91, 1.24, 0.66, 0.21);
    } else
      add(linen, x - 1.65, 0.603, z, 1.82, 1.14, 4.36, "cloth", "crescent");
    for (const s of [-1, 1]) {
      add(
        sage,
        x - 1.71,
        0.852,
        z + 1.15 * s,
        0.7,
        0.68,
        0.32,
        "cloth",
        "pillow",
        1.57 + s * 0.48,
        s * 0.1,
        -0.48,
      );
      add(
        "#bd8c52",
        x - 1.54,
        0.752,
        z + 0.75 * s,
        0.54,
        0.52,
        0.34,
        "cloth",
        "pillow",
        1.57 + s * 0.35,
        s * 0.08,
        -0.52,
      );
    }
    plant(x + 2.61, 0.032, z - 1.98, 1.24);
    add(
      brass,
      x - 2.42,
      0.111,
      z + 2.12,
      0.51,
      0.063,
      0.51,
      "brass",
      "cylinder",
    );
    add(
      brass,
      x - 2.42,
      0.996,
      z + 2.12,
      0.033,
      1.76,
      0.033,
      "brass",
      "cylinder",
    );
    add(
      "#ffe2be",
      x - 2.42,
      1.84,
      z + 2.12,
      0.63,
      0.89,
      0.63,
      "light",
      "lantern",
    );
    add(brass, x, 0.105, z, 1.23, 0.064, 1.23, "brass", "cylinder");
    add(wood, x, 0.282, z, 1.1, 0.35, 1.1, "walnut", "cylinder");
    for (let k = 0; k < 48; k++)
      add(
        wood,
        x + Math.sin((k * Math.PI) / 24) * 0.55,
        0.29,
        z + Math.cos((k * Math.PI) / 24) * 0.55,
        0.05,
        0.32,
        0.05,
        "walnut",
        "box",
        (k * Math.PI) / 24,
      );
    add(
      ivory,
      x,
      0.473,
      z,
      1.68,
      0.112,
      1.79,
      "marble",
      feature === "gallery" ? "cylinder" : "pebble",
    );
    books(x + 0.26, 0.53, z + 0.31);
    add(brass, x + 0.25, 0.754, z + 0.31, 0.125, 0.14, 0.125, "brass", "vase");
    add(
      "#403935",
      x - 0.245,
      0.68,
      z - 0.155,
      0.31,
      0.318,
      0.31,
      "plaster",
      "vase",
    );
    add(
      "#ffffff",
      x - 0.245,
      1.087,
      z - 0.155,
      0.64,
      0.57,
      0.5,
      "leaves",
      "leaf",
      0.3,
    );
    add(
      "#ad8e70",
      x + 0.15,
      0.64,
      z - 0.23,
      0.18,
      0.227,
      0.18,
      "marble",
      "vase",
    );
    for (const a of [-1, 1]) {
      const cx = x + 1.78,
        cz = z + 0.98 * a;
      contact(cx, 0.074, cz, 1.86, 1.94);
      add(brass, cx, 0.164, cz, 0.81, 0.166, 0.81, "brass", "cylinder");
      add(
        sage,
        cx,
        0.654,
        cz,
        1.23,
        1.04,
        1.33,
        "cloth",
        "club",
        Math.PI + a * 0.32,
      );
      add(
        rug,
        cx + 0.17,
        0.79,
        cz,
        0.65,
        0.53,
        0.29,
        "cloth",
        "pillow",
        -1.57 + a * 0.32,
        0,
        -0.35,
      );
    }
  }
  function bed(x: number, master: boolean) {
    contact(x, 0.097, -4, 4.38, 4.15);
    const cover = master ? sage : rug;
    add(wood, x, 0.82, -5.64, 5.36, 1.6, 0.28, "walnut");
    for (let k = -4; k <= 4; k++)
      cushion(x + k * 0.36, 0.862, -5.47, 0.354, 1.32, 0.122, "#ad927b");

    add(
      feature === "gallery" ? ivory : wood,
      x,
      1.5,
      -6.83,
      5.5,
      3,
      0.18,
      feature === "gallery" ? "marble" : "walnut",
    );
    for (let j = -16; j <= 16; j += feature === "gallery" ? 8 : 1)
      add(brass, x + j * 0.16, 1.5, -6.7, 0.045, 3, 0.08, "brass");
    if (master && feature === "arcade") {
      add(ivory, x, 1.91, -6.55, 3.39, 2.04, 0.12, "marble", "sphere");
      add(brass, x, 1.91, -6.45, 3.08, 1.88, 0.12, "brass", "sphere");
      add(sage, x, 1.91, -6.38, 2.98, 1.81, 0.07, "cloth", "sphere");
    } else if (master) art(x, 2.25, -6.57, 2.15);
    else if (inside) {
      add(brass, x, 2.27, -6.59, 1.35, 1.35, 0.072, "brass", "sphere");
      add("#3c5149", x, 2.27, -6.54, 1.24, 1.24, 0.062, "marble", "sphere");
      add(
        "#daa65e",
        x - 0.14,
        2.31,
        -6.49,
        0.77,
        0.77,
        0.066,
        "brass",
        "sphere",
      );
    }
    add("#ffda93", x, 1.59, -5.65, 4.8, 0.045, 0.29, "light");
    add("#b1967b", x, 0.065, -3.8, 4.4, 0.06, 3.9, "cloth");
    add(wood, x, 0.205, -4, 2.44, 0.28, 2.63, "walnut", "soft");
    cushion(x, 0.447, -4, 2.79, 0.43, 2.83, "#a38874");
    cushion(x, 0.72, -4, 2.752, 0.285, 2.799, "#fffcf4");
    add(cover, x, 0.926, -3.32, 3.47, 0.91, 1.12, "cloth", "throw");
    cushion(x, 0.866, -3.902, 2.79, 0.108, 0.291, ivory);
    for (const s of [-1, 1]) {
      for (let k = 0; k < 3; k++)
        add(
          [ivory, "#dbcaaf", cover][k],
          x + s * (0.663 - 0.125 * k),
          1.186 - 0.062 * k,
          -5.157 + 0.25 * k,
          1.26 - 0.28 * k,
          0.75 - 0.071 * k,
          0.349,
          "cloth",
          "pillow",
          s * k * 0.06,
          -s * k * 0.056,
          -0.21 - 0.073 * k,
        );
      const tx = x + s * 1.985;
      add(wood, tx, 0.403, -5, 0.902, 0.653, 0.85, "walnut", "soft");
      add(brass, tx, 0.428, -4.56, 0.72, 0.021, 0.022, "brass");
      add(ivory, tx, 0.755, -5, 0.934, 0.069, 0.87, "marble", "soft");
      if (s === 1) books(tx, 0.8, -4.968);
      else add(black, tx, 0.975, -4.957, 0.24, 0.39, 0.24, "brass", "vase");
      lamp(tx, -5, 1.556);
    }
    contact(x, 0.098, -2.15, 2.56, 0.83);
    for (const s of [-1, 1]) {
      add(wood, x + s * 0.89, 0.21, -2.15, 0.114, 0.31, 0.46, "walnut");
      add(brass, x + s * 0.89, 0.123, -2.15, 0.12, 0.06, 0.47, "brass");
    }
    add(wood, x, 0.345, -2.15, 2.16, 0.061, 0.55, "walnut", "soft");
    cushion(x, 0.437, -2.15, 2.18, 0.173, 0.56, "#d8c0a1");
    books(x + 0.54, 0.527, -2.15);
    plant(x + 2.32, 0.025, -2, 1.18);
  }
  yield;
  place(rooms[3], 6, 6, 0, -4);
  bed(0, true);
  yield;
  place(rooms[6], 6, 6, 0, -4);
  if (guest === "bed") bed(0, false);
  else if (guest === "salon") lounge(0, -4);
  else {
    add(wood, 0, 1.48, -6.71, 5.54, 2.89, 0.4, "walnut");
    for (let row = 0; row < 5; row++) {
      const y = 0.2 + row * 0.54;
      add(wood, 0, y, -6.51, 5.54, 0.08, 0.48, "walnut");
      add("#ffdc9b", 0, y - 0.05, -6.27, 5.44, 0.022, 0.02, "light");
      for (let j = 0; j < 28; j++) {
        const size = 0.16 + builder.rand() * 0.27;
        if (j % 7 === 6) continue;
        add(
          [ivory, sage, rug, black, linen][(row + j) % 5],
          -2.55 + 0.19 * j,
          y + 0.04 + size / 2,
          -6.36,
          0.165,
          size,
          0.24,
          "cloth",
        );
      }
    }
    add(rug, 0, 0.049, -4, 4.98, 0.038, 3.93, "cloth");
    add(
      sage,
      -0.38,
      0.65,
      -4.63,
      1.64,
      1.16,
      1.76,
      "cloth",
      "club",
      -Math.PI / 2,
    );
    if (guest === "study") {
      for (const s of [-1, 1])
        add(wood, s * 1.31, 0.414, -3.58, 0.25, 0.78, 1.15, "walnut");
      add(ivory, 0, 0.852, -3.58, 3.68, 0.15, 1.37, "marble", "soft");
      books(0.81, 0.93, -3.51);
      add(
        black,
        -0.32,
        1.21,
        -3.36,
        0.99,
        0.56,
        0.046,
        "brass",
        "box",
        0,
        0,
        -0.16,
      );
      add(black, -0.32, 0.954, -3.65, 0.99, 0.04, 0.58, "brass");
    } else {
      add(ivory, 1, 0.45, -3.64, 1.36, 0.76, 1.36, "marble", "cylinder");
      books(0.92, 0.84, -3.58);
    }
    lamp(1.66, -4.41, 1.94);
    plant(-2.15, 0.025, -3.15, 1.26);
  }
  yield;
  place(rooms[5], 3, 6, 1.5, -4);
  add("#827b71", 1.5, 1.48, -6.86, 2.8, 2.94, 0.15, "marble");
  for (let j = -9; j <= 9; j++)
    add(brass, 1.5 + j * 0.14, 1.55, -6.72, 0.04, 3.1, 0.065, "brass");
  add("#daaa71", 1.5, 1.94, -6.59, 1.32, 1.32, 0.055, "brass", "sphere");
  add("#77837e", 1.5, 1.94, -6.55, 1.22, 1.22, 0.055, "brass", "sphere");
  plant(0.48, 0.03, -3, 0.78);
  contact(1.55, 0.034, -5, 3.54, 4.09);
  yield;
  place(rooms[4], 3, 6, -1.5, -4);
  add(wood, -1.47, 1.43, -6.869, 2.95, 2.86, 0.18, "walnut");
  for (let j = 0; j < 4; j++) {
    add(wood, -1.3, 0.43 + j * 0.62, -6.492, 2.03, 0.063, 0.59, "walnut");
    add("#ffdc9e", -1.3, 0.382 + j * 0.62, -6.56, 1.95, 0.032, 0.041, "light");
    for (let k = 0; k < 3; k++)
      add(
        k === 0 ? sage : k === 1 ? "#c3ae96" : "#444046",
        -1.98 + k * 0.68,
        0.64 + j * 0.62,
        -6.53,
        0.56,
        0.34,
        0.411,
        "cloth",
        "soft",
      );
  }
  for (const z of [-6.66, -5, -3.33, -1.47])
    add(wood, -2.51, 1.41, z, 0.76, 2.82, 0.064, "walnut");
  for (let i = 0; i < 5; i++) {
    add(wood, -2.62, 0.28 + i * 0.53, -4, 0.56, 0.08, 5, "walnut");
    add(wood, -2.89, 1.3, -4, 0.06, 2.6, 5, "walnut");
    add(sage, -2.6, 0.44 + i * 0.53, -4, 0.41, 0.21, 0.8, "cloth", "soft");
    add(
      i % 2 === 0 ? ivory : linen,
      -2.57,
      0.451 + i * 0.53,
      -2.46,
      0.53,
      0.261,
      0.875,
      "cloth",
      "soft",
    );
    add(
      i % 2 === 0 ? black : brass,
      -2.57,
      0.434 + i * 0.53,
      -5.82,
      0.52,
      0.213,
      0.87,
      "plaster",
      "soft",
    );
    add("#ffda98", -2.43, 0.225 + i * 0.53, -4, 0.044, 0.031, 4.85, "light");
  }
  yield;
  place(rooms[5], 3, 6, 1.5, -4);
  add(ivory, 1.55, 0.39, -5, 2.43, 0.78, 2.95, "marble", "tub");
  add("#5b9394", 1.55, 0.705, -5, 2.09, 0.04, 2.61, "water", "cylinder");
  add(brass, 0.347, 0.69, -4.21, 0.071, 1.38, 0.071, "brass", "cylinder");
  add(brass, 0.575, 1.36, -4.21, 0.52, 0.065, 0.071, "brass");
  for (let j = 0; j < 3; j++)
    add(
      j % 2 ? brass : black,
      2.36,
      1.26,
      -2.92 + j * 0.224,
      0.145,
      0.375,
      0.145,
      "brass",
      "vase",
    );
  add(wood, 2.55, 0.49, -2.3, 0.68, 0.98, 1.7, "walnut");
  add(ivory, 2.55, 1, -2.3, 0.63, 0.23, 0.98, "marble", "soft");
  yield;
  place(rooms[0], 7.3, 7, 0, 2);
  lounge(0, 2);
  yield;
  place(rooms[1], 5.8, 6, 0, 2);
  const dx = 0;
  contact(dx, 0.028, 2, 5.2, 4.13);
  if (roundTable) {
    add(wood, 0, 0.47, 2, 0.99, 0.93, 0.99, "walnut", "cylinder");
    add(ivory, 0, 0.942, 2, 2.56, 0.119, 2.56, "marble", "cylinder");
    add(brass, 0, 2.36, 2, 2.18, 0.38, 2.18, "brass", "halo");
    add("#ffe5b0", 0, 2.332, 2, 2.194, 0.35, 2.194, "light", "halo");
    for (let j = 0; j < 6; j++) {
      const a = (Math.PI * j) / 3,
        cs = Math.cos(a),
        sn = Math.sin(a);
      add(
        sage,
        1.72 * cs,
        0.56,
        2 + 1.72 * sn,
        0.91,
        0.98,
        0.89,
        "cloth",
        "club",
        Math.PI - a,
      );
      add(
        brass,
        0.88 * cs,
        1.014,
        2 + 0.88 * sn,
        0.53,
        0.025,
        0.53,
        "brass",
        "cylinder",
      );
      add(
        ivory,
        0.88 * cs,
        1.044,
        2 + 0.88 * sn,
        0.47,
        0.048,
        0.47,
        "stone",
        "cylinder",
      );
      add(
        brass,
        0.39 * cs,
        1.13,
        2 + 0.39 * sn,
        0.13,
        0.27,
        0.13,
        "brass",
        "vase",
      );
      if (j % 2 === 0)
        add(brass, cs, 2.81, 2 + sn, 0.019, 0.86, 0.019, "brass", "cylinder");
    }
  } else {
    for (const s of [-1, 1])
      add(
        wood,
        dx + s * 0.952,
        0.497,
        2,
        0.533,
        0.94,
        0.82,
        "walnut",
        "cylinder",
      );
    add(ivory, dx, 0.943, 2, 3.68, 0.095, 1.46, "marble", "soft");
    for (let i = -1; i <= 1; i++) {
      lamp(dx + i, 2);
      for (const s of [-1, 1]) {
        for (const a of [-1, 1])
          for (const b of [-1, 1])
            add(
              wood,
              dx + i + 0.258 * a,
              0.271,
              2 + s * 1.21 + 0.21 * b,
              0.058,
              0.49,
              0.058,
              "walnut",
              "cylinder",
              0,
              a * 0.14,
              b * 0.12,
            );
        cushion(dx + i, 0.512, 2 + s * 1.21, 0.735, 0.18, 0.674, sage);
        add(
          brass,
          dx + i,
          1.01,
          2 + s * 0.45,
          0.538,
          0.025,
          0.538,
          "brass",
          "cylinder",
        );
        for (const a of [-1, 1])
          add(
            brass,
            dx + i + a * 0.348,
            1,
            2 + s * 0.45,
            0.026,
            0.015,
            0.25,
            "brass",
          );
        add(
          "#c1aa86",
          dx + i + 0.31,
          1.119,
          2 + s * 0.19,
          0.123,
          0.248,
          0.123,
          "rail",
          "vase",
        );
        cushion(dx + i, 0.745, 2 + s * 1.49, 0.73, 0.615, 0.149, sage);
        add(
          "#fff9f2",
          dx + i,
          1.048,
          2 + s * 0.45,
          0.47,
          0.05,
          0.47,
          "stone",
          "cylinder",
        );
      }
    }
  }
  add(sage, dx, 1.212, 2, 0.271, 0.455, 0.271, "marble", "vase");
  const w = 5.5;
  yield;
  place(rooms[2], 5.7, 6, w - 2.75, 2);
  contact(w - 3.1, 0.035, 1.8, 2.8, 5.4);
  if (feature === "screens" || pent) {
    for (let j = 0; j < 32; j++)
      add(brass, w - 3.8, 0.565, 0.06 + j * 0.111, 0.05, 0.99, 0.042, "brass");
  }
  add(wood, w - 0.64, 0.54, 1.78, 1.16, 1.05, 5.27, "walnut");
  add(ivory, w - 0.64, 1.1, 1.78, 1.19, 0.13, 5.3, "marble");
  add(black, w - 0.65, 1.18, 1, 0.89, 0.04, 1.28);
  add(wood, w - 3.1, 0.54, 1.8, 1.36, 1.05, 3.7, "walnut");
  add(ivory, w - 3.1, 1.11, 1.8, 1.52, 0.16, 3.87, "marble");
  // Keep the full-height appliances on the outside edge of the kitchen.
  // The shared wall can contain a bedroom entrance anywhere along its span.
  add(wood, w - 0.64, 1.94, -0.18, 1.15, 1.56, 1.28, "walnut");
  for (const y of [1.54, 2.21]) {
    add(black, w - 1.24, y, -0.18, 0.068, 0.626, 1.12, "brass");
    add(brass, w - 1.31, y + 0.19, -0.18, 0.096, 0.035, 0.9, "brass");
  }
  for (let j = 0; j < 7; j++) {
    add(wood, w - 1.237, 0.57, 0.83 + 0.54 * j, 0.059, 0.91, 0.532, "walnut");
    add(brass, w - 1.284, 0.89, 0.83 + 0.54 * j, 0.04, 0.028, 0.27, "brass");
  }
  for (const z of [0.8, 1.82, 2.84]) lamp(w - 3.1, z, 2.33);
  add(brass, w - 0.63, 1.41, 2.55, 0.06, 0.63, 0.065, "brass");
  add(brass, w - 0.74, 1.69, 2.55, 0.27, 0.062, 0.065, "brass");
  add("#4f4d49", w - 0.71, 1.17, 2.91, 0.78, 0.05, 1.03, "brass", "soft");
  for (let j = 0; j < 4; j++) {
    add(
      "#202224",
      w - 0.681 + ((j % 2) - 0.5) * 0.36,
      1.215,
      0.699 + Math.floor(j / 2) * 0.611,
      0.325,
      0.027,
      0.323,
      "brass",
      "cylinder",
    );
    add(
      brass,
      w - 3.1,
      1.215,
      0.623 + j * 0.23,
      0.107,
      0.064,
      0.113,
      "brass",
      "cylinder",
    );
  }
  for (let j = 0; j < 2; j++) {
    const z = 1.15 + j * 1.44;
    add(wood, w - 4.16, 0.44, z, 0.128, 0.827, 0.128, "walnut", "cylinder");
    add(sage, w - 4.16, 0.855, z, 0.607, 0.153, 0.607, "cloth", "cylinder");
    add(brass, w - 4.16, 0.084, z, 0.522, 0.091, 0.522, "brass", "cylinder");
  }
  plant(w - 3, 1.21, 3, 0.48);
  return yield* finishSteps();
}
function incremental(create: () => Generator<void, T.Group, void>) {
  let steps = create();
  let value: T.Group | undefined;
  return {
    built: false,
    compiled: false,
    primed: new Set<string>(),
    ready: false,
    value: () => value,
    step: () => {
      if (!value) {
        const result = steps.next();
        if (result.done) value = result.value;
      }
      return value;
    },
    dispose: () => {
      if (value) dispose(value);
      else steps.return(new T.Group());
      value = undefined;
      steps = create();
    },
  };
}
type Entry = ReturnType<typeof incremental>;
function key(floor: number, inside: boolean) {
  return floor + (inside ? ":room" : ":plan");
}

// The cache lives for the whole WebGL world. A route request prepares the
// next model in small animation-frame slices, while the previous room/floor
// remains visible. Bounded entries retain both modes for recent floors.
export function useApartmentModels(surfaces: Surfaces, forms: Collection) {
  const get = useThree((s) => s.get);
  const cache = useMemo(
    () => ({ surfaces, forms, entries: new Map<string, Entry>() }),
    [surfaces, forms],
  ).entries;
  // Buffer/VAO preparation during *real* scene frames. An InstancedMesh
  // with count===0 is visited by the renderer (attributes and bindings are
  // uploaded), but Three returns before submitting any instanced draw.
  // Never show incomplete room geometry or introduce another render target.
  type PrimeJob = { item: Entry; finish: () => void };
  const prime = useRef<PrimeJob | null>(null);
  const restore = useRef<(() => void) | null>(null);
  const pickedRef = useRef<Set<T.InstancedMesh> | null>(null);
  const advanceRef = useRef<(() => void) | null>(null);
  useFrame(({ scene, invalidate }, dt) => {
    const done = restore.current;
    restore.current = null;
    done?.();
    const advance = advanceRef.current;
    if (advance) {
      advanceRef.current = null;
      advance();
    }
    const job = prime.current;
    if (!job) return;
    const obj = job.item.value();
    if (!obj || obj.parent) {
      prime.current = null;
      job.finish();
      return;
    }
    const todo = obj.children.filter(
      (child): child is T.InstancedMesh =>
        child instanceof T.InstancedMesh && !job.item.primed.has(child.uuid),
    );
    if (!todo.length) {
      prime.current = null;
      job.finish();
      return;
    }
    // Larger buffers first; use up to three small uploads when the real
    // camera approach has headroom. One batch on slower frames.
    const weight = (mesh: T.InstancedMesh) =>
      mesh.instanceMatrix.array.byteLength +
      (mesh.geometry.attributes.position?.array.byteLength ?? 0);
    todo.sort((a, b) => weight(b) - weight(a));
    if (pickedRef.current) {
      pickedRef.current.clear();
    } else return;
    const picked = pickedRef.current;
    const take = dt < 0.025 ? 3 : dt < 0.04 ? 2 : 1;
    for (let idx = 0; idx < take && idx < todo.length; idx++)
      picked.add(todo[idx]);
    const previous = obj.children.map((child) => {
      const selected = child instanceof T.InstancedMesh && picked.has(child);
      const old = {
        child,
        visible: child.visible,
        cast: child.castShadow,
        culled: child.frustumCulled,
        count: selected ? child.count : 0,
        selected,
      };
      child.visible = selected;
      if (selected) {
        child.count = 0;
        child.castShadow = false;
        child.frustumCulled = false;
      }
      return old;
    });
    scene.add(obj);
    restore.current = () => {
      scene.remove(obj);
      previous.forEach(({ child, visible, cast, culled, count, selected }) => {
        child.visible = visible;
        child.castShadow = cast;
        child.frustumCulled = culled;
        if (selected && child instanceof T.InstancedMesh) {
          child.count = count;
          job.item.primed.add(child.uuid);
        }
      });
      if (prime.current === job && todo.length <= picked.size) {
        prime.current = null;
        job.finish();
      }
    };
    invalidate();
  });
  useLayoutEffect(() => {
    pickedRef.current = new Set();
    let serial = 0,
      idle = 0,
      pending = false,
      firstPrimeDone = false;
    const warmed = new Map<string, Promise<unknown>>();
    function cancel() {
      serial++;
      advanceRef.current = null;
      window.clearTimeout(idle);
      pending = false;
      prime.current = null;
    }
    function obtain(floor: number, inside: boolean) {
      const id = key(floor, inside);
      const item =
        cache.get(id) ??
        incremental(() => apartmentSteps(floor, inside, surfaces, forms));
      cache.delete(id);
      cache.set(id, item);
      const active = useTour.getState().floor;
      for (const [name, old] of cache) {
        if (cache.size <= (useTour.getState().low ? 3 : 6)) break;
        if (
          name === id ||
          name === key(active, false) ||
          name === key(active, true)
        )
          continue;
        old.dispose();
        cache.delete(name);
      }
      return item;
    }
    function stage(floor: number, inside: boolean, commit?: () => void) {
      cancel();
      const item = obtain(floor, inside);
      if (item.ready) {
        commit?.();
        return;
      }
      const token = serial;
      pending = !!commit;
      let queue: T.Object3D[] | undefined;
      const programs = new Set<Promise<unknown>>();
      const finish = () => {
        if (token !== serial) return;
        item.ready = true;
        pending = false;
        commit?.();
      };
      const afterCompile = () => {
        if (token !== serial) return;
        item.compiled = true;
        const s = useTour.getState();
        // Only the initial cold building→plan route needs this longer
        // warming sequence. Other floor/room navigation keeps its fast path.
        if (
          !commit &&
          !inside &&
          !s.low &&
          !firstPrimeDone &&
          s.mode === "extract"
        ) {
          prime.current = {
            item,
            finish: () => {
              if (token !== serial) return;
              firstPrimeDone = true;
              finish();
            },
          };
          get().invalidate();
        } else finish();
      };
      if (item.compiled) {
        afterCompile();
        return;
      }
      const advance = () => {
        if (token !== serial) return;
        const { gl, scene, camera, invalidate } = get();
        if (gl.getContext().isContextLost()) return;
        const end = performance.now() + 2.7;
        do {
          if (item.built) break;
          const obj = item.step();
          if (obj) {
            item.built = true;
            queue = obj.children.slice();
          }
        } while (performance.now() < end);
        if (item.built) {
          // Skip optional shader warm-up on constrained devices. Geometry
          // is complete, so the renderer can compile at first use.
          if (useTour.getState().low) {
            afterCompile();
            return;
          }
          queue ??= item.value()!.children.slice();
          while (queue.length && performance.now() < end) {
            const child = queue.shift()!;
            if (!(child instanceof T.Mesh) || Array.isArray(child.material))
              continue;
            const material = child.material;
            const target = colorTarget;
            const variant = material.uuid + (target ? ":hdr" : ":forward");
            let program = warmed.get(variant);
            if (!program && gl.extensions.has("KHR_parallel_shader_compile")) {
              const previous = gl.getRenderTarget();
              try {
                gl.setRenderTarget(target);
                program = gl
                  .compileAsync(child, camera, scene)
                  .catch(() => undefined);
                warmed.set(variant, program);
              } catch {
                // A driver may reject precompilation. Rendering still has
                // the normal guarded fallback rather than a stuck route.
              } finally {
                gl.setRenderTarget(previous);
              }
            }
            if (program) programs.add(program);
          }
          if (!queue.length) {
            // Driver readiness is only a hint. Never let a delayed shader
            // query hold navigation after all geometry is available.
            const deadline = window.setTimeout(afterCompile, 900);
            void Promise.all(programs).then(() => {
              window.clearTimeout(deadline);
              if (!item.compiled) afterCompile();
            });
            return;
          }
        }
        advanceRef.current = advance;
        invalidate();
      };
      advanceRef.current = advance;
      get().invalidate();
    }
    function prefetch() {
      window.clearTimeout(idle);
      const s = useTour.getState();
      if (s.low || s.mode !== "plan" || pending) return;
      idle = window.setTimeout(() => {
        const latest = useTour.getState();
        if (!pending && latest.mode === "plan" && latest.floor === s.floor)
          stage(s.floor, true);
      }, 1050);
    }
    const deregister = registerVisitPreparation((mode, n, commit) => {
      const current = useTour.getState();
      const targetFloor =
        mode === "extract" || (mode === "plan" && n) ? n : current.floor;
      if (
        mode === "extract" &&
        current.mode !== "plan" &&
        current.mode !== "room"
      ) {
        cancel();
        commit();
        stage(targetFloor, false);
      } else if (mode === "plan" || mode === "extract" || mode === "room") {
        const inside = mode === "room";
        if (cache.get(key(targetFloor, inside))?.ready) {
          cancel();
          commit();
          return;
        }
        useTour.getState().set({
          preparing: inside
            ? "Preparing the interior…"
            : "Preparing level " + targetFloor + "…",
          panel: null,
          playing: false,
        });
        get().invalidate();
        stage(targetFloor, inside, commit);
      } else {
        cancel();
        commit();
      }
    });
    const unsubscribe = useTour.subscribe((s, old) => {
      if (s.revision !== old.revision && s.mode === "plan") prefetch();
    });
    const initial = useTour.getState();
    if (initial.mode === "plan" || initial.mode === "room")
      stage(initial.floor, initial.mode === "room", () => {
        useTour.getState().set({ preparing: "" });
        get().invalidate();
      });
    return () => {
      deregister();
      unsubscribe();
      cancel();
      restore.current?.();
      restore.current = null;
      cache.forEach((item) => item.dispose());
      cache.clear();
    };
  }, [cache, get, surfaces, forms]);
  return cache;
}
export function Dollhouse({ models }: { models: Map<string, Entry> }) {
  const { floor, mode, room, visit } = useTour();
  const inside = mode === "room";
  const plan = layout(floor);
  const [focus, setFocus] = useState(-1);
  const glb = assets.plans[plan.type];
  useEffect(() => {
    motionState.focus = inside ? -1 : focus;
    return () => {
      motionState.focus = -1;
    };
  }, [focus, inside]);
  const obj = models.get(key(floor, inside))?.value();
  if (!obj) return null;
  const furniture = <primitive object={obj} />;
  return (
    <group position-y={height(floor) + 0.26} position-z={36}>
      <PanoramaViewer
        url={inside ? assets.panoramas[plan.rooms[room].name] : undefined}
      >
        {glb ? <OptionalModel url={glb} fallback={furniture} /> : furniture}
      </PanoramaViewer>
      {mode === "plan" &&
        plan.rooms.map((r, i) => (
          <group key={r.key} position={[r.x, 1.33, r.z]}>
            <Html center zIndexRange={[8, 3]}>
              <button
                className="spot"
                aria-label={r.name}
                data-preview={focus === i}
                // A marker can slide under a stationary cursor as the camera
                // settles. Only deliberate mouse movement opens its label.
                onPointerMove={(event) => {
                  if (event.pointerType === "mouse" && !event.buttons)
                    setFocus(i);
                }}
                onPointerLeave={() => setFocus(-1)}
                onFocus={(event) => {
                  if (event.currentTarget.matches(":focus-visible"))
                    setFocus(i);
                }}
                onBlur={() => setFocus(-1)}
                onClick={() => {
                  setFocus(-1);
                  visit("room", i);
                }}
              >
                <Plus size={16} />
                <span>
                  {r.name} · {r.area} m²
                </span>
              </button>
            </Html>
          </group>
        ))}
    </group>
  );
}
