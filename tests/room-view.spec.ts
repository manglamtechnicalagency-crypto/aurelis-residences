import { expect, test } from "@playwright/test";
import { PerspectiveCamera, Vector3 } from "three";
import { RoomView } from "../src/components/scene/RoomView";

test("room turns keep the same window rays and redraw outside the cached view", () => {
  const camera = new PerspectiveCamera(92, 390 / 844, 0.04, 540);
  camera.position.set(3, 24, 39);
  camera.rotation.set(-0.12, 0.8, 0, "YXZ");
  camera.updateMatrixWorld();
  const lens = camera.projectionMatrix.clone();
  const view = new RoomView();
  view.capture(camera, 1, 900, 1900, 1.18);
  const source = camera.clone();
  view.restore(camera);
  expect(camera.projectionMatrix.equals(lens)).toBeTruthy();

  const reuse = () => view.reuse(camera, 1, 900, 1900);
  camera.rotation.y += 0.035;
  camera.updateMatrixWorld();
  expect(reuse()).toBeTruthy();
  for (const x of [-1, 0, 1]) {
    for (const y of [-1, 0, 1]) {
      const expected = new Vector3(x, y, 0).unproject(camera).project(source);
      const ray = new Vector3(x, y, 1).applyMatrix3(view.lookup);
      expect(ray.x / ray.z).toBeCloseTo(expected.x, 6);
      expect(ray.y / ray.z).toBeCloseTo(expected.y, 6);
    }
  }
  expect(view.reuse(camera, 2, 900, 1900)).toBeFalsy();
  expect(view.reuse(camera, 1, 1900, 900)).toBeFalsy();
  camera.fov = 55;
  camera.updateProjectionMatrix();
  expect(reuse()).toBeFalsy();
  camera.fov = 92;
  camera.updateProjectionMatrix();
  camera.rotation.y += 0.5;
  camera.updateMatrixWorld();
  expect(reuse()).toBeFalsy();
});
