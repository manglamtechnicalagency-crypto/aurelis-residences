import * as T from "three";
import type { Finish } from "./model";

export const maps = {
  painting: "/materials/art.webp",
  sky: "/images/harbour.webp",
  glass: "/images/glass.webp",
  tree: "/images/tree.webp",
  walnut: "/materials/walnut.webp",
  marble: "/materials/marble.webp",
  stone: "/materials/stone.webp",
  cloth: "/materials/cloth.webp",
  grass: "/materials/grass.webp",
  leaf: "/materials/leaf.webp",
};
export type Surfaces = Record<keyof typeof maps, T.Texture>;
export function prepare(textures: T.Texture[] | T.Texture | Surfaces) {
  for (const tex of Object.values(textures)) {
    if (!(tex instanceof T.Texture)) continue;
    tex.colorSpace = T.SRGBColorSpace;
    tex.generateMipmaps = true;
    tex.minFilter = T.LinearMipmapLinearFilter;
    tex.magFilter = T.LinearFilter;
    tex.anisotropy = tex.image.src.includes("/materials/") ? 16 : 8;
    if (tex.image.src.includes("/materials/"))
      tex.wrapS = tex.wrapT = T.MirroredRepeatWrapping;
    tex.needsUpdate = true;
  }
}

const scale = { stone: 3.2, walnut: 2.1, marble: 2.45, cloth: 0.41, oak: 2.6 };
const tint = {
  stone: [1.26, 1.39, 1.61],
  walnut: [2.5, 4.4, 6.6],
  marble: [1.1, 1.16, 1.22],
  cloth: [1.7, 1.85, 2.1],
  oak: [2.55, 4.88, 7.3],
};
function finishSurface(
  mat: T.MeshStandardMaterial,
  f: keyof typeof scale,
  maps: Surfaces,
) {
  const tex = maps[f === "oak" ? "walnut" : f];
  mat.map = tex;
  mat.color.fromArray(tint[f]);
  mat.roughness = {
    stone: 0.66,
    walnut: 0.37,
    marble: 0.19,
    cloth: 0.92,
    oak: 0.42,
  }[f];
  if (f === "cloth" || f === "stone" || f === "walnut") {
    mat.bumpMap = tex;
    mat.bumpScale = f === "cloth" ? 0.00055 : 0.0015;
  }
  // Project in local metres. All instances keep the same weave and vein density.
  mat.onBeforeCompile = (s) => {
    s.vertexShader =
      s.vertexShader.replace(
        "#include <uv_vertex>",
        `#include <uv_vertex>
 vec3 dims=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));
 vec3 p=position*dims;
 vec3 n=abs(normal);
 vec2 plane=n.y>.6?p.xz:(n.x>n.z?p.zy:p.xy);
 vMapUv=plane/${scale[f].toFixed(2)}+vec2(.47,.52)+fract(instanceMatrix[3].xz*vec2(.328,.241));
 #ifdef USE_BUMPMAP
 vBumpMapUv=vMapUv;
 #endif`,
      );
  };
  mat.customProgramCacheKey = () => f;
}

