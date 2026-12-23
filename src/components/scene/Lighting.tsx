import * as T from "three";
import { useEffect, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { useTour } from "@/stores/experience";
import { layout } from "@/data/property";
import { motionState as m } from "./motionState";
import { height } from "./Building";
import { reflectionProbe } from "./environment";
import { LightingMap } from "./Optional";
const colors = [
  "#ffae78",
  "#ffe0be",
  "#fff9ed",
  "#ffcf93",
  "#ff894a",
  "#799be3",
  "#7692da",
].map((x) => new T.Color(x));
const sky = [
  "#efb6b9",
  "#c5e3ff",
  "#b2dfff",
  "#ffffff",
  "#ffa48c",
  "#7084ae",
  "#293455",
].map((x) => new T.Color(x));
const sun = [2, 3, 3.5, 3.3, 2, 0.65, 0.25],
  fill = [1.3, 1.8, 2, 1.38, 1, 0.68, 0.28];
export function Lighting({ map }: { map: T.Texture }) {
  const skyRef = useRef<T.ShaderMaterial>(null);
  const { scene, size, invalidate } = useThree();
  const { mode, time, low, floor, room, amenity } = useTour();
  const light = useRef<T.DirectionalLight>(null),
    amb = useRef<T.HemisphereLight>(null),
    bulb = useRef<T.PointLight>(null);
  const t = useRef(3);
  const previous = useRef({
    mode: "",
    floor: -1,
    room: -1,
    low: false,
    amenity: -1,
    time: -1,
  });
  const sunVector = useMemo(() => new T.Vector3(), []);
  const practical = useRef<T.PointLight>(null);
  const uniforms = useMemo(
    () => ({
      picture: { value: map },
      tint: { value: new T.Color() },
      aspect: { value: 1 },
      shift: { value: 0 },
      pitch: { value: 0 },
      blend: { value: 0 },
      night: { value: 0 },
    }),
    [map],
  );
  const interior = mode === "room" || mode === "plan";
  useEffect(() => {
    const env = reflectionProbe(map);
    Object.assign(scene, { environment: env });
    return () => {
      env.dispose();
      Object.assign(scene, { environment: null });
    };
  }, [map, scene]);
  useFrame(({ scene, gl }, dt) => {
    t.current = T.MathUtils.damp(t.current, time, 6, Math.min(0.14, dt));
    const v = t.current,
      i = Math.floor(v),
      j = Math.min(6, i + 1),
      f = v - i,
      night = Math.max(0, v - 2) / 4;
    if (Math.abs(time - v) > 0.001) invalidate();
    // Reuse shadows for camera motion. A single floor is only a small part
    // of the exterior shadow map. Hold the facade bake until the cutaway.
    const cached = previous.current;
    const change =
      cached.mode !== mode ||
      cached.floor !== floor ||
      cached.room !== room ||
      cached.low !== low ||
      cached.amenity !== amenity ||
      Math.abs(cached.time - v) > 0.001;
    gl.shadowMap.autoUpdate = false;
    if (change) {
      gl.shadowMap.needsUpdate = true;
      Object.assign(cached, { mode, floor, room, low, amenity, time: v });
    }
    const u = skyRef.current!.uniforms;
    u.aspect.value = size.width / size.height;
    u.tint.value.copy(sky[i]).lerp(sky[j], f);
    u.shift.value = (m.heading - 0.59) / Math.PI - (mode === "room" ? 0.1 : 0);
    u.pitch.value =
      (m.pitch - 0.028) * 0.3 + (mode === "room" ? 0.066 + floor * 0.004 : 0);
    u.blend.value = m.studio;
    u.night.value = Math.max(0, v - 4) / 2;
    if (!change) return;
    const dir = light.current!,
      ambient = amb.current!;
    dir.color.copy(colors[i]).lerp(colors[j], f);
    dir.intensity = T.MathUtils.lerp(sun[i], sun[j], f);
    const angle = (v - 2.1) * (interior ? 0.64 : 1.12);
    if (interior) dir.intensity *= 1.21;
    dir.target.position.set(
      0,
      interior
        ? height(floor)
        : mode === "amenity"
          ? amenity === 6
            ? 74
            : 3
          : 37,
      interior ? 36 : 0,
    );
    dir.target.updateMatrixWorld();
    dir.position
      .copy(dir.target.position)
      .add(
        sunVector.set(
          82 * Math.sin(angle),
          28 + Math.max(0, 1 - Math.abs(v - 2)) * 85,
          (interior ? 82 : 45) * Math.cos(angle),
        ),
      );
    ambient.intensity =
      T.MathUtils.lerp(fill[i], fill[j], f) + (interior ? -0.14 : 0);
    ambient.color.set("#e3ecff").lerp(u.tint.value, 0.37);
    scene.environmentIntensity = ambient.intensity * (interior ? 0.31 : 0.48);
    scene.environmentRotation.y = v * 0.62;
    bulb.current!.intensity = interior ? 4 + night * 23 : 22 + night * 120;
    bulb.current!.position.set(
      0,
      interior ? height(floor) + 3 : 3.4,
      interior ? 37 : 5,
    );
    if (practical.current) {
      const { x, z } = layout(floor).rooms[room];
      practical.current.position.set(x, height(floor) + 2.79, 36 + z);
      practical.current.intensity =
        mode === "room" ? (room === 7 ? 2 : 8) + night * 13 : 0;
    }
    scene.traverseVisible((o) => {
      if (o instanceof T.InstancedMesh) {
        const mat = o.material as T.MeshStandardMaterial;
        if (mat.name === "light") mat.emissiveIntensity = 0.45 + night * 3.5;
        if (mat.name === "window") mat.emissiveIntensity = 0.09 + night * 0.97;
      }
    });
  });
  const range = interior ? 17 : mode === "amenity" ? 34 : 55;
  return (
    <>
      <LightingMap />
      <hemisphereLight ref={amb} groundColor="#c9ad97" />
      <directionalLight
        key={String(low) + range}
        ref={light}
        castShadow={!low}
        shadow-mapSize={[interior ? 1024 : 2048, interior ? 1024 : 2048]}
        shadow-camera-args={[-range, range, range, -range, 1, 210]}
        shadow-normalBias={interior ? 0.012 : 0.041}
        shadow-radius={interior ? 4 : 2}
        shadow-bias={-0.00012}
      />
      {mode === "room" && (
        <pointLight ref={practical} color="#ffce99" distance={6} />
      )}
      <pointLight ref={bulb} color="#ffbb76" distance={16} />
      <mesh frustumCulled={false} renderOrder={-1000}>
        <planeGeometry args={[2, 2]} />
        <shaderMaterial
          ref={skyRef}
          uniforms={uniforms}
          depthWrite={false}
          depthTest={false}
          vertexShader={`varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,1.,1.);}`}
          fragmentShader={`
 varying vec2 v;uniform sampler2D picture;uniform vec3 tint;uniform float aspect,shift,pitch,blend,night;
 void main(){
 vec2 p=vec2((v.x-.5)*min(.99,aspect*.5)+.5+shift,v.y*.98+.01-pitch);
 p.x=1.-abs(mod(p.x,2.)-1.);
 vec3 c=texture2D(picture,p).rgb;
 c=mix(c,vec3(dot(c,vec3(.28,.6,.12))),night*.84)*tint;
 float lights=step(.989,fract(sin(dot(floor(p*vec2(880.,460.)),vec2(47.3,74.2)))*855.3));
 c+=night*lights*vec3(.75,.38,.1)*step(p.y,.29);
 vec3 studio=mix(vec3(.036,.039,.044),vec3(.19,.166,.14),1.-smoothstep(0.,.83,distance(v,vec2(.5))));
 gl_FragColor=vec4(mix(c,studio,blend),1.);
 #include <colorspace_fragment>
 }`}
        />
      </mesh>
    </>
  );
}
