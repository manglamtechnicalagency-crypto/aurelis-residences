import { useLayoutEffect, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as T from "three";
import { FullScreenQuad } from "three/examples/jsm/postprocessing/Pass.js";
import { useTour } from "@/stores/experience";

// A short dissolve between spaces that cannot be joined by an unobstructed
// camera track. Capture the outgoing scene only once when the route changes.
function createBlend() {
  const target = new T.WebGLRenderTarget(1, 1, { type: T.HalfFloatType });
  const material = new T.MeshBasicMaterial({
    map: target.texture,
    transparent: true,
    depthTest: false,
    depthWrite: false,
  });
  const quad = new FullScreenQuad(material);
  return { target, material, quad, elapsed: 1, duration: 0.43 };
}
export function SceneBlend({ composited }: { composited: boolean }) {
  const state = useThree((s) => s.get);
  const current = useRef<ReturnType<typeof createBlend> | null>(null);
  useLayoutEffect(() => {
    const fx = createBlend();
    current.current = fx;
    const unsubscribe = useTour.subscribe((s, old) => {
      if (!old.ready || s.failed || s.revision === old.revision) return;
      const changed =
        old.mode !== s.mode ||
        old.room !== s.room ||
        old.amenity !== s.amenity ||
        old.floor !== s.floor;
      if (!changed) return;
      fx.elapsed = 1;
      if (matchMedia("(prefers-reduced-motion: reduce)").matches || old.low)
        return;
      if (
        (old.mode === "building" &&
          (s.mode === "extract" || s.mode === "amenity")) ||
        (old.mode === "amenity" && s.mode === "building")
      )
        return;
      const { gl, camera, scene } = state();
      if (
        gl.getContext().isContextLost() ||
        !gl.extensions.has("EXT_color_buffer_float")
      )
        return;
      const scale = Math.min(
        1,
        1440 / gl.domElement.width,
        1080 / gl.domElement.height,
      );
      fx.target.setSize(
        Math.max(1, Math.round(gl.domElement.width * scale)),
        Math.max(1, Math.round(gl.domElement.height * scale)),
      );
      const prev = gl.getRenderTarget();
      gl.setRenderTarget(fx.target);
      gl.render(scene, camera);
      gl.setRenderTarget(prev);
      fx.elapsed = 0;
      fx.duration = old.mode === "extract" ? 0.5 : 0.39;
    });
    return () => {
      unsubscribe();
      current.current = null;
      fx.target.dispose();
      fx.quad.dispose();
      fx.material.dispose();
    };
  }, [state]);
  useFrame(({ gl, scene, camera, invalidate }, dt) => {
    if (!composited) gl.render(scene, camera);
    const fx = current.current;
    if (!fx || fx.elapsed >= fx.duration) return;
    const clear = gl.autoClear;
    gl.autoClear = false;
    fx.material.opacity =
      1 - T.MathUtils.smoothstep(fx.elapsed, 0, fx.duration);
    fx.quad.render(gl);
    gl.autoClear = clear;
    fx.elapsed += Math.min(0.05, dt);
    invalidate();
  }, 2);
  return null;
}