export function materialFor(f: Finish, maps: Surfaces) {
  const mat = new T.MeshStandardMaterial({ name: f });
  if (f === "contact") {
    const contact = new T.MeshBasicMaterial({
      transparent: true,
      depthWrite: false,
      name: f,
    });
    contact.onBeforeCompile = (s) => {
      s.vertexShader =
        "varying vec2 footprint;\n" +
        s.vertexShader.replace(
          "#include <begin_vertex>",
          "#include <begin_vertex>\n footprint=uv*2.-1.;",
        );
      s.fragmentShader =
        "varying vec2 footprint;\n" +
        s.fragmentShader.replace(
          "#include <opaque_fragment>",
          "diffuseColor.a*=.76*(1.-smoothstep(.28,1.,length(footprint)));\n #include <opaque_fragment>",
        );
    };
    return contact;
  }
  if (f in scale) finishSurface(mat, f as keyof typeof scale, maps);
  if (f === "canopy" || f === "grass" || f === "leaves") {
    mat.map =
      f === "canopy" ? maps.tree : f === "grass" ? maps.grass : maps.leaf;
    mat.alphaTest = f === "canopy" ? 0.6 : 0.44;
    mat.side = T.DoubleSide;
    mat.roughness = 0.95;
    mat.emissiveMap = mat.map;
    mat.emissive.set("#364124");
  }
  if (f === "brass") {
    mat.metalness = 0.84;
    mat.roughness = 0.29;
    mat.envMapIntensity = 1.55;
  }
  if (f === "painting") {
    mat.map = maps.painting;
    mat.roughness = 0.7;
  }
  if (f === "light") mat.emissive.set("#ffca8b");
  if (f === "water") {
    mat.roughness = 0.105;
    mat.metalness = 0.33;
    mat.envMapIntensity = 1.7;
  }
  if (f === "window" || f === "rail") {
    const glass = f === "window";
    mat.roughness = glass ? 0.12 : 0.075;
    mat.metalness = glass ? 0.29 : 0.24;
    if (glass) {
      mat.map = maps.glass;
      mat.emissiveMap = maps.glass;
      mat.emissive.set("#ffdfb9");
    } else {
      mat.transparent = true;
      mat.opacity = 0.24;
      mat.depthWrite = false;
      mat.side = T.DoubleSide;
      mat.forceSinglePass = true;
    }
    // A separate, sharp sky lobe gives the tinted glass grazing-angle highlights.
    mat.onBeforeCompile = (s) => {
      s.uniforms.harbour = { value: maps.sky };
      s.vertexShader =
        "varying float occupancy;\n" +
        s.vertexShader.replace(
          "#include <uv_vertex>",
          `#include <uv_vertex>
 occupancy=fract(sin(dot(instanceMatrix[3].xyz,vec3(18.33,8.49,12.4)))*512.0);
 #ifdef USE_EMISSIVEMAP
 if(occupancy>.5){vMapUv.x=1.-vMapUv.x;vEmissiveMapUv.x=vMapUv.x;}
 #endif`,
        );
      s.fragmentShader =
        "uniform sampler2D harbour; varying float occupancy;\n" +
        s.fragmentShader.replace(
          "#include <opaque_fragment>",
          `
 vec3 eye=normalize(vViewPosition);
 vec3 dir=transformDirectionByInverseViewMatrix(reflect(-eye,normal),viewMatrix);
 float fres=pow(1.-abs(dot(eye,normal)),3.);
 vec2 reflected=vec2(acos(clamp(dir.x,-1.,1.))/3.141593,clamp(.36+dir.y*.79,0.,1.));
 vec3 skyline=texture2D(harbour,reflected).rgb*vec3(.74,.93,1.12);
 #ifdef USE_ENVMAP
 skyline*=envMapIntensity;
 #endif
 #ifdef USE_EMISSIVEMAP
 // Cool reflections over warm interior light, with shade cast by the
 // balcony above. Each pane keeps its tint as the camera moves.
 float roomLight=smoothstep(.23,.69,occupancy);
 float recess=1.-.52*smoothstep(.57,1.,vMapUv.y);
 // Falloff at bronze mullions and light reflected off the balcony floor.
 float bay=fract(vMapUv.x*8.);
 recess*=.72+.28*smoothstep(0.,.11,min(bay,1.-bay));
 recess+=.12*(1.-smoothstep(.0,.16,vMapUv.y));
 vec3 shade=mix(vec3(.47,.68,.87),vec3(1.,.95,.87),roomLight);
 outgoingLight*=shade*recess*(.38+.84*roomLight);
 vec3 skyGlass=texture2D(harbour,vec2(reflected.x,clamp(.54+.57*dir.y,.22,.96))).rgb;
 skyGlass*=vec3(.46,.76,1.09);
 #ifdef USE_ENVMAP
 skyGlass*=envMapIntensity;
 #endif
 float reflection=clamp(.32+.49*fres+.13*(1.-roomLight)-.16*vMapUv.y,.12,.94);
 outgoingLight=mix(outgoingLight,skyGlass,reflection);
 outgoingLight+=vec3(.24,.124,.042)*roomLight*exp(-abs(vMapUv.y-.84)*74.);
 #else
 outgoingLight=mix(outgoingLight,skyline,.64);
 diffuseColor.a=clamp(.22+.62*fres,.22,.86);
 #endif
 #include <opaque_fragment>`,
        );
    };
    mat.customProgramCacheKey = () => f;
  }
  return mat;
}

// Materials with the same finish and sidedness share the same compiled
// program between tower, amenities and every residence. Keep the bounded
// palette for the life of a world, rather than discarding shader programs
// whenever a floor unmounts.
const pool = new WeakMap<Surfaces, Map<string, T.Material>>();
export function sharedMaterialFor(f: Finish, maps: Surfaces, double: boolean) {
  let finishes = pool.get(maps);
  if (!finishes) {
    finishes = new Map();
    pool.set(maps, finishes);
  }
  const key = f + (double ? "/two-sided" : "");
  let material = finishes.get(key);
  if (!material) {
    material = materialFor(f, maps);
    if (double) material.side = T.DoubleSide;
    finishes.set(key, material);
    material.userData.worldShared = true;
  }
  return material;
}
export function releaseWorldMaterials(maps: Surfaces) {
  pool.get(maps)?.forEach((material) => material.dispose());
  pool.delete(maps);
}
