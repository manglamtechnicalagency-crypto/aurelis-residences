# Acceptance record

## Room camera and mobile checks

- The production export passed 20 Chromium and layout tests. Five desktop and mobile checks also passed with Playwright WebKit 27.2 on Windows. The Chromium-only pinch test verified that two fingers zoom the room, the page scale stays at 1 and reset restores the centre crop.
- Checked the camera projection against Three.js at nine screen locations. Changing rooms, changing viewport dimensions, zooming in beyond the detail limit or turning past the rendered border forces a fresh view.
- In a local 390 × 664, 3× emulated viewport on floor 11, a scripted sweep combining pointer movement and wheel zoom increased Chromium frame cadence from approximately 33 to 57 FPS. Windows WebKit remained slow at roughly 7–8 FPS, previously 6 FPS. These are requestAnimationFrame samples from this machine. They do not establish native Safari or phone performance.
- No physical phone or Apple Safari session was available. The Android 16 emulator became unresponsive during Chrome first-run setup and produced no usable site measurements.

## Interior rendering and room map

- TypeScript, ESLint with zero warnings allowed and the production export passed. All 17 applicable tests passed on the static export. Both server enquiry tests passed on the local Next server.
- On floor 11, a double-tap changed the camera heading and the settled WebGL pass rendered at 2560 × 1600 for a 1280 × 800 viewport. The target size varies with screen size, device pixel ratio and quality settings.
- Chromium checks covered the map, keyboard navigation, camera reset, touch selection, portrait and landscape. Visual checks included 320 × 568, 568 × 320, 390 × 844, 1024 × 680 and 1280 × 800. Physical devices and Safari remain unverified.

## Floor transitions and responsive controls

[Desktop](preview/desktop.jpg) · [Phone](preview/mobile.jpg) · [Floor 11](preview/plan.jpg) · [Living room](preview/room.jpg) · [Night](preview/night.jpg)

- TypeScript, ESLint with zero warnings allowed, and the Next.js production export passed. The local development server passed all 17 Playwright tests in one run.
- The suite checked all 20 apartment layouts and hit-tested 160 room markers. It also covered the guided tour, all seven amenities, the penthouse and roof, keyboard focus, graphics context recovery, the fallback gallery, and demo enquiry validation.
- Touch emulation covered direct tower selection, pinch zoom and orientation changes, including 320 × 568 and 568 × 320 phones and a 768 × 1024 tablet. The compact laptop recovery check used 821 × 535 and four reported CPU cores.
- A separate Chromium check on the local static export recorded 94 frames during a centre click on floor 11 at 1152 × 720. The centre of each frame was checked for darkening. Sampled frames showed the intact balcony and the dissolve into the furnished plan. The stationary pointer opened zero room previews. This check exposed an unwanted dark room preview in the first iteration, which was removed.
- Testing used desktop Chromium with device emulation. Physical phones and Safari remain unverified. The production export was tested locally and has not been published.

## Waterfront and tower release

