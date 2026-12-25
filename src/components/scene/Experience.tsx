import { SceneBlend } from "./SceneBlend";
import { InteriorPass } from "./InteriorPass";
import { MotionResolution } from "./MotionResolution";
import { maps, prepare, releaseWorldMaterials } from "./materials";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useGLTF, useTexture, useProgress } from "@react-three/drei";
import * as T from "three";
import { Suspense, useEffect, useState } from "react";
import { layout } from "@/data/property";
import { useTour } from "@/stores/experience";
import { CameraController } from "./CameraController";
import { Lighting } from "./Lighting";
import { Building, height } from "./Building";
import { Amenities } from "./Amenities";
import { Dollhouse, useApartmentModels } from "./Dollhouse";
import { Guard } from "./Optional";
const collection = "/models/collection.glb";
useGLTF.preload(collection, false, false);
function World() {
  const mode = useTour((s) => s.mode),
    floor = useTour((s) => s.floor),
    low = useTour((s) => s.low),
    ready = useTour((s) => s.ready),
    set = useTour((s) => s.set);
  const plan = layout(floor);
  const apartment = mode === "plan" || mode === "room";
  const supported = useThree((s) =>
    s.gl.extensions.has("EXT_color_buffer_float"),
  );
  // Use one colour pipeline across modes, so switching to a residence doesn't
  // trigger a second family of PBR programs or an MSAA framebuffer allocation.
  const composited = !low && supported;
  const surfaces = useTexture(maps, prepare);
  const { nodes } = useGLTF(collection, false, false);
  const models = useApartmentModels(surfaces, nodes);
  useEffect(() => () => releaseWorldMaterials(surfaces), [surfaces]);
  useFrame(() => {
    if (
      !ready &&
      (!apartment ||
        models.get(floor + (mode === "room" ? ":room" : ":plan"))?.ready)
    )
      set({ ready: true });
  }, 3);
  return (
    <>
      <CameraController />
      <MotionResolution composited={composited} />
      {composited && <InteriorPass />}
      <SceneBlend composited={composited} />
      <Lighting map={surfaces.sky} />
      {apartment && (
        <>
          <Dollhouse key={floor} models={models} />
          {mode === "plan" && !low && (
            <mesh
              position={[0, height(floor) - 0.32, 36 + (plan.terrace - 2) / 2]}
              rotation-x={-Math.PI / 2}
            >
              <planeGeometry
                args={[plan.w * 2.65, (12 + plan.terrace) * 1.33]}
              />
              <shaderMaterial
                transparent
                depthWrite={false}
                toneMapped={false}
                vertexShader="varying vec2 st; void main(){st=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}"
                fragmentShader="varying vec2 st;void main(){vec2 d=abs(st*2.-1.);float a=(1.-smoothstep(.61,.99,d.x))*(1.-smoothstep(.61,.99,d.y));gl_FragColor=vec4(.024,.019,.017,.52*a);}"
              />
            </mesh>
          )}
        </>
      )}
      <group visible={!apartment}>
        <Building surfaces={surfaces} forms={nodes} />
        <Amenities surfaces={surfaces} />
      </group>
    </>
  );
}
export default function Experience() {
  const low = useTour((s) => s.low),
    mode = useTour((s) => s.mode),
    set = useTour((s) => s.set);
  // Give the exterior its own pixel budget. Its repeated thin railings need
  // more samples than broad interior surfaces, including in reduced quality.
  const [limits, setLimits] = useState({
    standard: 1,
    exterior: 1,
    reduced: 1,
  });
  const progress = useProgress((s) => s.progress);
  useEffect(() => {
    set({ progress: Math.round(progress) });
  }, [progress, set]);
  useEffect(() => {
    if (navigator.hardwareConcurrency <= 4) set({ low: true });
    const check = () => {
      const compact = Math.min(innerWidth, innerHeight) <= 820;
      const pixels = Math.max(1, innerWidth * innerHeight);
      const ratio = window.devicePixelRatio || 1;
      setLimits({
        standard: Math.min(
          ratio,
          compact ? 1.65 : 1.75,
          Math.sqrt((compact ? 2_000_000 : 3_650_000) / pixels),
        ),
        exterior: Math.min(
          ratio,
          compact ? 2.25 : 2,
          Math.sqrt((compact ? 2_200_000 : 3_650_000) / pixels),
        ),
        reduced: Math.min(ratio, 1.5, Math.sqrt(1_300_000 / pixels)),
      });
    };
    check();
    window.addEventListener("resize", check);
    return () => window.removeEventListener("resize", check);
  }, [set]);
  const fail = () =>
    set({
      failed: true,
      ready: false,
      preparing: "",
      playing: false,
      hover: 0,
    });
  return (
    <Guard fallback={null} onFail={fail}>
      <Canvas
        shadows="percentage"
        frameloop="demand"
        dpr={
          low
            ? mode === "building" || mode === "extract" || mode === "amenity"
              ? limits.reduced
              : Math.min(1, limits.standard)
            : mode === "building" || mode === "extract" || mode === "amenity"
              ? limits.exterior
              : limits.standard
        }
        camera={{ near: 0.025, far: 540 }}
        gl={{ antialias: true, toneMapping: T.ACESFilmicToneMapping }}
        onCreated={({ gl }) => {
          gl.domElement.addEventListener("webglcontextlost", (ev) => {
            ev.preventDefault();
            if (gl.domElement.isConnected) fail();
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
