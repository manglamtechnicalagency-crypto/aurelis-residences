import type { Surfaces } from "./materials";
import { useMemo, useEffect, useRef, useState } from "react";
import { Html } from "@react-three/drei";
import { useFrame, useThree } from "@react-three/fiber";
import { Plus } from "lucide-react";
import * as T from "three";
import { model, dispose } from "./model";
import { assets, layout } from "@/data/property";
import { useTour } from "@/stores/experience";
import { OptionalModel, PanoramaViewer } from "./Optional";
import { height } from "./Building";
import { motionState } from "./motionState";
const ivory = "#ede4d5",
  wood = "#855235",
  brass = "#c08c53",
  black = "#252120",
  linen = "#e6d7bf",
  sage = "#596458";
function apartment(n: number, inside: boolean, surfaces: Surfaces) {
  const { add, plant, finish, contact } = model(surfaces);
  const { w, pent, rooms } = layout(n),
    h = inside ? 3.26 : 1.58;
  const wall = (x: number, z: number, width: number, d: number) => {
    add(ivory, x, h / 2, z, width, h, d, "plaster");
    add("#897869", x, 0.092, z, width + 0.045, 0.14, d + 0.045, "walnut");
    if (inside) add(wood, x, 3.16, z, width + 0.12, 0.18, d + 0.12, "walnut");
  };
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
    add(brass, x, dy + 0.117, z, 0.51, 0.335, 0.51, "brass", "shade");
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
    const rear = z > 0 ? -0.83 : -6.81;
    art(x - (z > 0 ? 2.5 : 0), 1.91, rear, 2.7);
    if (inside && z > 0) {
      for (let i = 0; i < 15; i++)
        add(
          wood,
          x - 1.9 + i * 0.071,
          1.61,
          rear,
          0.044,
          3.17,
          0.084,
          "walnut",
        );
      add("#fff4ce", x - 1.97, 1.61, rear, 0.021, 3.14, 0.08, "light");
    }
    contact(x, 0.073, z, 2.63, 2.63);
    contact(x - 1.8, 0.074, z, 2.46, 5.29);
    add("#baaa93", x, 0.048, z, 5.64, 0.044, 4.4, "cloth");
    for (const i of [-1, 1]) {
      add("#675549", x, 0.072, z + 2.06 * i, 5.42, 0.006, 0.026, "cloth");
      add("#675549", x + i * 2.7, 0.072, z, 0.027, 0.006, 4.12, "cloth");
    }
    add(wood, x - 1.8, 0.153, z, 1.05, 0.16, 3.46, "walnut", "soft");
    cushion(x - 1.8, 0.314, z, 1.29, 0.25, 3.74);
    cushion(x - 2.288, 0.602, z, 0.335, 0.91, 3.7);
    for (const s of [-1, 1]) {
      cushion(x - 1.74, 0.52, z + s * 1.78, 1.21, 0.59, 0.246);
      add(
        wood,
        x - 1.75,
        0.378,
        z + s * 2.29,
        0.69,
        0.62,
        0.69,
        "walnut",
        "cylinder",
      );
      add(
        "#d9d1c6",
        x - 1.75,
        0.7,
        z + s * 2.29,
        0.72,
        0.066,
        0.72,
        "marble",
        "cylinder",
      );
      add(
        "#42342c",
        x - 1.75,
        0.937,
        z + s * 2.29,
        0.26,
        0.44,
        0.26,
        "brass",
        "vase",
      );
      add(
        linen,
        x - 1.75,
        1.26,
        z + s * 2.29,
        0.56,
        0.32,
        0.56,
        "light",
        "shade",
      );
    }
    for (let i = -1; i <= 1; i++) {
      cushion(x - 1.69, 0.483, z + i * 1.103, 1.04, 0.245, 1.086);
      add(
        linen,
        x - 2.04,
        0.849,
        z + i * 1.103,
        1.14,
        0.77,
        0.38,
        "cloth",
        "pillow",
        1.57,
        0,
        -0.16,
      );
      if (i !== 0) {
        add(
          i === 1 ? sage : "#a9683a",
          x - 1.72,
          0.886,
          z + i * 1.235,
          0.63,
          0.65,
          0.321,
          "cloth",
          "pillow",
          1.38 + i * 0.28,
          i * 0.17,
          -0.35,
        );
        add(
          "#c4a57f",
          x - 1.6,
          0.778,
          z + i * 0.753,
          0.57,
          0.45,
          0.26,
          "cloth",
          "pillow",
          1.57 + i * 0.23,
          -i * 0.14,
          -0.26,
        );
      }
    }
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
    add(ivory, x, 0.473, z, 1.66, 0.107, 1.66, "marble", "cylinder");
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
      add(brass, cx, 0.16, cz, 0.7, 0.176, 0.7, "brass", "cylinder");
      add(sage, cx, 0.396, cz, 1.02, 0.39, 1.12, "cloth", "soft");
      add(sage, cx + 0.412, 0.722, cz, 0.283, 0.82, 1.079, "cloth", "soft");
      for (const s of [-1, 1])
        cushion(cx + 0.075, 0.638, cz + s * 0.467, 0.877, 0.39, 0.191, sage);
      add(
        "#a48868",
        cx + 0.175,
        0.79,
        cz,
        0.67,
        0.535,
        0.31,
        "cloth",
        "pillow",
        -1.57,
        0,
        -0.34,
      );
    }
  }
  function bed(x: number) {
    contact(x, 0.097, -4, 4.38, 4.15);
    const cover = x < 0 ? "#5b675f" : "#8f6749";
    add(wood, x, 0.82, -5.64, 5.36, 1.6, 0.28, "walnut");
    for (let k = -4; k <= 4; k++)
      cushion(x + k * 0.36, 0.862, -5.47, 0.354, 1.32, 0.122, "#ad927b");

    add(wood, x, 1.5, -6.83, 5.5, 3, 0.18, "walnut");
    for (let j = -16; j <= 16; j++)
      add(brass, x + j * 0.16, 1.5, -6.7, 0.045, 3, 0.08, "brass");
    if (x < 0) art(x, 2.25, -6.57, 2.15);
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
    add(cover, x, 0.911, -3.29, 3.47, 0.91, 1.23, "cloth", "throw");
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
  add(
    ivory,
    0,
    -0.24,
    pent ? 0.5 : 0,
    w * 2 + 0.4,
    0.46,
    pent ? 15.4 : 14.4,
    "marble",
  );
  for (let j = 0; j < 2 * w * 3; j++)
    add(
      j % 3 ? "#c8bbab" : "#e6dbc7",
      -w + (j + 0.5) / 3,
      0,
      -1,
      0.331,
      0.05,
      12,
      "oak",
    );
  if (inside) {
    add(ivory, 0, 3.34, -1, 2 * w, 0.18, 12, "plaster");
    for (let i = -3; i <= 3; i++)
      for (const z of [-3, 1, 4])
        add(ivory, i * 2.5, 3.22, z, 0.15, 0.06, 0.15, "light", "cylinder");
    add(wood, 0, 3.15, 4.8, 2 * w, 0.2, 0.38, "walnut");
    add("#ffdb99", 0, 3.071, 4.59, 2 * w, 0.031, 0.042, "light");
    for (let j = -2; j <= 2; j++)
      add(ivory, j * 3.96, 1.575, 4.8, 0.88, 3.06, 0.26, "cloth", "curtain");
    for (const side of [-1, 1]) {
      add(wood, side * (w - 0.2), 3.15, 0.5, 0.38, 0.2, 9, "walnut");
      for (const z of [-3.46, -0.39, 4.35])
        add(
          "#e7dccb",
          side * (w - 0.2),
          1.575,
          z,
          0.91,
          3.06,
          0.28,
          "cloth",
          "curtain",
          Math.PI / 2,
        );
    }
  }
  wall(0, -7, w * 2 + 0.2, 0.19);
  for (const side of [-1, 1]) {
    wall(side * 3, -4, 0.17, 6);
    wall((side * (w + 4.6)) / 2, -1, w - 4.6, 0.17);
    wall(side * 2.6, -1, 0.8, 0.17);
    wall(side * 0.4, -1, 0.8, 0.17);
    wall(side * w, -5.5, 0.17, 3);
    add("#667d87", side * w, h / 2, 0.5, 0.05, h, 9, "rail");
    for (let i = -4; i <= 5; i++)
      add(black, side * w, h / 2, i, 0.075, h, 0.08, "brass");
    for (const x of [1.5, 3.8]) {
      add(wood, side * (x + 0.65), h / 2, -1, 0.09, h, 0.24, "walnut");
      add(wood, side * (x - 0.65), h / 2, -1, 0.09, h, 0.24, "walnut");
      if (inside) add(ivory, side * x, 2.88, -1, 1.4, 0.8, 0.17, "plaster");
    }
  }
  wall(0, -4, 0.16, 6);
  add("#827b71", 1.5, 1.48, -6.86, 2.8, 2.94, 0.15, "marble");
  for (let j = -9; j <= 9; j++)
    add(brass, 1.5 + j * 0.14, 1.55, -6.72, 0.04, 3.1, 0.065, "brass");
  add("#daaa71", 1.5, 1.94, -6.59, 1.32, 1.32, 0.055, "brass", "sphere");
  add("#77837e", 1.5, 1.94, -6.55, 1.22, 1.22, 0.055, "brass", "sphere");
  plant(0.48, 0, -3, 1.1);
  for (let i = -w; i <= w; i++) {
    add(black, i, h / 2, 5, 0.055, h, 0.08, "brass");
    if (i < w) add("#748e9a", i + 0.5, h / 2, 5, 1, h, 0.025, "rail");
  }
  add("#738693", 0, 0.54, pent ? 8 : 7, 2 * w, 1.1, 0.05, "rail");
  add(brass, 0, 1.11, pent ? 8 : 7, 2 * w, 0.055, 0.07, "brass");
  for (const s of [-1, 1]) plant(s * (w - 1), 0, 6.1, 1.35, true);
  cushion(4, 0.4, 6, 3, 0.74, 1, sage);
  if (pent) {
    cushion(-4, 0.4, 6, 3, 0.74, 1);
    plant(-2, 0, 7, 1);
  }
  bed(rooms[3].x);
  if (pent) lounge(rooms[6].x, -4);
  else bed(rooms[6].x);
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
  add(ivory, 1.55, 0.39, -5, 2.43, 0.78, 2.95, "marble", "tub");
  add("#5b9394", 1.55, 0.79, -5, 2.09, 0.04, 2.61, "water", "cylinder");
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
  lounge(-4, 2);
  plant(-w + 0.77, 0, 3.8, 1.6);
  add(wood, -w + 0.57, 0.3, 1.28, 0.86, 0.41, 3.4, "walnut");
  const dx = rooms[1].x;
  contact(dx, 0.025, 2, 5.2, 4.13);
  contact(w - 3.1, 0.025, 1.8, 2.8, 5.4);
  contact(1.55, 0.03, -5, 3.54, 4.09);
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
  add(sage, dx, 1.212, 2, 0.271, 0.455, 0.271, "marble", "vase");
  add(wood, w - 0.64, 0.54, 1.78, 1.16, 1.05, 5.27, "walnut");
  add(ivory, w - 0.64, 1.1, 1.78, 1.19, 0.13, 5.3, "marble");
  add(black, w - 0.65, 1.18, 1, 0.89, 0.04, 1.28);
  add(wood, w - 3.1, 0.54, 1.8, 1.36, 1.05, 3.7, "walnut");
  add(ivory, w - 3.1, 1.11, 1.8, 1.52, 0.16, 3.87, "marble");
  for (let i = 0; i < 4; i++) {
    add(wood, w - 1.7 - i, 1.3, -0.52, 0.98, 2.53, 0.77, "walnut");
    add(brass, w - 1.32 - i, 1.26, -0.12, 0.033, 1, 0.06, "brass");
  }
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
  add(black, w - 3.69, 1.69, -0.097, 0.875, 0.733, 0.068, "brass");
  add(black, w - 3.69, 0.894, -0.097, 0.875, 0.742, 0.068, "brass");
  for (const y of [1.137, 1.95])
    add(brass, w - 3.69, y, -0.043, 0.73, 0.032, 0.096, "brass");
  for (let j = 0; j < 2; j++) {
    const z = 1.15 + j * 1.44;
    add(wood, w - 4.16, 0.44, z, 0.128, 0.827, 0.128, "walnut", "cylinder");
    add(sage, w - 4.16, 0.855, z, 0.607, 0.153, 0.607, "cloth", "cylinder");
    add(brass, w - 4.16, 0.084, z, 0.522, 0.091, 0.522, "brass", "cylinder");
  }
  plant(w - 3, 1.21, 3, 0.48);
  return finish();
}
export function Dollhouse({ surfaces }: { surfaces: Surfaces }) {
  const { floor, mode, room, visit,low } = useTour();
  const get=useThree(s=>s.get)
  const inside = mode === "room";
  const plan = layout(floor);
  const [focus, setFocus] = useState(-1);
  const ref = useRef<T.Group>(null);
  const obj = useMemo(
    () => apartment(floor, inside, surfaces),
    [floor, inside, surfaces],
  );
  useEffect(() => () => dispose(obj), [obj]);
  useFrame(() => {
    if (ref.current) ref.current.position.z = motionState.slide;
  });
  const glb = assets.plans[plan.type];
  // Prepare the floor during its approach. Compile for the indoor render
  // target and spot light count before this object joins the visible scene.
  useEffect(()=>{
    if(mode!=="extract"||glb||low)return
    const {gl,camera,scene}=get()
    if(!gl.extensions.has('KHR_parallel_shader_compile')||!gl.extensions.has('EXT_color_buffer_float'))return
    const target=new T.WebGLRenderTarget(1,1,{type:T.HalfFloatType})
    const previous=gl.getRenderTarget()
    const focusLight=new T.PointLight()
    obj.add(focusLight)
    try{
      gl.setRenderTarget(target)
      void gl.compileAsync(obj,camera,scene)
    }finally{
      obj.remove(focusLight)
      gl.setRenderTarget(previous)
      target.dispose()
    }
  },[get,glb,mode,obj,low])
  if(mode==="extract")return null
  const furniture = <primitive object={obj} />;
  return (
    <group ref={ref} position-y={height(floor) + 0.26} position-z={36}>
      <PanoramaViewer
        url={inside ? assets.panoramas[plan.rooms[room].name] : undefined}
      >
        {glb ? <OptionalModel url={glb} fallback={furniture} /> : furniture}
      </PanoramaViewer>
      {mode === "plan" && (
        <pointLight
          position={[
            plan.rooms[focus]?.x ?? 0,
            1.33,
            plan.rooms[focus]?.z ?? 0,
          ]}
          intensity={focus >= 0 ? 11 : 0}
          color="#ffd18d"
          distance={4}
        />
      )}
      {mode === "plan" &&
        plan.rooms.map((r, i) => (
          <group key={i} position={[r.x, 1.33, r.z]}>
            <Html center zIndexRange={[8, 3]}>
              <button
                className="spot"
                aria-label={r.name}
                onMouseEnter={() => setFocus(i)}
                onMouseLeave={() => setFocus(-1)}
                onFocus={() => setFocus(i)}
                onBlur={() => setFocus(-1)}
                onClick={() => visit("room", i)}
              >
                <Plus size={16} />
                <span
                  style={{
                    backgroundImage:
                      "linear-gradient(transparent,#151719),url(/images/" +
                      (plan.pent ? "suite" : "room") +
                      i +
                      ".webp)",
                  }}
                >
                  {r.name}
                </span>
              </button>
            </Html>
          </group>
        ))}
    </group>
  );
}
