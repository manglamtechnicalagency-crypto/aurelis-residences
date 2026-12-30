# Replacing the demo assets

The active canvas builds the exterior, apartments and amenities in `src/components/scene`. The local gallery is a fallback for browsers without WebGL. The landscape is a generated background and reflection source. The building and selectable stories are meshes. No reference footage is used.

## Local files

- `public/images/harbour.webp` supplies the backdrop. The shader scrolls and mirrors its edges during orbit. It is an illustrative skyline, not a surveyed site panorama. `environment.ts` derives a half-float reflection probe with a synthetic sun. `glass.webp` appears on window panes. The garden uses crossed alpha-tested tree planes. [Generation prompts](image-prompts.md) document these three maps.
- `building.webp`, `plan.webp`, `penthouse.webp`, `amenity0–6.webp`, `room0–7.webp` and `suite0–7.webp` are WebP renders of this scene. Run `node scripts/inspect.mjs assets` against the development server on port 3100 to regenerate them at 1440 × 900 with higher WebP quality. That command overwrites the render set and creates desktop, cutaway and mobile screenshots in the root. Refresh approved screenshots in docs after inspection.
- Bundled fonts use Fontsource packages. Font licenses ship in the corresponding node_modules packages. Use licensed replacements for release.

## Real-time finishes

The renderer loads seven shared maps under `public/materials` in addition to the existing skyline, glass and tree maps. The material definitions in `src/components/scene/materials.ts` control grain scale in metres and the mapping of walnut, travertine, Calacatta marble and upholstery. The shader uses the color maps to give rough surfaces a small amount of relief. The artwork and two cutout foliage maps use regular UVs. Keep alpha when replacing foliage.

Balcony and facade glass use an angle-dependent skyline reflection combined with the environment probe. The swimming pool preset adds a 448 × 288 planar reflection with procedural ripple distortion. Water animates at up to 30 updates per second while the tab is visible, with motion disabled for visitors who request reduced motion. The reflection texture is reused while the camera and lighting stay fixed. The indoor depth pass adds contact shading and reduces its internal resolution temporarily during slow camera motion. The reduced graphics setting skips the pool reflection pass, indoor postprocessing and live directional shadows. The exterior shadow map is held during floor extraction, so the pulled-out floor does not cast a moving shadow. Lighting changes and scene changes refresh the shadow map. Each floor occupies a contiguous range of instance transforms. Only the selected ranges move during extraction. The tower and grounds stay in memory when hidden to avoid rebuilding them on return. Camera motion follows the render clock and a short dissolve bridges separate spaces on supported devices. The landscaping uses curved foliage cards, including potted plants, hedges and trees.

## Manifest

Edit the value of `assets` in `src/data/property.ts`. No paths are configured by default. Place actual files in the matching directories beneath public before enabling any entry. The optional model loaders suspend behind a procedural fallback and use an error boundary.

| Entry | Expected input |
| --- | --- |
| floor | URL of a single GLB facade level, centered on the shaft, slab at local Y = 0, 3.4 m pitch. It is repeated for all 20 stories. Keep the exterior inside the selector's footprint or adjust Building.tsx. |
| plans | Dictionary keyed by exact property type. Each GLB should be a cutaway with its floor surface at Y = 0, long axis along X and balcony along +Z. |
| panoramas | Dictionary keyed by exact room name. Supply licensed, seamless 2:1 equirectangular JPEG or WebP files. A panorama overrides the modeled room with an inward-facing sphere. Ordinary photos are unsuitable. |
| hdr | A local HDR or EXR environment URL for Drei. |

Each unit is a metre. Export Y-up glTF 2.0 with applied transforms and physically based materials. Keep the ground and crown separate from a replaceable floor. Use Meshopt for compressed geometry via Drei useGLTF. The bundled demo uses instancing, WebP textures and one shared Blender GLB. For a KTX2 pipeline, provision a compatible transcoder and configure GLTFLoader first. Use local assets for offline operation. Author a cutaway to suit the same room anchors or update `layout()` and `CameraController.tsx` together. Changing a room name also changes the panorama key.

## Blender collection and fallback gallery

The live apartments use six original pieces in `public/models/collection.glb`. Run `blender --background --factory-startup --python scripts/collection.py` to regenerate them in Blender 4.5, or run the script with the matching bpy Python package. The exported meshes have unit bounds. The showroom applies the material, orientation and size of each instance. Keep the object names crescent, club, pebble, halo, arch and lantern when editing the kit.

Run `node scripts/gallery.mjs` with the development server on port 3000 to capture all 20 floor plans and 160 room views at 1280 × 880. Pass individual floor numbers to update a subset. `BASE_URL` overrides the server address. These WebP images under `public/images/floors/` are available to visitors without WebGL. The room index follows the tour order.

## Earlier Blender reference generator

Use Blender 4.x in a clean background session from the project root. The generator writes under `public/models` and overwrites the named export. It converts Y-up metres into Blender coordinates before glTF export.

```sh
blender --background --factory-startup --python scripts/blender.py -- floor
blender --background --factory-startup --python scripts/blender.py -- residence
blender --background --factory-startup --python scripts/blender.py -- premium
blender --background --factory-startup --python scripts/blender.py -- penthouse
blender --background --factory-startup --python scripts/blender.py -- tower
```

The standalone tower is an artist reference. Use the single floor export for interactive extraction. The Blender meshes are starting points and differ in detail from the runtime geometry. The production demo has no dependency on Blender.
