import { useFrame } from "@react-three/fiber";
import * as T from "three";
import { useLayoutEffect, useRef } from "react";
import { motionState } from "./motionState";
import { renderRatio } from "./resolution";
import { RoomView } from "./RoomView";
import { useTour } from "@/stores/experience";
import { FullScreenQuad } from "three/examples/jsm/postprocessing/Pass.js";

export let colorTarget: T.WebGLRenderTarget | null = null;

// Depth-only spiral obscurance. The original PBR render and the depth buffer
// share one pass. No extra draws of the furniture or normal prepass are needed.
function setup() {
  const room = new RoomView();
  const target = new T.WebGLRenderTarget(1, 1, {
    type: T.HalfFloatType,
    samples: 0,
    depthTexture: new T.DepthTexture(1, 1),
  });
  const uniforms = {
    image: { value: target.texture },
    depth: { value: target.depthTexture },
    invProj: { value: new T.Matrix4() },
    pixels: { value: new T.Vector2() },
    lens: { value: 1 },
    region: { value: new T.Vector2(1, 1) },
    aoStrength: { value: 0 },
    exterior: { value: 0 },
    footprint: { value: 1 },
    lookup: { value: room.lookup },
  };
  const material = new T.ShaderMaterial({
    uniforms,
    depthTest: false,
    depthWrite: false,
    vertexShader: `varying vec2 st;
 void main(){st=uv;gl_Position=vec4(position.xy,0.,1.);}`,
    fragmentShader: `
 varying vec2 st;
 uniform sampler2D image,depth;
 uniform mat4 invProj; uniform vec2 pixels,region;
 uniform mat3 lookup;
 uniform float lens,aoStrength,exterior,footprint;
 vec2 bounded(vec2 uv){return clamp(uv,pixels*.5,region-pixels*.5);}
 vec3 pos(vec2 uv){
 vec4 p=invProj*vec4(uv*2.-1.,texture2D(depth,bounded(uv*region)).x*2.-1.,1.);
 return p.xyz/p.w;
 }
 vec3 color(vec2 pt){return texture2D(image,bounded(pt)).rgb;}
 float luma(vec3 c){return dot(c,vec3(.299,.587,.114));}
 // Stay on the same surface at silhouettes. A derivative across the edge
 // of a chair or window incorrectly darkens the resolved background.
 vec3 neighbour(vec3 p,vec2 stepUV){
   vec3 a=pos(st+stepUV)-p,b=p-pos(st-stepUV);
   return abs(a.z)<abs(b.z)?a:b;
 }
 void main(){
 vec3 ray=lookup*vec3(st*2.-1.,1.);
 vec2 uv=(ray.xy/ray.z*.5+.5)*region;
 vec3 c=color(uv);
 // Resolve the actual destination pixel footprint in linear colour. A
 // centre sample alone skips fine upholstery and rails at fractional DPR.
 if(footprint>1.05){
   vec2 q=pixels*(footprint*.25);
   c=.25*(color(uv-q)+color(uv+q)+color(uv+vec2(q.x,-q.y))+color(uv+vec2(-q.x,q.y)));
 }else if(exterior<.5 && footprint>.95){
   vec3 a=color(uv+vec2(-pixels.x,0.)),b=color(uv+vec2(pixels.x,0.));
   vec3 d0=color(uv-vec2(0.,pixels.y)),d1=color(uv+vec2(0.,pixels.y));
   // Filter along high-contrast diagonals, leaving fabric grain intact.
   vec2 tangent=vec2(luma(d0)-luma(d1),luma(b)-luma(a));
   float edge=length(tangent);
   vec2 offset=pixels*.65*tangent/max(edge,.001);
   c=mix(c,.5*(color(uv-offset)+color(uv+offset)),.65*smoothstep(.08,.32,edge));
 }
 float sceneDepth=texture2D(depth,bounded(uv)).x;
 if(aoStrength>.001 && sceneDepth<.999999){
 vec3 p=pos(st);
 vec2 stepUV=pixels/region;
 vec3 n=normalize(cross(neighbour(p,vec2(stepUV.x,0.)),neighbour(p,vec2(0.,stepUV.y))));
 if(p.z> -380.){
 float reach=mix(.85,2.8,exterior);
 float rad=clamp(.87*reach*lens/(-p.z),5.,65.);
 float ao=0.;
 float t=6.283185*fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
 vec2 d=vec2(cos(t),sin(t));
 int taps=exterior>.5?12:20;
 for(int k=0;k<taps;k++){
 float f=(float(k)+1.)/float(taps);
 vec3 dif=pos(st+pixels/region*d*(1.3+rad*f*f))-p;
 float len=length(dif);
 ao+=max(0.,dot(n,dif)/(len+.0003)-.075)*(1.-smoothstep(.05,reach,len));
 d=mat2(-.7374,.67549,-.67549,-.7374)*d;
 }
 c*=exp(-ao*(2.58/float(taps))*aoStrength);
 // Restrict soft light spill to highlights without another blur pass.
 if(exterior>.5){
   vec3 glow=vec3(0.);
   for(int k=0;k<8;k++){
     vec3 sampleLight=color(uv+d*pixels*(2.5+float(k)*.78));
     glow+=max(vec3(0.),sampleLight-vec3(1.2));
     d=mat2(-.7374,.67549,-.67549,-.7374)*d;
   }
   c+=glow*.022;
 }
 }
 }
 gl_FragColor=vec4(c,1.);
 // The backdrop previously bypassed tone mapping; maintain its colour.
 if(sceneDepth<.999999){
 #include <tonemapping_fragment>
 }
 #include <colorspace_fragment>
 }`,
  });
  const quad = new FullScreenQuad(material);
  return {
    target,
    room,
    uniforms,
    quad,
    dispose() {
      target.dispose();
      material.dispose();
      quad.dispose();
    },
  };
}
export function InteriorPass() {
  const resource = useRef<ReturnType<typeof setup> | null>(null);
  const motion = useRef({ quiet: 0, scale: 1, slow: 0 });
  const lastView = useRef<T.Matrix4 | null>(null);
  const currentView = useRef<T.Matrix4 | null>(null);
  useLayoutEffect(() => {
    lastView.current = new T.Matrix4();
    currentView.current = new T.Matrix4();
    const pass = setup();
    resource.current = pass;
    colorTarget = pass.target;
    return () => {
      if (colorTarget === pass.target) colorTarget = null;
      resource.current = null;
      pass.dispose();
    };
  }, []);
  useFrame(({ gl, scene, camera, size, invalidate }, dt) => {
    const pass = resource.current;
    const lastMat = lastView.current;
    const currentMat = currentView.current;
    if (!pass || !lastMat || !currentMat) return;
    const state = motion.current;
    const tour = useTour.getState();
    const apartment = tour.mode === "plan" || tour.mode === "room";
    const exterior =
      tour.mode === "building" ||
      tour.mode === "amenity" ||
      tour.mode === "extract";
    // Wheel and pinch can move the camera in a single frame with reduced
    // motion enabled. Count these frames too, including FOV-only changes.
    currentMat.multiplyMatrices(
      camera.projectionMatrix,
      camera.matrixWorldInverse,
    );
    const moving =
      motionState.moving ||
      !!tour.preparing ||
      tour.mode === "extract" ||
      !lastMat.equals(currentMat);
    lastMat.copy(currentMat);
    if (moving) {
      if (!state.quiet && dt > 0.034 && dt < 0.7)
        state.slow = Math.min(10, state.slow + 1);
      else if (dt < 0.023) state.slow = Math.max(0, state.slow - 1);
      state.quiet = 0;
      // Start at native resolution. Shed samples only after sustained load,
      // with a higher floor on 1x displays and hysteresis during a drag.
      if (exterior || state.slow === 0) state.scale = 1;
      else if (state.slow >= 4)
        state.scale = gl.getPixelRatio() > 1.35 ? 0.76 : 0.88;
    } else if (++state.quiet >= 2) {
      state.scale = 1;
      state.slow = 0;
    }
    const resolve = state.quiet >= 2;
    if (!resolve) invalidate();
    const { target, quad, room, uniforms: u } = pass;
    const fullW = gl.domElement.width,
      fullH = gl.domElement.height;
    if (!fullW || !fullH) return;
    // Resize only with actual canvas size. Adaptive resolution uses a viewport
    // within the existing buffer and so never allocates during camera motion.
    // Supersample at rest. Keep both modes in one allocation.
    const ratio = renderRatio(size.width, size.height);
    const storageW = Math.max(fullW, Math.round(size.width * ratio)),
      storageH = Math.max(fullH, Math.round(size.height * ratio));
    if (target.width !== storageW || target.height !== storageH) {
      target.setSize(storageW, storageH);
      room.reset();
    }
    const turning =
      tour.mode === "room" &&
      !resolve &&
      !motionState.lightChanging &&
      !tour.preparing &&
      !gl.shadowMap.needsUpdate;
    // Draw a little beyond the edges during a turn. On 1x displays the
    // extra pixels come from the space reserved for supersampling at rest.
    const margin = turning ? 1.18 : 1;
    const scale = turning
      ? Math.max(margin / gl.getPixelRatio(), 1)
      : state.scale;
    const w = resolve
      ? storageW
      : Math.min(storageW, Math.max(1, Math.round(fullW * scale)));
    const h = resolve
      ? storageH
      : Math.min(storageH, Math.max(1, Math.round(fullH * scale)));
    if (turning && room.reuse(camera, tour.revision, w, h)) {
      quad.render(gl);
      return;
    }
    if (!turning) room.reset();
    target.viewport.set(0, 0, w, h);
    target.scissor.set(0, 0, w, h);
    target.scissorTest = true;
    u.region.value.set(w / storageW, h / storageH);
    u.pixels.value.set(1 / storageW, 1 / storageH);
    u.exterior.value = exterior ? 1 : 0;
    u.footprint.value = w / fullW / margin;
    u.lens.value = camera.projectionMatrix.elements[5] * h * 0.5;
    u.invProj.value.copy(camera.projectionMatrixInverse);
    u.aoStrength.value = !resolve ? 0 : apartment ? 0.86 : exterior ? 0.83 : 0;
    if (turning) room.capture(camera, tour.revision, w, h, margin);
    try {
      gl.setRenderTarget(target);
      gl.render(scene, camera);
    } finally {
      gl.setRenderTarget(null);
      if (turning) room.restore(camera);
    }
    quad.render(gl);
  }, 1);
  return null;
}
