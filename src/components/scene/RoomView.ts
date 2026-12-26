import { Matrix3, Matrix4, Vector3, type Camera } from "three";

// A room has one fixed eye point. A change of heading or lens can reuse
// the previous linear colour buffer if every new ray is still covered.
export class RoomView {
  private revision = -1;
  private projection = new Matrix3();
  private rotation = new Matrix3();
  private ray = new Vector3();
  private width = 0;
  private height = 0;
  private density = 0;
  private original = new Matrix4();
  readonly lookup = new Matrix3();

  reset() {
    this.revision = -1;
    this.lookup.identity();
  }

  reuse(camera: Camera, revision: number, width: number, height: number) {
    if (
      this.revision !== revision ||
      this.width !== width ||
      this.height !== height
    )
      return false;
    const p = camera.projectionMatrix.elements;
    this.rotation.setFromMatrix4(camera.matrixWorld);
    this.lookup
      .copy(this.projection)
      .multiply(this.rotation)
      .multiply(this.rotation.set(1 / p[0], 0, 0, 0, 1 / p[5], 0, 0, 0, -1));
    // Refresh when zoom would magnify texels, even if the crop still fits.
    if (this.density < height * p[5] * 0.92) return false;
    for (let i = 0; i < 4; i++) {
      const r = this.ray
        .set(i & 1 ? 1 : -1, i & 2 ? 1 : -1, 1)
        .applyMatrix3(this.lookup);
      if (r.z <= 0 || Math.max(Math.abs(r.x), Math.abs(r.y)) > r.z)
        return false;
    }
    return true;
  }

  capture(
    camera: Camera,
    revision: number,
    width: number,
    height: number,
    margin: number,
  ) {
    this.original.copy(camera.projectionMatrix);
    const p = camera.projectionMatrix.elements;
    p[0] /= margin;
    p[5] /= margin;
    this.revision = revision;
    this.width = width;
    this.height = height;
    this.density = height * this.original.elements[5];
    this.rotation.setFromMatrix4(camera.matrixWorldInverse);
    this.projection
      .set(p[0], 0, 0, 0, p[5], 0, 0, 0, -1)
      .multiply(this.rotation);
    this.lookup.set(1 / margin, 0, 0, 0, 1 / margin, 0, 0, 0, 1);
  }

  restore(camera: Camera) {
    camera.projectionMatrix.copy(this.original);
  }
}
