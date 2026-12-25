import { useLayoutEffect, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as T from "three";
import { FullScreenQuad } from "three/examples/jsm/postprocessing/Pass.js";
import { useTour } from "@/stores/experience";
import { motionState } from "./motionState";

// Capture an already presented frame on the GPU. Re-rendering the outgoing
// tower into a float target inside a route listener created a second family of
// PBR programs, at exactly the moment the visitor entered the apartment.
function createBlend() {
  const material = new T.ShaderMaterial({
    uniforms: {
      frame: { value: null as T.FramebufferTexture | null },
      mixAmount: { value: 0 },
    },
    transparent: true,
    toneMapped: false,
    depthTest: false,
    depthWrite: false,
    vertexShader:
      "varying vec2 st; void main(){st=uv;gl_Position=vec4(position.xy,0.,1.);}",
    // This is the *displayed* colour, not an untone-mapped light buffer.
    fragmentShader:
      "varying vec2 st; uniform sampler2D frame; uniform float mixAmount; void main(){gl_FragColor=vec4(texture2D(frame,st).rgb,mixAmount);}",
  });
  return {
    material,
    quad: new FullScreenQuad(material),
    frame: null as T.FramebufferTexture | null,
    lastCopy: -Infinity,
    revision: -1,
    elapsed: 1,
    duration: 0.43,
  };
}
export function SceneBlend({ composited }: { composited: boolean }) {
  const current = useRef<ReturnType<typeof createBlend> | null>(null);
  useLayoutEffect(() => {
    const fx = createBlend();
    current.current = fx;
    const unsubscribe = useTour.subscribe((s, old) => {
      if (s.revision === old.revision) return;
      fx.elapsed = 1;
      if (
        !old.ready ||
        old.low ||
        s.failed ||
        fx.revision !== old.revision ||
        !fx.frame ||
        matchMedia("(prefers-reduced-motion: reduce)").matches
      )
        return;
      if (
        old.mode === "building" ||
        (old.mode === "amenity" && s.mode === "building")
      )
        return;
      fx.elapsed = 0;
      fx.duration = old.mode === "extract" ? 0.34 : 0.3;
    });
    return () => {
      unsubscribe();
      current.current = null;
      fx.frame?.dispose();
      fx.quad.dispose();
      fx.material.dispose();
    };
  }, []);
  useFrame(({ gl, scene, camera, invalidate }, dt) => {
    if (!composited) gl.render(scene, camera);
    const fx = current.current,
      s = useTour.getState();
    if (!fx || s.low || gl.getContext().isContextLost()) return;
    if (fx.frame && fx.elapsed < fx.duration) {
      fx.material.uniforms.mixAmount.value =
        1 - T.MathUtils.smoothstep(fx.elapsed, 0, fx.duration);
      const clear = gl.autoClear;
      gl.autoClear = false;
      try {
        fx.quad.render(gl);
      } finally {
        gl.autoClear = clear;
      }
      fx.elapsed += Math.min(0.05, dt);
      invalidate();
      return;
    }
    if (
      s.mode === "building" ||
      (s.mode === "extract" && motionState.progress < 0.88) ||
      matchMedia("(prefers-reduced-motion: reduce)").matches
    )
      return;
    // Copy only a settled outgoing view, or one frame at the end of the
    // approach. Frequent copies can force the integrated GPU to flush.
    if (
      motionState.moving &&
      (s.mode !== "extract" || fx.revision === s.revision)
    )
      return;
    const now = performance.now();
    if (fx.revision === s.revision && now - fx.lastCopy < 700) return;
    const w = gl.domElement.width,
      h = gl.domElement.height;
    if (!w || !h || w * h > 5_500_000) return; // skip optional dissolve on oversized displays
    if (
      !fx.frame ||
      fx.frame.image.width !== w ||
      fx.frame.image.height !== h
    ) {
      fx.frame?.dispose();
      fx.frame = new T.FramebufferTexture(w, h);
      fx.frame.minFilter = fx.frame.magFilter = T.LinearFilter;
      fx.material.uniforms.frame.value = fx.frame;
    }
    gl.copyFramebufferToTexture(fx.frame);
    fx.lastCopy = now;
    fx.revision = s.revision;
  }, 2);
  return null;
}
