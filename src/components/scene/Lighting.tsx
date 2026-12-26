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
  const { mode, time, low, floor, room, amenity, ready } = useTour();
  const light = useRef<T.DirectionalLight>(null),
    amb = useRef<T.HemisphereLight>(null),
    bulb = useRef<T.PointLight>(null);
  const t = useRef(3);
  const shadowDirty = useRef(true);
  const baked = useRef(false);
  const previous = useRef({
    mode: "",
    ready: false,
    floor: -1,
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
      daylight: { value: 0 },
      glow: { value: 0 },
      coast: { value: 0 },
      roomHorizon: { value: 0 },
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
    m.lightChanging = Math.abs(time - v) > 0.001;
    if (m.lightChanging) invalidate();
    // Reuse the exterior shadow map throughout camera-only changes.
    const cached = previous.current;
    const change =
      (interior && cached.ready !== ready) ||
      (cached.mode !== mode && mode !== "extract") ||
      (interior && cached.floor !== floor) ||
      cached.low !== low ||
      cached.amenity !== amenity ||
      Math.abs(cached.time - v) > 0.001;
    gl.shadowMap.autoUpdate = false;
    if (change) {
      shadowDirty.current = true;
      Object.assign(cached, {
        mode,
        ready,
        floor,
        low,
        amenity,
        time: v,
      });
    }
    const u = skyRef.current!.uniforms;
    u.aspect.value = size.width / size.height;
    u.tint.value.copy(sky[i]).lerp(sky[j], f);
    u.shift.value = (m.heading - 0.59) / Math.PI;
    u.pitch.value = (m.pitch - 0.028) * 0.3;
    u.roomHorizon.value = mode === "room" ? 0.442 - floor * 0.004 : 0;
    u.blend.value = m.studio;
    u.coast.value = interior ? 0 : 1;
    u.daylight.value = Math.max(0, 1 - Math.abs(v - 1.65) / 1.35);
    u.glow.value = Math.max(0, 1 - Math.abs(v - 3.4) / 1.6);
    u.night.value = Math.max(0, v - 4) / 2;
    const dir = light.current!,
      ambient = amb.current!;
    if (shadowDirty.current && !low) {
      // Preserve the shadow sampler/program and map throughout transitions.
      // Update it once the new camera/lighting pose settles, not on every
      // movement of the time slider.
      if (
        !baked.current ||
        ((interior || !m.moving) &&
          !useTour.getState().preparing &&
          Math.abs(time - v) < 0.015)
      ) {
        gl.shadowMap.needsUpdate = true;
        shadowDirty.current = false;
        baked.current = true;
        dir.shadow.intensity = 1;
      } else {
        dir.shadow.intensity = 0;
        invalidate();
      }
    } else dir.shadow.intensity = 1;
    // Two point lights stay mounted, even with zero intensity. This avoids
    // recompiling all materials on a mode change or on room selection.
    if (practical.current) {
      const index = mode === "plan" ? m.focus : room;
      const spot = layout(floor).rooms[index];
      practical.current.position.set(
        spot?.x ?? 0,
        height(floor) + (mode === "plan" ? 1.59 : 2.79),
        36 + (spot?.z ?? 0),
      );
      practical.current.color.set(mode === "plan" ? "#ffd18d" : "#ffce99");
      practical.current.distance = mode === "plan" ? 4 : 6;
      practical.current.intensity =
        mode === "room"
          ? (room === 7 ? 2 : 8) + night * 13
          : mode === "plan" && index >= 0
            ? 11
            : 0;
    }
    if (!change) return;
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
    const shadowCamera = dir.shadow.camera;
    const range = interior ? 17 : mode === "amenity" ? 34 : 84;
    Object.assign(shadowCamera, {
      left: -range,
      right: range,
      top: range,
      bottom: -range,
      near: 1,
      far: 255,
    });
    shadowCamera.updateProjectionMatrix();
    scene.traverseVisible((o) => {
      if (o instanceof T.InstancedMesh) {
        const mat = o.material as T.MeshStandardMaterial;
        if (mat.name === "light") mat.emissiveIntensity = 0.45 + night * 3.5;
        if (mat.name === "window") mat.emissiveIntensity = 0.07 + night * 1.86;
      }
    });
  });
  return (
    <>
      <LightingMap />
      <hemisphereLight ref={amb} groundColor="#c9ad97" />
      <directionalLight
        ref={light}
        castShadow={!low}
        shadow-mapSize={size.width < 800 ? [1024, 1024] : [2048, 2048]}
        shadow-normalBias={interior ? 0.012 : 0.041}
        shadow-radius={interior ? 4 : 2}
        shadow-bias={-0.00012}
      />
      <pointLight ref={practical} intensity={0} color="#ffce99" distance={6} />
      <pointLight ref={bulb} color="#ffbb76" distance={16} />
      <mesh frustumCulled={false} renderOrder={1000}>
        <planeGeometry args={[2, 2]} />
        <shaderMaterial
          ref={skyRef}
          uniforms={uniforms}
          depthWrite={false}
          depthTest
          vertexShader={`varying vec2 v;
 varying vec3 ray;
 void main(){
   v=uv;
   ray=transpose(mat3(viewMatrix))*vec3(position.x/projectionMatrix[0][0],position.y/projectionMatrix[1][1],-1.);
   gl_Position=vec4(position.xy,1.,1.);
 }`}
          fragmentShader={`
 varying vec2 v;varying vec3 ray;
 uniform sampler2D picture;uniform vec3 tint;uniform float aspect,shift,pitch,blend,night,coast,daylight,glow,roomHorizon;
 float hash(vec2 p){
   vec3 q=fract(vec3(p.xyx)*vec3(.1031,.103,.0973));
   q+=dot(q,q.yzx+33.33);
   return fract((q.x+q.y)*q.z);
 }
 float noise(vec2 p){
   vec2 i=floor(p),t=fract(p);
   t=t*t*(3.-2.*t);
   return mix(mix(hash(i),hash(i+vec2(1,0)),t.x),mix(hash(i+vec2(0,1)),hash(i+1.),t.x),t.y);
 }
 void main(){
 vec2 p=vec2((v.x-.5)*min(.99,aspect*.5)+.5+shift,v.y*.98+.01-pitch);
 p.x=1.-abs(mod(p.x,2.)-1.);
 vec3 view=normalize(ray);
 // Anchor the view through each window to world directions. It must not
 // slide when the lens changes or a wider view is used during a turn.
 if(roomHorizon>0.){
   float heading=atan(-view.x,-view.z);
   p.x=1.-abs(mod(.4+(heading-.59)/3.141593,2.)-1.);
   p.y=roomHorizon+.46*asin(clamp(view.y,-1.,1.));
 }
 // Project the harbour below the skyline onto the same sea level as
 // the pontoons. Use world coordinates so ripples stay put during orbit.
 if(coast>.5){
   p.x=.5+.18*sin(shift*3.141593+.05)+(v.x-.5)*min(.64,aspect*.49);
   p.y=.46+1.36*ray.y;
 }
 vec3 c=texture2D(picture,p).rgb;
 // Daylight clears the amber cast of the sunset panorama. Preserve the
 // texture's cloud detail and cool the reflected sky below the waterline.
 vec3 noon=mix(vec3(.8,.88,.99),vec3(.12,.47,.92),smoothstep(.3,.99,p.y));
 c=mix(c,noon*dot(c,vec3(.48,.79,.38)),daylight*.86);
 vec2 delta=(p-vec2(.744,.367))*vec2(aspect/min(.64,aspect*.49),1.);
 float sunDistance=length(delta);
 float sunGlow=glow*coast;
 c+=sunGlow*vec3(1.,.59,.22)*(.47*exp(-sunDistance*13.)+
      .45*exp(-sunDistance*59.)+1.1*(1.-smoothstep(.009,.011,sunDistance)));
 if(coast>.5 && ray.y<-.11){
   vec2 point=cameraPosition.xz-ray.xz*(cameraPosition.y+2.15)/ray.y;
   vec2 st=point*vec2(.58,2.8);
   float farWater=1.-smoothstep(.115,.29,-ray.y);
   float ripple=noise(st)*.39+noise(st*.51)*.32+noise(st*.14)*.29;
   ripple=mix(ripple,.5,.72*farWater);
   float depth=clamp(-view.y,0.,1.);
   float glint=pow(1.-depth,4.);
   vec3 echo=texture2D(picture,vec2(p.x+.011*(ripple-.5),.31+max(0.,depth-.11)*.79+.087*(ripple-.5))).rgb;
   float swell=noise(point*.021);
   vec3 sea=mix(vec3(.009,.059,.083),vec3(.034,.17,.206),swell);
   sea=mix(sea,echo,glint*.81+.073);
   sea*=.71+.6*ripple;
   float track=delta.x+(ripple-.5)*.18;
   sea+=vec3(1.,.55,.22)*sunGlow*exp(-abs(track)*22.)*pow(ripple,4.)*3.1;
   sea+=vec3(.007,.067,.093)*daylight;
   sea+=vec3(1.,.84,.58)*pow(ripple,10.)*(.23+glint);
   c=mix(c,sea,smoothstep(.11,.142,-ray.y));
 }
 c=mix(c,vec3(dot(c,vec3(.28,.6,.12))),night*.84)*tint;
 // Sparse harbour lights with broken vertical glints on the bay.
 if(night>0. && coast>.5){
   float row=hash(floor(p*vec2(1150.,610.)));
   float lights=smoothstep(.955,.995,row)*smoothstep(.287,.298,p.y)*(1.-smoothstep(.31,.326,p.y));
   float ripple=noise(p*vec2(386.,1750.));
   float echo=hash(vec2(floor(p.x*370.+ripple*2.),2.));
   float trail=smoothstep(.94,1.,echo)*ripple*ripple*exp(-abs(p.y-.288)*14.)*step(p.y,.288);
   c+=night*vec3(.88,.47,.145)*(lights+.58*trail);
 }
 vec2 uv=(v-vec2(.53,.53))*vec2(min(1.36,aspect),1.);
 vec3 studio=mix(vec3(.055,.078,.094),vec3(.34,.31,.258),1.-smoothstep(0.,.8,length(uv)));
 gl_FragColor=vec4(mix(c,studio,blend),1.);
 #include <colorspace_fragment>
 }`}
        />
      </mesh>
    </>
  );
}
