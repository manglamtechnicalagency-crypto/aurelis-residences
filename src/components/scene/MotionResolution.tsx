import { useFrame } from "@react-three/fiber";
import { useLayoutEffect, useRef } from "react";
import { Matrix4 } from "three";
import { useTour } from "@/stores/experience";

// Sample consecutive moving frames, ignoring the first one after idle.
// Keep the facade at its selected pixel ratio while it moves. Interior
// navigation may reduce resolution temporarily on slower devices.
export function MotionResolution({ composited }: { composited: boolean }) {
  const current = useRef<Matrix4 | null>(null);
  const last = useRef<Matrix4 | null>(null);
  const load = useRef({ slow: 0, stable: 0, scaled: false });
  const room = useRef({ slow: 0, limited: false });
  useLayoutEffect(() => {
    current.current = new Matrix4();
    last.current = new Matrix4();
  }, []);
  useFrame(({ camera, viewport, gl, invalidate, size }, dt) => {
    const curMat = current.current;
    const lastMat = last.current;
    if (!curMat || !lastMat) return;
    const sample = load.current;
    camera.updateMatrixWorld();
    curMat.multiplyMatrices(
      camera.projectionMatrix,
      camera.matrixWorldInverse,
    );
    const mode = useTour.getState().mode;
    const budget = room.current;
    if (mode === "room") {
      // One adjustment per visit. Avoid reallocating the canvas on every
      // pinch and retain the full offscreen target for stationary detail.
      if (!budget.limited) {
        const moving = !curMat.equals(lastMat);
        if (moving && dt > 0.06 && dt < 0.5) budget.slow++;
        else budget.slow = Math.max(0, budget.slow - 1);
        budget.limited = budget.slow >= 6;
      }
      lastMat.copy(curMat);
      const ceiling = Math.max(
        1.5,
        Math.sqrt(740_000 / (size.width * size.height)),
      );
      const ratio = budget.limited
        ? Math.min(viewport.dpr, ceiling)
        : viewport.dpr;
      if (gl.getPixelRatio() !== ratio) gl.setPixelRatio(ratio);
      sample.scaled = false;
      sample.slow = 0;
      return;
    }
    if (budget.limited) gl.setPixelRatio(viewport.dpr);
    budget.limited = false;
    budget.slow = 0;
    const exterior =
      mode === "building" || mode === "extract" || mode === "amenity";
    if (
      composited ||
      exterior ||
      viewport.dpr <= 1 ||
      curMat.equals(lastMat)
    ) {
      if (++sample.stable >= 3 || composited) {
        if (sample.scaled) {
          gl.setPixelRatio(viewport.dpr);
          sample.scaled = false;
        }
        sample.slow = 0;
      }
    } else {
      lastMat.copy(curMat);
      if (!sample.stable && dt > 0.024) sample.slow++;
      else sample.slow = Math.max(0, sample.slow - 1);
      sample.stable = 0;
      if (!sample.scaled && sample.slow >= 3) {
        gl.setPixelRatio(Math.max(1, viewport.dpr * 0.8));
        sample.scaled = true;
      }
    }
    if (sample.scaled) invalidate();
  }, -1);
  return null;
}
