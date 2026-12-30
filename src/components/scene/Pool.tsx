import { useMemo, useEffect, useRef } from "react";
import * as T from "three";
import { Reflector } from "three/examples/jsm/objects/Reflector.js";
import { useFrame, useThree } from "@react-three/fiber";

// Refresh a compact planar reflection only while exploring the pool.
// The water pattern is fixed in surface coordinates, independent of camera UVs.
const shader = {
  uniforms: {
    color: { value: null },
    textureMatrix: { value: null },
    tDiffuse: { value: null },
    illumination: { value: 1 },
    phase: { value: 0 },
  },
  vertexShader: `
 varying vec4 projected;
 varying vec3 eye;
 varying vec2 v;
 uniform mat4 textureMatrix;
 void main(){
 v=position.xy;
 projected=textureMatrix*vec4(position,1.);
 eye=cameraPosition-(modelMatrix*vec4(position,1.)).xyz;
 gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
 }`,
  fragmentShader: `
 uniform sampler2D tDiffuse;
 uniform float illumination,phase;
 varying vec4 projected;
 varying vec3 eye;
 varying vec2 v;
 float waves(vec2 p){
 return sin(p.x*8.4+sin(p.y*17.+phase))*cos(p.y*28.+phase+sin(p.x*7.))*.43+
 sin(p.x*13.7+p.y*33.-phase*1.12+sin(p.x*21.+p.y*16.))*.22+
 sin(p.x*7.-p.y*10.+phase*.58+sin(p.x*5.))*.35;
 }
 void main(){
 vec2 slope=vec2(waves(v),waves(v.yx*.85));
 vec2 uv=projected.xy/projected.w;
 vec3 refl=texture2D(tDiffuse,clamp(uv+slope*vec2(.009,.021),.002,.998)).rgb;
 float fres=pow(1.-max(dot(normalize(eye),normalize(vec3(slope.x*.06,1.,slope.y*.1))),0.),4.);
 vec3 bed=mix(vec3(.009,.131,.15),vec3(.054,.38,.384),.46+.28*waves(v*.35)+.12*slope.x)*illumination;
 vec2 tile=fract((v+slope*.043)*6.);
 bed*=.91+.09*smoothstep(.0,.08,min(tile.x,tile.y));
 bed+=.054*illumination*pow(1.-abs(waves(v*.82)),9.);
 gl_FragColor=vec4(mix(bed,refl,.13+.78*fres),1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 }`,
};

function createPoolReflector(invalidate: () => void) {
  const obj = new Reflector(new T.PlaneGeometry(8.98, 22.98), {
    textureWidth: 448,
    textureHeight: 288,
    multisample: 0,
    shader,
    clipBias: 0.0008,
  });
  obj.rotation.x = -Math.PI / 2;
  obj.position.set(21, 0.155, 1);
  // Keep the reflection when only the water normals are changing.
  const previous = new T.Matrix4(),
    projection = new T.Matrix4();
  const refresh = obj.onBeforeRender.bind(obj);
  let lighting = -1,
    lastReflection = -Infinity;
  obj.onBeforeRender = (renderer, scene, cam, ...args) => {
    if (
      previous.equals(cam.matrixWorld) &&
      projection.equals(cam.projectionMatrix) &&
      lighting === scene.environmentIntensity
    )
      return;
    // The projected reflection remains attached to the water while the
    // main camera moves. Refresh it at most 30 times a second and request
    // a final frame when a short drag stops between two refreshes.
    const now = performance.now();
    if (now - lastReflection < 1000 / 30) {
      invalidate();
      return;
    }
    lastReflection = now;
    previous.copy(cam.matrixWorld);
    projection.copy(cam.projectionMatrix);
    lighting = scene.environmentIntensity;
    refresh(renderer, scene, cam, ...args);
  };
  return obj;
}

export function Pool() {
  const invalidate = useThree((s) => s.invalidate);
  const reduced = useRef<MediaQueryList | null>(null);
  const water = useMemo(() => createPoolReflector(invalidate), [invalidate]);
  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    reduced.current = reduce;
    let timer: ReturnType<typeof setInterval> | null = null;
    const stop = () => {
      if (timer !== null) {
        clearInterval(timer);
        timer = null;
      }
    };
    const update = () => {
      stop();
      if (!reduce.matches && !document.hidden) {
        timer = setInterval(() => invalidate(), 1000 / 30);
      }
    };
    update();
    reduce.addEventListener("change", update);
    document.addEventListener("visibilitychange", update);
    return () => {
      stop();
      reduce.removeEventListener("change", update);
      document.removeEventListener("visibilitychange", update);
    };
  }, [invalidate]);
  useFrame(({ scene }, dt) => {
    const u = (water.material as T.ShaderMaterial).uniforms;
    if (!reduced.current?.matches)
      Object.assign(u.phase, {
        value: u.phase.value + Math.min(dt, 0.055) * 0.93,
      });
    Object.assign(u.illumination, { value: scene.environmentIntensity * 1.26 });
  });
  useEffect(
    () => () => {
      water.geometry.dispose();
      water.dispose();
    },
    [water],
  );
  return <primitive object={water} />;
}