[Live site](https://aurelis-residences.pages.dev/) · [Cloudflare Pages deployment](https://b033a192.aurelis-residences.pages.dev/) · [Desktop](desktop.jpg) · [Mobile](mobile.jpg) · [Evening](waterfront-night.jpg) · [Aerial](waterfront-aerial.jpg)

- Production build, TypeScript and lint passed. The exported site passed all 12 applicable Playwright tests. The local Next server passed the two enquiry tests. The public viewing form remains a demo.
- The façade, roof, planted terraces and two secondary towers are part of a conceptual 3D design. Roads, walkways, landscaping, piers and the shoreline illustrate a possible setting. They do not represent a survey of Dubai Harbour.
- Two QA agents reviewed the exterior. Their findings led to changes to the driveway curb, the base of the western tower, the balcony rails, camera clearance and portrait framing. Control hit testing passed at 320 × 568, 360 × 740, 667 × 375 and 820 × 1180 in Chromium.
- A roof selection regression was fixed. The test now selects the upper lantern and terrace separately and verifies the penthouse immediately below. The live check covered floors 12, 13 and 20, room selection, rooftop access, demo form validation, script references and byte comparisons for the tower, rooftop, furniture model and sampled floor previews.
- At 1280 × 800 with Intel UHD Graphics, the exterior wheel probe measured 60.1 browser callbacks/s on its own and 33.6 while a second browser suite ran. These numbers describe two local runs and do not establish a frame rate for other hardware. Phones were emulated. Physical phones and Safari were not tested.

## Previous floor collection release

[Production site](https://aurelis-residences.pages.dev/) · [Cloudflare Pages build](https://90ba027a.aurelis-residences.pages.dev/)

- Checked all 20 plans and 160 room destinations during the gallery capture. All 180 plan and room images are distinct WebP files at 960 × 660.
- Lint, TypeScript and the production build passed. The static Chromium suite passed 12/12. Two additional tests passed on a local Next server for enquiry validation and simulated delivery failure. The published form is a demo and sends no personal data.
- Verified the exported release locally and on the production URL with Chromium touch emulation at 320 × 568, 667 × 375 and 360 × 720. Checked hit targets, floor changes, room navigation, the viewing panel, penthouse spa and rooftop. Script references and sampled model and image bytes matched the local export.
- The first production check after upload rendered without CSS. Both the release URL and production URL returned the correct stylesheet on recheck. Two fresh runs of the production navigation checks then passed.
- Local 1280 × 800 Chromium runs on Intel UHD Graphics recorded 55.9, 56.2, 55.0 and 56.3 animation callbacks per second for the tower, furnished plan, living room and pool respectively. The pool reflection refreshes at most 30 times per second while moving. These figures measure browser callback cadence. Physical devices and Safari were outside the test set.

## Earlier build

Windows, Node.js 26.15.1, Next.js 16.5.3, Playwright 1.66.1, Chromium. Run locally on 21 December 2026.

| Check | Observed result |
| --- | --- |
| npm install | Installed dependencies and lockfile, npm audit reported zero vulnerabilities during installation |
| Development server | Started on 3100, initial six Playwright tests passed |
| npm run check | Passed |
| npm run lint | Passed |
| npm run build | Production compilation and TypeScript completed, 7 static pages generated, dynamic enquiry route included |
| Production server | Started on 3180, GET /api/enquiries returned demo true |
| Production browser suite | 8 of 8 passed in 1.5 minutes, one worker |
| Asset check | HTTP success and valid image headers for 36 WebP files, 6,982,098 bytes total including the on-demand fallback gallery |
| Metadata | robots.txt and sitemap.xml returned successfully with the default local site URL |
| Blender | Python AST parse passed. Blender unavailable for GLB export validation |

## Production Playwright results

| Flow | Time |
| --- | --- |
| Time changed rendered pixels, touch pinch and rooftop navigation | 16.5 s |
| Simulated provider failure preserved editable fields | 5.7 s |
| Orbit, zoom, day and night, facade, raycasting, extraction, projection, hotspots, room switching and fullscreen | 24.3 s |
| Penthouse, private spa, seven amenity selections, quality toggle | 18.7 s |
| Invalid API and client inputs rejected, selected floor prefilled, successful demo validation | 8.4 s |
| 360 × 720 touch layout with reduced motion | 6.2 s |
| 430 × 932 touch layout with reduced motion | 6.6 s |
| Disabled WebGL gallery, penthouse and room information | 2.6 s |

Browser inspection included an iterative render pass and [desktop](desktop.jpg), [mobile](mobile.jpg), [cutaway](cutaway.jpg) and [night zoom](night.png) screenshots. The main navigation tests fail on uncaught browser exceptions, console errors or failing asset responses. The developer console emitted a Three.Clock deprecation warning from the rendering stack. The browser test runner emitted a color-output environment warning.

## Scope

The reference video was absent from the supplied attachment, so no frame comparison was possible. All tour views use the supplied procedural demonstration and generated textures. No external architectural GLB, measured HDR capture or 360 panorama was supplied. Optional replacement assets and real inbox delivery were not exercised. These checks used Chromium with software WebGL permitted and mobile emulation. No claim is made about sustained 60 FPS, physical touch devices, Safari or Firefox. Before launch, profile on the target hardware, review asset licensing and dimensions for the actual development, and replace the demo configuration.

## Interactive rendering check

The production server on port 3180 was sampled in Chromium at 1280 × 800 on Intel UHD Graphics via ANGLE Direct3D 11. Run `node scripts/profile.mjs` to reproduce. Each view receives alternating wheel events for approximately 4.2 seconds. The script counts browser animation callbacks as a responsiveness proxy. It does not measure individual GPU presentation times. The original rates are estimates from callback counts over the target duration.

| View | Baseline callbacks/s, approximate | Updated callbacks/s | Updated median interval |
| --- | ---: | ---: | ---: |
| Tower | 45 | 60.3 | 16.6 ms |
| Furnished plan | 60 | 60.2 | 16.7 ms |
| Living room | 60 | 59.8 | 16.7 ms |
| Pool | 45 | 55.1 | 16.8 ms |

The normal quality mode includes adaptive indoor rendering. The render target can drop to 71% of each canvas dimension while moving and returns to full size at rest. The timings describe this local run only. The 26 gallery images and previews were re-rendered from the updated scene and checked visually.


