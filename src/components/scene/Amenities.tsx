import { district } from "./district";
import { Pool } from "./Pool";
import type { Surfaces } from "./materials";
import { useMemo, useEffect } from "react";
import { dispose, model } from "./model";
import { useTour } from "@/stores/experience";
const black = "#241f19",
  wood = "#86583c",
  stone = "#cfbda3",
  white = "#f3ecde",
  bronze = "#a27a50";
function grounds(surfaces: Surfaces) {
  const kit = model(surfaces);
  const { add, plant, border, finish, contact, rand } = kit;
  add(stone, 0, -0.13, 0, 65, 0.3, 48, "stone", "slab");
  add(white, 0, 0.07, 0, 31, 0.15, 24, "marble", "slab");
  add(wood, 0, 5.6, 0, 30, 0.42, 22, "walnut", "slab");
  add(stone, 0, 5.94, 0, 30, 0.39, 22, "stone", "slab");
  for (const s of [-1, 1]) {
    add("#272b2c", 0, 2.8, s * 8.5, 23, 5.5, 0.1, "rail");
    add("#272b2c", s * 11.5, 2.8, 0, 0.1, 5.5, 17, "rail");
    for (let i = -5; i <= 5; i++)
      add(bronze, 2 * i, 2.8, s * 8.5, 0.11, 5.6, 0.22, "brass");
    for (let i = -4; i <= 4; i++)
      add(bronze, s * 11.5, 2.8, 2 * i, 0.22, 5.6, 0.12, "brass");
    for (const j of [-1, 1])
      add(stone, s * 10, 2.7, 7.6 * j, 1.2, 5.55, 1.25, "marble");
    add(wood, s * 6, 2.07, 0, 6, 4.14, 0.55, "walnut");
    add(wood, s * 7, 0.25, 5, 3.4, 0.27, 1.26, "walnut", "soft");
    add(white, s * 7, 0.553, 5, 3.64, 0.391, 1.45, "cloth", "soft");
    add(white, s * 7, 0.89, 4.44, 3.64, 0.94, 0.31, "cloth", "soft");
    for (let j = -1; j <= 1; j++)
      add(
        j === 0 ? "#967751" : "#585d4f",
        s * 7 + j,
        1,
        4.78,
        0.72,
        0.65,
        0.3,
        "cloth",
        "pillow",
        0,
        0.09 * j,
        -0.15,
      );
    for (let j = 0; j < 9; j++) {
      border(
        s * (6.2 + j * 0.94),
        0.02,
        19.25,
        0.96 + rand(),
        0.66 + rand() * 0.38,
      );
      border(
        s * (6.2 + j * 1.23),
        0.02,
        -11,
        0.95 + rand(),
        0.86 + rand() * 0.57,
      );
    }
    plant(s * 5, 0.16, 10.65, 1.91);
    plant(s * 4.04, 0.16, 3.8, 1.69);
    add(bronze, s * 4, 1.89, 15, 0.57, 3.76, 0.58, "brass");
    for (let j = -3; j <= 3; j++)
      add(wood, s * 4 + j * 0.079, 2, 15.32, 0.049, 4, 0.057, "walnut");
    for (let j = 0; j < 4; j++) {
      add(
        "#e8b972",
        s * 3.22,
        4.015,
        11 + j * 1.4,
        0.189,
        0.032,
        0.189,
        "light",
        "cylinder",
      );
      add(black, s * 5.09, 0.38, 12 + j * 2, 0.154, 0.76, 0.154, "brass");
      add(white, s * 5.09, 0.75, 12 + j * 2, 0.177, 0.145, 0.177, "light");
    }

    plant(s * 9, 0.14, 4, 2);
    add(bronze, s * 4, 2.15, 15, 0.48, 4.3, 0.48, "brass");
    add("#31818b", s * 9, 0.16, 15, 7, 0.08, 8, "water", "slab");
    for (let i = 0; i < 6; i++) {
      add(white, s * (6 + i), 0.24, 16, 0.09, 0.1, 0.1, "light");
      plant(s * (14 + i * 2.8), 0, 19 + rand() * 2, 3.6, true);
    }
  }
  contact(0, 0.147, 2, 9.56, 3.1);
  add(wood, 0, 4.3, 12, 11, 0.55, 10, "walnut");
  add("#fffcef", 0, 4, 16.7, 11, 0.09, 0.06, "light");
  add(white, 0, 0.76, 2, 6, 1.27, 1.3, "marble", "soft");
  add(wood, 0, 0.57, 2.7, 5.4, 0.78, 0.15, "walnut");
  add("#503421", 0, 2.8, -1, 19, 5.5, 0.32, "walnut");
  for (let i = -20; i <= 20; i++)
    add(bronze, i * 0.44, 2.8, -0.77, 0.09, 5.55, 0.25, "brass");
  for (let i = -4; i <= 4; i++) {
    add(bronze, i, 4.6, 2, 0.035, 2, 0.035, "brass");
    add(
      white,
      i,
      3.67 + Math.cos(i) * 0.33,
      2,
      0.49,
      0.5,
      0.5,
      "light",
      "sphere",
    );
  }
  for (let j = -20; j <= 20; j++)
    add(wood, j * 0.232, 4.008, 12, 0.128, 0.076, 8.83, "walnut");
  for (let j = -3; j <= 3; j++)
    add(white, 0, 0.051, 18 + j * 1.72, 7, 0.081, 1.69, "stone");
  add(white, 0, 2.88, -0.48, 6.2, 4.25, 0.17, "marble");
  add(bronze, 0, 3.2, -0.346, 3.48, 1.98, 0.119, "brass");
  add(white, 0, 3.2, -0.263, 3.39, 1.85, 1, "painting", "pane");
  for (const s of [-1, 1]) {
    add(black, s * 1.94, 1.472, 2, 0.81, 0.057, 0.48, "brass");
    add(
      black,
      s * 1.94,
      1.71,
      2,
      0.84,
      0.49,
      0.06,
      "brass",
      "box",
      0,
      0,
      -0.35,
    );
    add(bronze, s * 1.94, 1.71, 2.05, 0.106, 0.13, 0.037, "brass", "sphere");
    add("#f5e1c6", s * 0.63, 1.699, 2, 0.31, 0.63, 0.31, "marble", "vase");
  }
  // Pool deck, garden and wellness pavilion
  add("#388d98", 21, 0.08, 1, 9, 0.13, 23, "water", "slab");
  for (let i = 0; i < 7; i++) {
    const z = i * 3 - 9;
    contact(28, 0.03, z, 5.61, 2.42);
    contact(-21, 0.031, i * 4 - 12, 13, 4);
    add(wood, 28, 0.244, z, 3.32, 0.21, 1.37, "walnut", "soft");
    for (const side of [-1, 1]) {
      add(wood, 28 + side * 1.29, 0.1, z, 0.194, 0.2, 1.2, "walnut");
      add(white, 21 + side * 4.716, 0.129, z, 0.401, 0.204, 2.98, "stone");
    }
    add(white, 27.54, 0.439, z, 2.29, 0.2, 1.32, "cloth", "soft");
    add(white, 29, 0.935, z, 0.216, 1.426, 1.32, "cloth", "soft", 0, -0.665);
    add(
      "#8d967a",
      28.738,
      1.019,
      z,
      0.23,
      0.34,
      1.19,
      "cloth",
      "pillow",
      0,
      -0.68,
    );
    add(
      "#ded6c6",
      27.06,
      0.683,
      z,
      0.29,
      1.163,
      0.29,
      "cloth",
      "cylinder",
      0,
      0,
      1.571,
    );
    add(
      bronze,
      27.71,
      0.294,
      z + 1.29,
      0.673,
      0.571,
      0.673,
      "brass",
      "cylinder",
    );
    add(
      white,
      27.71,
      0.597,
      z + 1.29,
      0.744,
      0.062,
      0.744,
      "marble",
      "cylinder",
    );
    if (i % 2 === 0) {
      add(
        bronze,
        28.25,
        1.618,
        z + 1.329,
        0.069,
        3.213,
        0.069,
        "brass",
        "cylinder",
      );
      add(white, 28.25, 3.19, z + 1.329, 4.41, 0.735, 4.41, "cloth", "shade");
    }
    add("#515838", -21, 0.25, i * 4 - 12, 8, 0.56, 2.3, "stone", "slab");
    plant(-21 + (i % 2 ? 1 : -1), 0.5, i * 4 - 12, 2.4 + rand() * 1.3, true);
    for (let j = -2; j <= 2; j++)
      border(-21 + j * 1.3, 0.43, i * 4 - 11.7, 2.5, 1 + rand() * 0.72);
    border(30.4, 0.01, i * 3 - 9, 4.5, 1.6 + rand(), Math.PI / 2);
    border(13.9, 0.06, i * 3 - 9, 4.3, 1.3, Math.PI / 2);
  }
  for (let n = -4; n <= 4; n++) {
    add(white, 21 + n, 0.129, -10.735, 0.984, 0.204, 0.41, "stone");
    border(21 + n * 1.44, 0.024, -13.18, 3.24, 1.41 + rand());
    if (n % 2 === 0) plant(21 + n * 1.56, 0.035, -16, 2.59 + rand(), true);
    add(white, -27, 0.04, n * 3.04, 2.94, 0.09, 3.019, "stone");
    border(-29.85, 0.04, n * 3.07, 4.19, 1.5, Math.PI / 2);
    add(black, -25.68, 0.51, n * 3.07, 0.119, 1, 0.119, "brass");
    add(white, -25.68, 0.973, n * 3.07, 0.131, 0.189, 0.131, "light");
  }
  for (const s of [-1, 1])
    for (let j = 0; j < 19; j++) {
      border(
        s * (j * 1.77 + 0.89),
        -0.03,
        -21.68 + rand(),
        3.65,
        1.64 + rand(),
      );
      if (j > 3)
        border(s * (j * 1.93), -0.03, 23 + rand(), 3.75, 1.56 + rand());
    }
  add(wood, 0, 4, -16, 17, 0.4, 9, "walnut");
  add(wood, 0, 2, -20, 17, 4, 0.4, "walnut");
  for (let i = -2; i <= 2; i++) {
    add(
      white,
      i * 2.8,
      0.267,
      -17.25,
      1.39,
      0.265,
      0.264,
      "cloth",
      "cylinder",
      0,
      1.571,
    );
    add(bronze, i * 2.8, 2.319, -19.632, 2.48, 2.48, 0.132, "brass", "sphere");
    add(
      "#85908d",
      i * 2.8,
      2.319,
      -19.582,
      2.339,
      2.339,
      0.122,
      "rail",
      "sphere",
    );
    add(white, i * 2.8, 3.734, -16, 0.11, 0.08, 6.31, "light");
    add("#484746", i * 2.8, 0.1, -16, 1.6, 0.14, 3, "cloth", "soft");
    add("#a89375", i * 2.8, 0.78, -18, 1.4, 1.4, 1.4, "cloth", "sphere");
    add(bronze, i * 2.8, 2, -12, 0.18, 4, 0.19, "brass");
  }
  for (const s of [-1, 1]) plant(s * 7.61, 0.023, -17.92, 1.84);
  district(kit);
  // Roof crown
  add(white, 0, 74, 0, 27, 0.46, 20, "stone", "slab");
  add(bronze, 0, 73.69, 0, 26.8, 0.21, 19.9, "brass", "slab");
  add("#42372b", 0, 75.9, -2, 18, 3.5, 8, "window");
  add(stone, 0, 77.83, -2, 22, 0.45, 12, "stone", "slab");
  add(wood, 0, 77.5, -2, 21.8, 0.24, 11.8, "walnut", "slab");
  for (let i = -10; i <= 10; i++) {
    add(bronze, i * 0.86, 75.86, 2, 0.12, 3.6, 0.2, "brass");
    add("#f6cf90", i * 0.86, 77.29, 2, 0.74, 0.075, 0.15, "light");
  }
  for (const s of [-1, 1]) {
    for (let j = -3; j < 4; j++)
      plant(s * 11.5, 74.2, j * 2, 1.1 + rand() * 0.9, true);
    add(wood, s * 3, 74.416, 5.5, 1.27, 0.36, 3.97, "walnut", "soft");
    add(white, s * 3, 74.719, 5.5, 1.4, 0.318, 4, "cloth", "soft");
    add(white, s * 3.52, 74.94, 5.5, 0.34, 0.97, 3.94, "cloth", "soft");
    for (let j = -2; j <= 2; j++)
      add(
        j % 2 === 0 ? "#916e48" : "#68644c",
        s * 3.22,
        75.07,
        5.5 + 0.71 * j,
        0.679,
        0.621,
        0.345,
        "cloth",
        "pillow",
        -s * 1.57,
        j * 0.07,
        -0.21,
      );
    border(s * 6, 74.25, 5.47, 4.65, 1.56, Math.PI / 2);
    plant(s * 7, 74.25, 4.1, 1.64);
  }
  // Stepped crown with a glazed lantern, bronze roof screen and open pergola.
  add(bronze, 0, 78.103, -2, 21.89, 0.106, 11.89, "brass", "slab");
  add("#ffdda3", 0, 77.587, -2, 22.055, 0.104, 12.055, "light", "slab");
  add(white, 0, 78.18, -2, 21.18, 0.11, 11.22, "stone", "slab");
  add("#617888", 0, 79.31, -3, 13.8, 2.16, 6.2, "window");
  for (const s of [-1, 1]) {
    for (let i = -9; i <= 9; i++)
      add(
        "#a37545",
        i * 0.742,
        79.29,
        -3 + s * 3.23,
        0.105,
        2.21,
        0.35,
        "brass",
      );
    for (let i = -4; i <= 4; i++)
      add(
        "#bc945d",
        s * 7.02,
        79.29,
        -3 + i * 0.721,
        0.29,
        2.21,
        0.093,
        "brass",
      );
    for (let i = -2; i <= 2; i++)
      add(wood, s * 8.74, 78.42, -2 + i * 1.7, 1.22, 0.42, 1.72, "walnut");
    border(s * 8.74, 78.61, -2, 6.89, 1.37, Math.PI / 2);
  }
  add(wood, 0, 80.45, -3, 16.45, 0.25, 8.49, "walnut", "slab");
  add("#ffdb93", 0, 80.63, -3, 16.28, 0.13, 8.32, "light", "slab");
  add(stone, 0, 80.81, -3, 16.52, 0.26, 8.52, "stone", "slab");
  for (let j = -8; j <= 8; j++)
    add(bronze, j * 0.86, 81.05, -3, 0.17, 0.26, 6.61, "brass");
  for (let j = -6; j <= 6; j++)
    add(wood, j * 1.02, 77.74, 5, 0.16, 0.24, 4.95, "walnut");
  add(bronze, 0, 77.79, 7.46, 12.8, 0.31, 0.34, "brass");
  for (const s of [-1, 1])
    add(bronze, s * 6.19, 76, 7.46, 0.21, 3.64, 0.23, "brass");
  for (const side of [-1, 1]) {
    for (let k = -5; k <= 5; k++)
      add(bronze, side * 9.04, 75.86, -2 + k * 0.76, 0.15, 3.6, 0.11, "brass");
    for (const z of [3.35, 7.69]) {
      add(black, side * 4.24, 74.62, z, 0.46, 0.77, 0.46, "brass");
      add("#ffe1a7", side * 4.24, 74.78, z, 0.473, 0.356, 0.473, "light");
    }
  }
  for (let i = -5; i <= 5; i++)
    add(bronze, i * 2.1, 74.82, 9, 0.052, 1.23, 0.12, "brass");
  add(bronze, 0, 75.45, 9, 21.1, 0.068, 0.13, "brass");
  add(wood, 0, 74.54, 5.5, 1.5, 0.58, 1.5, "walnut", "cylinder");
  add(bronze, 0, 74.81, 5.5, 2, 0.081, 2, "brass", "cylinder");
  add(white, 0, 74.89, 5.5, 2.03, 0.105, 2.03, "marble", "cylinder");
  plant(-0.25, 74.944, 5.5, 0.56);
  for (const z of [5.16, 5.49]) {
    add(bronze, 0.41, 74.986, z, 0.24, 0.073, 0.24, "brass", "cylinder");
    add("#ffecbd", 0.41, 75.08, z, 0.17, 0.167, 0.17, "light", "cylinder");
  }
  add("#849597", 0, 74.8, 9, 21, 1.23, 0.09, "rail");
  return finish();
}
export function Amenities({ surfaces }: { surfaces: Surfaces }) {
  const near = useTour((s) => s.mode === "amenity");
  const obj = useMemo(() => grounds(surfaces), [surfaces]);
  useEffect(() => () => dispose(obj), [obj]);
  const pool = useTour((s) => s.amenity === 4 && !s.low);
  return (
    <>
      <primitive object={obj} />
      {near && pool && <Pool />}
    </>
  );
}
