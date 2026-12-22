# Acceptance record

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


