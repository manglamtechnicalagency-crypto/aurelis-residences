import { SceneBlend } from "./SceneBlend";
import { InteriorPass } from "./InteriorPass";
import { MotionResolution } from "./MotionResolution";
import { maps, prepare } from "./materials";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import {
  useGLTF,
  useTexture,
  ContactShadows,
  useProgress,
} from "@react-three/drei";
import * as T from "three";
import { Suspense, useEffect, useState } from "react";
import { useTour } from "@/stores/experience";
import { CameraController } from "./CameraController";
import { Lighting } from "./Lighting";
import { Building, height } from "./Building";
import { Amenities } from "./Amenities";
import { Dollhouse } from "./Dollhouse";
import { Guard } from "./Optional";
const collection = "/models/collection.glb";
useGLTF.preload(collection, false, false);
function World() {
  const mode = useTour((s) => s.mode),
    floor = useTour((s) => s.floor),
    low = useTour((s) => s.low),
    ready = useTour((s) => s.ready),
    set = useTour((s) => s.set);
  const apartment = mode === "plan" || mode === "room";
  const supported = useThree((s) =>
    s.gl.extensions.has("EXT_color_buffer_float"),
  );
  const composited = apartment && !low && supported;
  const surfaces = useTexture(maps, prepare);
  const { nodes } = useGLTF(collection, false, false);
  useFrame(() => {
    if (!ready) set({ ready: true });
  });
  return (
    <>
      <CameraController />
      <MotionResolution composited={composited} />
      {composited && <InteriorPass />}
      <SceneBlend composited={composited} />
      <Lighting map={surfaces.sky} />
      {(apartment || mode === "extract") && (
        <>
          <Dollhouse surfaces={surfaces} forms={nodes} />
          {mode === "plan" && !low && (
            <ContactShadows
              key={floor}
              position={[0, height(floor) - 0.25, 36]}
              scale={34}
              resolution={256}
              frames={1}
              blur={2.4}
              opacity={0.7}
              far={5}
            />
          )}
        </>
      )}
      <group visible={!apartment}>
        <Building surfaces={surfaces} />
        <Amenities surfaces={surfaces} />
      </group>
    </>
  );
}
export default function Experience() {
  const low = useTour((s) => s.low),
    set = useTour((s) => s.set);
  const [limit, setLimit] = useState(1.5);
  const progress = useProgress((s) => s.progress);
  useEffect(() => {
    set({ progress: Math.round(progress) });
  }, [progress, set]);
  useEffect(() => {
    if (navigator.hardwareConcurrency <= 4) set({ low: true });
    const check = () => setLimit(innerWidth < 800 ? 1.1 : 1.55);
    check();
    window.addEventListener("resize", check);
    return () => window.removeEventListener("resize", check);
  }, [set]);
  const fail = () => set({ failed: true, ready: false });
  return (
    <Guard fallback={null} onFail={fail}>
      <Canvas
        shadows="percentage"
        frameloop="demand"
        dpr={low ? 0.83 : [1, limit]}
        camera={{ near: 0.025, far: 420 }}
        gl={{ antialias: true, toneMapping: T.ACESFilmicToneMapping }}
        onCreated={({ gl }) => {
          gl.domElement.addEventListener("webglcontextlost", (ev) => {
            ev.preventDefault();
            fail();
          });
        }}
      >
        <Suspense fallback={null}>
          <World />
        </Suspense>
      </Canvas>
    </Guard>
  );
}
