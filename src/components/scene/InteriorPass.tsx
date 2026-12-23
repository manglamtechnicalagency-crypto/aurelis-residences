import { useFrame } from "@react-three/fiber";
import * as T from "three";
import { useLayoutEffect, useRef } from "react";
import { FullScreenQuad } from "three/examples/jsm/postprocessing/Pass.js";

// Depth-only spiral obscurance. The original PBR render and the depth buffer
// share one pass. No extra draws of the furniture or normal prepass are needed.
function setup() {
  const target = new T.WebGLRenderTarget(1, 1, {
    type: T.HalfFloatType,
    samples: 2,
    depthTexture: new T.DepthTexture(1, 1),
  });
  const uniforms = {
    image: { value: target.texture },
    depth: { value: target.depthTexture },
    invProj: { value: new T.Matrix4() },
    pixels: { value: new T.Vector2() },
    lens: { value: 1 },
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
 uniform mat4 invProj; uniform vec2 pixels; uniform float lens;
 vec3 pos(vec2 uv){
 vec4 p=invProj*vec4(uv*2.-1.,texture2D(depth,uv).x*2.-1.,1.);
 return p.xyz/p.w;
 }
 void main(){
 vec3 c=texture2D(image,st).rgb;
 vec3 p=pos(st);
 vec3 n=normalize(cross(dFdx(p),dFdy(p)));
 if(p.z> -150.){
 float rad=clamp(.74*lens/(-p.z),6.,65.);
 float ao=0.;
 float t=6.283185*fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
 vec2 d=vec2(cos(t),sin(t));
 for(int k=0;k<12;k++){
 float f=(float(k)+1.)/12.;
 vec3 dif=pos(st+pixels*d*(1.3+rad*f*f))-p;
 float len=length(dif);
 ao+=max(0.,dot(n,dif)/(len+.0003)-.075)*(1.-smoothstep(.05,.85,len));
 d=mat2(-.7374,.67549,-.67549,-.7374)*d;
 }
 c*=exp(-ao*.215);
 }
 gl_FragColor=vec4(c,1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 }`,
  });
  const quad = new FullScreenQuad(material);
  return {
    target,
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
  const last = useRef(new T.Matrix4());
  const view = useRef(new T.Matrix4());
  const movement = useRef({ quiet: 0, slow: 0, reduced: false });
  useLayoutEffect(() => {
    const pass = setup();
    resource.current = pass;
    return () => {
      resource.current = null;
      pass.dispose();
    };
  }, []);
  useFrame(({ gl, scene, camera, invalidate }, dt) => {
    const pass = resource.current;
    if (!pass) return;
    const state = movement.current;
    camera.updateMatrixWorld();
    const next = view.current.multiplyMatrices(
      camera.projectionMatrix,
      camera.matrixWorldInverse,
    );
    if (!next.equals(last.current)) {
      state.quiet = 0;
      if (dt > 0.021) state.slow++;
      else state.slow = Math.max(0, state.slow - 1);
      if (state.slow >= 3) state.reduced = true;
      last.current.copy(next);
    } else if (++state.quiet > 2) {
      state.reduced = false;
      state.slow = 0;
    }
    if (state.reduced) invalidate();
    const { target, quad, uniforms: u } = pass;
    const scale = state.reduced ? 0.67 : 1;
    const w = Math.ceil(gl.domElement.width * scale),
      h = Math.ceil(gl.domElement.height * scale);
    target.setSize(w, h);
    u.pixels.value.set(1 / w, 1 / h);
    u.lens.value = camera.projectionMatrix.elements[5] * h * 0.5;
    u.invProj.value.copy(camera.projectionMatrixInverse);
    gl.setRenderTarget(target);
    gl.render(scene, camera);
    gl.setRenderTarget(null);
    quad.render(gl);
  }, 1);
  return null;
}
