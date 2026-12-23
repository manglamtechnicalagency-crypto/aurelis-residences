import { useFrame } from "@react-three/fiber";
import { useRef } from "react";
import { Matrix4 } from "three";

// Sample consecutive moving frames, ignoring the first one after idle.
// During slow orbits and extractions, render fewer pixels. Restore the
// original device ratio as soon as the camera settles. InteriorPass has
// its own adaptive target and doesn't need a second reduction.
export function MotionResolution({ composited }: { composited: boolean }) {
  const current = useRef(new Matrix4());
  const last = useRef(new Matrix4());
  const load = useRef({ slow: 0, stable: 0, scaled: false });
  useFrame(({ camera, viewport, gl, invalidate }, dt) => {
    const sample = load.current;
    camera.updateMatrixWorld();
    current.current.multiplyMatrices(
      camera.projectionMatrix,
      camera.matrixWorldInverse,
    );
    if (composited || current.current.equals(last.current)) {
      if (++sample.stable >= 3 || composited) {
        if (sample.scaled) {
          gl.setPixelRatio(viewport.dpr);
          sample.scaled = false;
        }
        sample.slow = 0;
      }
    } else {
      last.current.copy(current.current);
      if (!sample.stable && dt > 0.024) sample.slow++;
      else sample.slow = Math.max(0, sample.slow - 1);
      sample.stable = 0;
      if (!sample.scaled && sample.slow >= 3) {
        gl.setPixelRatio(Math.max(0.6, viewport.dpr * 0.69));
        sample.scaled = true;
      }
    }
    if (sample.scaled) invalidate();
  }, -1);
  return null;
}
