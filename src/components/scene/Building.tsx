import type { Surfaces } from "./materials";
import * as T from "three";
import { useMemo, useEffect, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { model, dispose, balconyGeometry } from "./model";
import { floors, assets, rooftopLevel } from "@/data/property";
import { useTour } from "@/stores/experience";
import { OptionalModel } from "./Optional";
import { motionState } from "./motionState";

export const height = (n: number) => 6 + (n - 1) * 3.4;
const ivory = "#ecdcc5",
  bronze = "#996d48",
  dark = "#38291f";
const selectable = [rooftopLevel, ...floors];
function outline(i: number) {
  if (i === rooftopLevel)
    return { width: 27, depth: 20, offset: 0, skyGarden: false };
  const skyGarden = i % 5 === 0;
  const offset = Math.sin(i * 0.49) * 1.48;
  const width = 29.65 + Math.cos(i * 0.49) * 1.48 + (skyGarden ? 1.66 : 0);
  const depth = 21.3 + Math.sin(i * 0.49) * 1.32 + (skyGarden ? 1.27 : 0);
  return { skyGarden, width, depth, offset };
}
function tower(surfaces: Surfaces, levels: number[]) {
  const { beginLevel, add, plant, border, finish, rand } = model(surfaces);
  for (const i of levels) {
    beginLevel(i);
    const y = height(i);
    const { skyGarden, width, depth, offset } = outline(i);
    const slab = (
      dy: number,
      w: number,
      h: number,
      d: number,
      color: string,
      metal = false,
    ) =>
      add(color, offset, y + dy, 0, w, h, d, metal ? "brass" : "stone", "slab");
    slab(0.02, width, skyGarden ? 0.46 : 0.36, depth, "#fffdf7");
    if (skyGarden)
      slab(-0.289, width - 0.07, 0.135, depth - 0.07, "#9d7149", true);

    slab(
      skyGarden ? 0.252 : 0.182,
      width + 0.02,
      0.042,
      depth + 0.02,
      "#c4a06e",
      true,
    );
    add(
      "#ffda9d",
      offset,
      y - (skyGarden ? 0.37 : 0.245),
      0,
      width - 0.093,
      0.038,
      depth - 0.093,
      "light",
      "slab",
    );
    slab(-0.2, width - 0.15, 0.085, depth - 0.15, bronze, true);
    slab(skyGarden ? -0.421 : -0.29, width - 0.42, 0.11, depth - 0.42, dark);
    add("#19191b", 0, y + 1.65, 0, 21.98, 3.2, 13.98);
    for (const side of [-1, 1]) {
      for (const end of [-1, 1]) {
        const tint = rand() > 0.48 ? "#a4afba" : "#67798b";
        add(
          tint,
          5.5 * end,
          y + 1.64,
          7.03 * side,
          11,
          3.22,
          1,
          "window",
          "pane",
          side > 0 ? 0 : Math.PI,
        );
        add(
          tint,
          11.03 * side,
          y + 1.64,
          end * 3.5,
          7,
          3.22,
          1,
          "window",
          "pane",
          (side * Math.PI) / 2,
        );
      }
      for (let j = -8; j <= 8; j++)
        add(dark, j * 1.375, y + 1.65, side * 7.09, 0.078, 3.32, 0.18, "brass");
      for (let j = -6; j <= 6; j++)
        add(dark, side * 11.09, y + 1.65, j * 1.16, 0.18, 3.32, 0.075, "brass");
      for (let j = 0; j < 6; j++)
        add(
          bronze,
          side * (7 + j * 0.28),
          y + 1.7,
          side * 7.45,
          0.135,
          3.4,
          0.87,
          "brass",
        );
      add(ivory, side * 11.44, y + 1.7, -side * 2, 1.25, 3.42, 3.3);
      for (let j = 0; j < 7; j++)
        add(
          bronze,
          side * 12.1,
          y + 1.7,
          -side * 2 + j * 0.37 - 1.12,
          0.23,
          3.41,
          0.13,
          "brass",
        );
      add(ivory, -side * 6.5, y + 1.7, side * 7.58, 2.35, 3.41, 1.3);
      for (let j = 0; j < 8; j++)
        add(
          "#b68b5d",
          -side * (5.45 + j * 0.29),
          y + 1.7,
          side * 8.26,
          0.1,
          3.43,
          0.28,
          "brass",
        );
      for (let j = 0; j < 4; j++) {
        const x = side * (j * 4 - 5);
        add(
          "#ffe6ca",
          x,
          y + 3,
          side * 8.23,
          0.22,
          0.04,
          0.22,
          "light",
          "cylinder",
        );
      }
      // Offset each facade's furniture and plantings to break up stacked repeats.
      if (i % 3 !== 0) {
        const x = side * (i % 2 ? 1 : -2);
        add("#dfc9a7", x, y + 0.53, side * 8.04, 2.2, 0.47, 0.87, "cloth");
        add("#ccbea4", x, y + 0.92, side * 7.7, 2.22, 0.56, 0.26, "cloth");
        add(
          "#af7b50",
          x + 1.54,
          y + 0.48,
          side * 8,
          0.56,
          0.51,
          0.56,
          "brass",
          "cylinder",
        );
      }
      // Recessed metal screens and a planted terrace at each fifth storey.
      const bay = side * (Math.floor((i - 1) / 3) % 2 ? 7.05 : -6.42);
      const front = side * (depth / 2 - 0.52);
      for (let k = -3; k <= 3; k++) {
        add(
          k === -3 || k === 3 ? "#c09a68" : "#916039",
          bay + 0.229 * k,
          y + 1.63,
          front,
          0.087,
          3.02,
          0.42,
          "brass",
          "box",
          side * 0.32,
        );
      }
      const out = offset + side * (width / 2 - 0.46);
      for (let k = -4; k <= 4; k++)
        add(
          "#ac7b4e",
          out,
          y + 1.65,
          side * (k * 0.247 - 2.6),
          0.41,
          3.08,
          0.074,
          "brass",
          "box",
          -0.31,
        );
      if (skyGarden) {
        for (let j = -1; j <= 1; j++) {
          const gx = j * 3.14 + offset;
          add(
            "#73593b",
            gx,
            y + 0.468,
            side * (depth / 2 - 0.59),
            3.18,
            0.44,
            0.83,
            "brass",
          );
          border(
            gx,
            y + 0.62,
            side * (depth / 2 - 0.77),
            3.98,
            0.95 + rand() * 0.63,
            side === 1 ? 0 : Math.PI,
          );
          border(
            out - side * 0.55,
            y + 0.32,
            j * 2.94,
            3.66,
            0.91 + rand() * 0.79,
            Math.PI / 2,
          );
        }
        plant(
          offset - side * (width / 2 - 2.54),
          y + 0.245,
          side * (depth / 2 - 2.1),
          1.3,
          true,
        );
      }
      const px = side * (rand() * 3.3 + 2.74) * (bay * side > 0 ? -1 : 1);
      add("#9e8a73", px, y + 0.46, side * (depth / 2 - 0.78), 3, 0.49, 0.74);
      border(
        px,
        y + 0.65,
        side * (depth / 2 - 0.91),
        3.55,
        1 + rand() * 0.52,
        side < 0 ? Math.PI : 0,
      );
      plant(
        offset + side * (width / 2 - 2),
        y + 0.2,
        side * (depth / 2 - 1.7),
        rand() * 0.46 + 0.91,
      );
      add("#ffcf94", 0, y + 2.99, side * 7.3, 20, 0.047, 0.07, "light");
    }
    // Wrap the curved balcony edge in individual smoked glass panels.
    const curve = new T.CurvePath<T.Vector2>();
    const W = width / 2 - 0.18,
      D = depth / 2 - 0.18,
      rx = W * 0.29,
      rz = D * 0.29;
    for (let k = 0; k < 4; k++) {
      const sx = [1, -1, -1, 1][k],
        sz = k < 2 ? 1 : -1;
      const c = new T.EllipseCurve(
        sx * (W - rx),
        sz * (D - rz),
        rx,
        rz,
        (k * Math.PI) / 2,
        ((k + 1) * Math.PI) / 2,
        false,
        0,
      );
      if (k) curve.add(new T.LineCurve(curve.getPoint(1), c.getPoint(0)));
      curve.add(c);
    }
    curve.add(new T.LineCurve(curve.getPoint(1), curve.getPoint(0)));
    const points = curve.getSpacedPoints(56);
    for (let k = 0; k < 56; k++) {
      const a = points[k],
        b = points[k + 1],
        x = offset + (a.x + b.x) / 2,
        z = (a.y + b.y) / 2;
      const yaw = -Math.atan2(b.y - a.y, b.x - a.x);
      add(
        "#395566",
        x,
        y + 0.72,
        z,
        a.distanceTo(b),
        1.05,
        1,
        "rail",
        "pane",
        yaw,
      );
      add(
        "#52402e",
        x,
        y + 1.26,
        z,
        a.distanceTo(b) + 0.02,
        0.052,
        0.06,
        "brass",
        "box",
        yaw,
      );
      if (k % 2 === 0)
        add("#67523d", offset + a.x, y + 0.73, a.y, 0.035, 1.1, 0.035, "brass");
    }
  }
  return finish();
}
// Levels occupy contiguous spans in each instance buffer. Upload only the
// selected span, always relative to its original coordinates to avoid drift.
function offsetLevel(group: T.Group, n: number, z: number) {
  for (const mesh of group.children) {
    if (!(mesh instanceof T.InstancedMesh)) continue;
    const range = mesh.userData.ranges.get(n);
    if (!range) continue;
    const [start, count] = range;
    const attr = mesh.instanceMatrix;
    for (let j = start * 16 + 14; j < (start + count) * 16; j += 16)
      attr.array[j] = mesh.userData.base[j] + z;
    attr.addUpdateRange(start * 16, count * 16);
    attr.needsUpdate = true;
    mesh.frustumCulled = z === 0;
  }
}
export function Building({ surfaces }: { surfaces: Surfaces }) {
  const { mode, floor, hover, set, visit } = useTour();
  const picked = mode === "extract" ? floor : 0;
  const movable = useRef<T.Group>(null);
  const main = useMemo(
    () => tower(surfaces, assets.floor ? [] : floors),
    [surfaces],
  );
  useEffect(() => () => dispose(main), [main]);
  const last = useRef({ floor: 0, z: 0 });
  useFrame(() => {
    const z = picked ? motionState.slide : 0;
    if (movable.current) movable.current.position.z = z;
    const prev = last.current;
    if (picked === prev.floor && z === prev.z) return;
    if (prev.floor && prev.floor !== picked) offsetLevel(main, prev.floor, 0);
    if (picked) offsetLevel(main, picked, z);
    prev.floor = picked;
    prev.z = z;
  }, -1);
  return (
    <group>
      <primitive object={main} />
      {assets.floor &&
        floors
          .filter((n) => n !== picked)
          .map((n) => (
            <OptionalModel
              key={n}
              url={assets.floor!}
              y={height(n)}
              fallback={<FloorBackup surfaces={surfaces} n={n} />}
            />
          ))}
      <group ref={movable}>
        {picked > 0 && assets.floor && (
          <OptionalModel
            url={assets.floor!}
            y={height(picked)}
            fallback={<FloorBackup surfaces={surfaces} n={picked} />}
          />
        )}
      </group>
      {mode === "building" &&
        selectable.map((n) => (
          <mesh
            key={n}
            visible={false}
            position={[
              outline(n).offset,
              height(n) + (n === rooftopLevel ? 1.85 : 1.45),
              0,
            ]}
            onPointerMove={(e) => {
              if (e.buttons) return;
              e.stopPropagation();
              if (hover !== n) set({ hover: n });
            }}
            onPointerOut={() => {
              if (useTour.getState().hover === n) set({ hover: 0 });
            }}
            onClick={(e) => {
              e.stopPropagation();
              if (e.delta >= 5) return;
              if (n === rooftopLevel) visit("amenity", 6);
              else visit("extract", n);
            }}
          >
            <boxGeometry
              args={[
                outline(n).width - 0.7,
                n === rooftopLevel ? 4.2 : 3.4,
                outline(n).depth - 0.7,
              ]}
            />
            <meshBasicMaterial
              transparent
              opacity={0}
              depthWrite={false}
              colorWrite={false}
            />
          </mesh>
        ))}
      <Highlight n={picked || hover} sliding={!!picked} />
    </group>
  );
}
function FloorBackup({ surfaces, n }: { surfaces: Surfaces; n: number }) {
  const obj = useMemo(() => tower(surfaces, [n]), [surfaces, n]);
  useEffect(() => () => dispose(obj), [obj]);
  return (
    <group>
      <primitive object={obj} />
    </group>
  );
}
function Highlight({ n, sliding }: { n: number; sliding: boolean }) {
  const ref = useRef<T.Group>(null);
  const mat = useRef<T.MeshBasicMaterial>(null);
  const line = useRef<T.MeshBasicMaterial>(null);
  const active = useRef(0);
  useFrame(({ invalidate }, dt) => {
    const g = ref.current!,
      face = mat.current!,
      edge = line.current!;
    if (!n && !g.visible) return;
    if (n && active.current !== n) {
      const { offset, width, depth } = outline(n);
      g.visible = true;
      g.scale.set(width + 0.18, 1, depth + 0.18);
      g.position.set(offset, height(n), 0);
      active.current = n;
      face.opacity = 0.015;
    }
    g.position.z = sliding ? motionState.slide : 0;
    const target = n ? (sliding ? 0.125 : 0.185) : 0;
    face.opacity = T.MathUtils.damp(
      face.opacity,
      target,
      20,
      Math.min(0.06, dt),
    );
    edge.opacity = Math.min(0.96, face.opacity * 6);
    if (Math.abs(face.opacity - target) > 0.002) invalidate();
    else if (!n) {
      g.visible = false;
      active.current = 0;
    }
  });
  const geo = useMemo(() => balconyGeometry(), []);
  useEffect(() => () => geo.dispose(), [geo]);
  return (
    <group ref={ref} visible={false}>
      <mesh geometry={geo} position-y={1.5} scale-y={3.25}>
        <meshBasicMaterial
          ref={mat}
          color="#ffbd64"
          transparent
          depthWrite={false}
          toneMapped={false}
          opacity={0}
        />
      </mesh>
      <mesh geometry={geo} position-y={0.08} scale-y={0.21}>
        <meshBasicMaterial
          ref={line}
          color="#ffe5ad"
          transparent
          depthWrite={false}
          toneMapped={false}
          opacity={0}
        />
      </mesh>
    </group>
  );
}
