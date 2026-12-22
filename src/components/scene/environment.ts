import * as T from "three";

// A local high-dynamic-range reflection probe with a soft solar disc.
// Kept separate from the screen backdrop so reflected highlights can exceed 1.
export function reflectionProbe(photo: T.Texture) {
  const canvas = document.createElement("canvas");
  const w = 512,
    h = 256;
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d")!;
  ctx.drawImage(photo.image as HTMLImageElement, 0, 0, w, h);
  const pixels = ctx.getImageData(0, 0, w, h).data;
  const values = new Uint16Array(w * h * 4);
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 4;
      const sun =
        20 * Math.exp(-((x - w * 0.97) ** 2 + (y - h * 0.57) ** 2) / 12);
      for (let c = 0; c < 3; c++)
        values[i + c] = T.DataUtils.toHalfFloat(
          Math.pow(pixels[i + c] / 255, 2.2) + sun * [1, 0.74, 0.45][c],
        );
      values[i + 3] = T.DataUtils.toHalfFloat(1);
    }
  const texture = new T.DataTexture(
    values,
    w,
    h,
    T.RGBAFormat,
    T.HalfFloatType,
  );
  texture.flipY = true;
  texture.mapping = T.EquirectangularReflectionMapping;
  texture.minFilter = texture.magFilter = T.LinearFilter;
  texture.needsUpdate = true;
  return texture;
}
