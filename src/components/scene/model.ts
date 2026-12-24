import { sharedMaterialFor, type Surfaces } from "./materials";
import type { Room } from "@/data/residences";
import * as T from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
export type Finish =
  | "stone"
  | "brass"
  | "window"
  | "light"
  | "rail"
  | "water"
  | "walnut"
  | "marble"
  | "cloth"
  | "leaves"
  | "canopy"
  | "grass"
  | "oak"
  | "plaster"
  | "painting"
  | "contact";
type Form = "club" | "crescent" | "pebble" | "arch" | "halo" | "lantern";
type Shape =
  | Form
  | "box"
  | "soft"
  | "sphere"
  | "cylinder"
  | "slab"
  | "pane"
  | "frond"
  | "leaf"
  | "pillow"
  | "vase"
  | "shade"
  | "tub"
  | "spindle"
  | "curtain"
  | "throw";
export type Collection = Record<string, T.Object3D>;
// Shape contours never change per batch; only instance matrices and per-instance
// attributes do. Reuse immutable CPU prototypes, cloning buffer geometry so each
// mesh still owns its attributes and can be safely disposed when leaving a floor.
const templates = new Map<Shape, T.BufferGeometry>();
function geometry(shape: Shape, kit?: Collection) {
  const asset = kit?.[shape];
  if (asset instanceof T.Mesh) {
    if (!asset.geometry.boundingSphere) asset.geometry.computeBoundingSphere();
    return (asset.geometry as T.BufferGeometry).clone();
  }
  let source = templates.get(shape);
  if (!source) {
    source = makeGeometry(shape);
    source.computeBoundingSphere();
    templates.set(shape, source);
  }
  return source.clone();
}
function makeGeometry(shape: Shape) {
  switch (shape) {
    case "pillow": {
      const g = new RoundedBoxGeometry(1, 1, 1, 2, 0.23);
      const p = g.attributes.position;
      for (let i = 0; i < p.count; i++) {
        const x = p.getX(i),
          y = p.getY(i),
          z = p.getZ(i);
        const bulge = (1 - 3.96 * x * x) * (1 - 3.96 * y * y);
        p.setXYZ(
          i,
          x * (1 + 0.1 * y * y),
          y * (1 - 0.09 * Math.cos(x * 6)),
          z * (0.67 + 0.6 * bulge + 0.07 * Math.sin(x * 23) * Math.cos(y * 16)),
        );
      }
      g.computeVertexNormals();
      return g;
    }
    case "curtain": {
      const g = new T.PlaneGeometry(1, 1, 64, 8);
      const p = g.attributes.position;
      for (let i = 0; i < p.count; i++) {
        const x = p.getX(i),
          drop = 0.5 - p.getY(i);
        const angle = 14 * Math.PI * x + 0.32 * Math.sin(x * 17 + drop * 2.5);
        p.setXYZ(
          i,
          x * (0.88 + 0.12 * drop),
          0.5 - drop + 0.003 * Math.cos(angle) * drop,
          (0.35 + 0.1 * drop) * Math.cos(angle) + 0.08 * Math.sin(angle * 2),
        );
      }
      g.computeVertexNormals();
      return g;
    }
    case "throw": {
      const g = new T.PlaneGeometry(1, 1, 64, 24);
      const p = g.attributes.position;
      for (let i = 0; i < p.count; i++) {
        const x = p.getX(i),
          z = p.getY(i);
        const edge = Math.max(Math.abs(x) - 0.398, 0);
        p.setXYZ(
          i,
          Math.sign(x) *
            (Math.min(0.4, Math.abs(x)) + 0.011 * Math.tanh(edge * 46)),
          0.031 * Math.sin(x * 62 + z * 4 + 1.3 * Math.sin(14 * x + 3 * z)) +
            0.017 * Math.sin(x * 137 - z * 7) -
            edge * 8,
          z + 0.011 * Math.sin(30 * x) + 0.021 * Math.sin(11 * x + z * 2),
        );
      }
      g.computeVertexNormals();
      return g;
    }
    case "shade":
    case "vase":
    case "tub": {
      const profile =
        shape === "vase"
          ? [
              [0, 0],
              [0.34, 0],
              [0.48, 0.09],
              [0.5, 0.36],
              [0.44, 0.56],
              [0.22, 0.76],
              [0.18, 0.87],
              [0.19, 1],
              [0.12, 1],
              [0.12, 0.86],
            ]
          : shape === "shade"
            ? [
                [0, 0.98],
                [0.12, 1],
                [0.28, 0.89],
                [0.44, 0.62],
                [0.5, 0.32],
                [0.5, 0.08],
                [0.47, 0.05],
                [0.45, 0.18],
                [0.28, 0.61],
                [0, 0.8],
              ]
            : [
                [0, 0],
                [0.37, 0],
                [0.43, 0.12],
                [0.495, 0.74],
                [0.5, 0.96],
                [0.49, 1],
                [0.46, 1],
                [0.44, 0.95],
                [0.37, 0.34],
                [0.34, 0.23],
                [0, 0.21],
              ];
      return new T.LatheGeometry(
        profile.map(([x, y]) => new T.Vector2(x, y - 0.5)),
        32,
      );
    }
    case "soft":
      return new RoundedBoxGeometry(1, 1, 1, 1, 0.12);
    case "sphere":
      return new T.SphereGeometry(0.5, 16, 10);
    case "frond": {
      // A bowed date-palm frond, with a raised midrib and split pinnae.
      const vertices: number[] = [];
      for (const side of [-1, 1]) {
        const point = (t: number, edge: number) => {
          const width = edge * Math.sin(Math.PI * t) ** 0.62;
          vertices.push(
            t + width * 0.104,
            0.36 * Math.sin(Math.PI * t) - 0.23 * t * t - 0.107 * width,
            side * width * 0.145,
          );
        };
        for (let k = 0; k < 18; k++) {
          const t = k / 18,
            u = (k + 1) / 18;
          point(t, 0);
          point(t, 1);
          point(u, 0);
          point(u, 0);
          point(t, 1);
          point(u - 0.014, 1);
        }
      }
      const g = new T.BufferGeometry();
      g.setAttribute("position", new T.Float32BufferAttribute(vertices, 3));
      g.computeVertexNormals();
      return g;
    }
    case "leaf": {
      const g = new T.PlaneGeometry(1, 1, 6, 3);
      const p = g.attributes.position;
      for (let i = 0; i < p.count; i++) p.setZ(i, p.getX(i) ** 2 * 0.65);
      g.computeVertexNormals();
      return g;
    }
    case "spindle":
      return new T.CylinderGeometry(0.5, 0.5, 1, 10);
    case "cylinder":
      return new T.CylinderGeometry(0.5, 0.5, 1, 24);
    case "pane":
      return new T.PlaneGeometry();
    case "slab": {
      const path = new T.Shape();
      const r = 0.145;
      path.moveTo(-0.5 + r, -0.5);
      path.lineTo(0.5 - r, -0.5);
      path.absarc(0.5 - r, -0.5 + r, r, -Math.PI / 2, 0, false);
      path.lineTo(0.5, 0.5 - r);
      path.absarc(0.5 - r, 0.5 - r, r, 0, Math.PI / 2, false);
      path.lineTo(-0.5 + r, 0.5);
      path.absarc(-0.5 + r, 0.5 - r, r, Math.PI / 2, Math.PI, false);
      path.lineTo(-0.5, -0.5 + r);
      path.absarc(-0.5 + r, -0.5 + r, r, Math.PI, Math.PI * 1.5, false);
      return new T.ExtrudeGeometry(path, {
        depth: 1,
        bevelEnabled: false,
        curveSegments: 6,
      })
        .translate(0, 0, -0.5)
        .rotateX(-Math.PI / 2);
    }
    default:
      return new T.BoxGeometry();
  }
}
export function model(maps: Surfaces, kit?: Collection) {
  const group = new T.Group();
  // Bake each room's frame into the instance matrices so that furnishings
  // in different wings can share one draw call and one material.
  let frame:
    | {
        x: number;
        z: number;
        ox: number;
        oz: number;
        sx: number;
        sz: number;
        yaw: number;
        cos: number;
        sin: number;
      }
    | undefined;
  function place(room?: Room, width = 1, depth = 1, ox = 0, oz = 0) {
    frame = room && {
      x: room.x,
      z: room.z,
      ox,
      oz,
      sx: room.span / width,
      sz: room.run / depth,
      yaw: room.yaw,
      cos: Math.cos(room.yaw),
      sin: Math.sin(room.yaw),
    };
  }
  let level = 0;
  const beginLevel = (n: number) => {
    level = n;
    seed = n * 2371 + 29;
  };
  const batches = new Map<
    string,
    {
      shape: Shape;
      finish: Finish;
      matrices: T.Matrix4[];
      colors: T.Color[];
      ranges: Map<number, [number, number]>;
    }
  >();
  const cachedColors = new Map<string, T.Color>();
  const translation = new T.Vector3(),
    rotation = new T.Quaternion(),
    angles = new T.Euler(),
    dimensions = new T.Vector3();
  let seed = 29;
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  function add(
    color: string,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    finish: Finish = "stone",
    shape: Shape = "box",
    yaw = 0,
    roll = 0,
    pitch = 0,
  ) {
    if (frame) {
      const { ox, oz, cos, sin, sx, sz } = frame;
      const dx = (x - ox) * sx,
        dz = (z - oz) * sz;
      x = frame.x + dx * cos + dz * sin;
      z = frame.z + dz * cos - dx * sin;
      // Use local axes for armchairs, side panels and floor shadow cards.
      const turned = Math.abs(Math.sin(yaw)) > 0.707;
      w *= turned ? sz : sx;
      if (shape === "pane" && Math.abs(pitch) > 1.5) h *= turned ? sx : sz;
      else d *= turned ? sx : sz;
      yaw += frame.yaw;
    }
    if (shape === "cylinder" && Math.max(w, d) < 0.35) shape = "spindle";
    const id = shape + finish;
    if (!batches.has(id))
      batches.set(id, {
        shape,
        finish,
        matrices: [],
        colors: [],
        ranges: new Map(),
      });
    const b = batches.get(id)!;
    if (level) {
      const r = b.ranges.get(level);
      if (r) r[1]++;
      else b.ranges.set(level, [b.colors.length, 1]);
    }
    let tint = cachedColors.get(color);
    if (!tint) {
      tint = new T.Color(color);
      cachedColors.set(color, tint);
    }
    b.colors.push(tint);
    b.matrices.push(
      new T.Matrix4().compose(
        translation.set(x, y, z),
        rotation.setFromEuler(angles.set(pitch, yaw, roll, "YXZ")),
        dimensions.set(w, h, d),
      ),
    );
  }
  function plant(x: number, y: number, z: number, s = 1, tree = false) {
    if (tree) {
      const angle = rand() * Math.PI;
      for (let i = 0; i < 3; i++)
        add(
          i === 1 ? "#c5d1b9" : "#ffffff",
          x,
          y + 0.97 * s,
          z,
          2.04 * s,
          2.14 * s,
          s,
          "canopy",
          "leaf",
          i * 1.047 + angle,
          0,
          i === 0 ? -0.14 : 0.09,
        );
      return;
    }
    add(
      "#c2b5a5",
      x,
      y + 0.239 * s,
      z,
      0.56 * s,
      0.5 * s,
      0.56 * s,
      "stone",
      "tub",
    );
    add(
      "#231d16",
      x,
      y + 0.435 * s,
      z,
      0.48 * s,
      0.035 * s,
      0.48 * s,
      "plaster",
      "cylinder",
    );
    const yaw = rand() * Math.PI;
    for (let i = 0; i < 3; i++)
      add(
        i === 1 ? "#b1c093" : "#ffffff",
        x,
        y + s * (1.14 - i * 0.045),
        z,
        s * (1.23 + i * 0.08),
        s * (1.54 - i * 0.09),
        s * 0.9,
        "leaves",
        "leaf",
        yaw + i * 1.047,
        0,
        0.13,
      );
  }
  function border(
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    yaw = 0,
  ) {
    for (let i = 0; i < 3; i++)
      add(
        i === 1 ? "#b8c594" : "#f3f1d6",
        x + Math.sin(yaw) * 0.23 * i,
        y + h * (0.41 + 0.04 * i),
        z + Math.cos(yaw) * 0.23 * i,
        w * (1 - 0.08 * i),
        h * (1 + 0.04 * i),
        h,
        "grass",
        "leaf",
        yaw + (i - 1) * 0.25,
        0,
        (i - 1) * 0.26,
      );
  }
  function* finishSteps(): Generator<void, T.Group, void> {
    let complete = false;
    try {
      for (const {
        shape,
        finish: f,
        matrices,
        colors,
        ranges,
      } of batches.values()) {
        const material = sharedMaterialFor(
          f,
          maps,
          ["curtain", "throw", "shade", "tub", "vase", "frond"].includes(shape),
        );
        const m = new T.InstancedMesh(
          geometry(shape, kit),
          material,
          matrices.length,
        );
        matrices.forEach((matrix, i) => {
          m.setMatrixAt(i, matrix);
          m.setColorAt(i, colors[i]);
        });
        // Keep UV offsets and window variation attached to the original level
        // while the translation column moves during extraction.
        if (
          [
            "stone",
            "walnut",
            "oak",
            "cloth",
            "marble",
            "rail",
            "window",
          ].includes(f)
        ) {
          const originZ = Float32Array.from(
            matrices,
            (matrix) => matrix.elements[14],
          );
          m.geometry.setAttribute(
            "originZ",
            new T.InstancedBufferAttribute(originZ, 1),
          );
        }
        if (ranges.size) {
          m.userData.ranges = ranges;
          m.userData.base = m.instanceMatrix.array.slice();
          m.instanceMatrix.setUsage(T.DynamicDrawUsage);
        }
        m.receiveShadow = true;
        m.castShadow = ![
          "light",
          "rail",
          "window",
          "leaves",
          "contact",
        ].includes(f);
        // Avoid the first camera render computing every instance bound.
        m.computeBoundingSphere();
        group.add(m);
        yield;
      }
      complete = true;
      return group;
    } finally {
      // Cancelling a partial floor releases even not-yet-uploaded objects.
      if (!complete) dispose(group);
    }
  }
  function contact(x: number, y: number, z: number, w: number, d: number) {
    add(
      "#211810",
      x,
      y + 0.004,
      z,
      w,
      d,
      1,
      "contact",
      "pane",
      0,
      0,
      -Math.PI / 2,
    );
  }
  function finish() {
    const build = finishSteps();
    let step = build.next();
    while (!step.done) step = build.next();
    return step.value;
  }
  return {
    beginLevel,
    add,
    plant,
    border,
    finish,
    finishSteps,
    rand,
    contact,
    place,
  };
}
export function dispose(group: T.Group) {
  group.traverse((obj) => {
    if (obj instanceof T.InstancedMesh) {
      obj.dispose();
      obj.geometry.dispose();
      const mat = obj.material as T.MeshStandardMaterial;
      if (!mat.userData.worldShared) {
        if (mat.map instanceof T.CanvasTexture) mat.map.dispose();
        mat.dispose();
      }
    }
  });
}
export function balconyGeometry() {
  return geometry("slab");
}
