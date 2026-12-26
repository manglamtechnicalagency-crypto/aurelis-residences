# Aurelis Residences

A full-screen architectural showroom built with Next.js App Router, strict TypeScript, React Three Fiber, Drei, Three.js, GSAP, Motion, Zustand and Tailwind. The enquiry flow uses a Radix dialog, a local shadcn-style button, React Hook Form and Zod.

**Demonstration property.** The design, Dubai Harbour setting, identity, floor schedule, dimensions and room details are fictional. The supplied assets are original procedural models and generated textures. They illustrate the experience and are unsuitable for verifying actual dimensions, views or finishes.

[Desktop preview](docs/preview/desktop.jpg) · [Mobile](docs/preview/mobile.jpg) · [Living room](docs/preview/room.jpg) · [Pool](public/images/amenity4.webp) · [Floor plan](docs/preview/plan.jpg) · [Night view](docs/preview/night.jpg) · [Asset guide](docs/assets.md) · [Test results](docs/validation.md)

## Run

Use Node.js 22.13+ or a compatible newer release. The checked installation used Node 26.15.1 and npm 12.0.2 on Windows. In PowerShell, substitute `npm.cmd` and `npx.cmd` if the local execution policy blocks command shims.

```sh
npm ci
npm run dev -- --port 3100
```

Open [the showroom](http://localhost:3100). The demo works without network calls to third-party services or any API credentials. Drag to orbit, use the wheel or pinch to zoom, and click a level to open its furnished 3D plan. Explore floors also lists the ground and rooftop destinations. The sidebar switches between facade and overview or between plan projections. The time slider changes the lighting. In a room, drag to look around or choose a neighbouring room. Use Demo to see property details and reduce rendering quality.

## Configure

- Edit `src/data/property.ts` for branding and property metadata. The twenty furnished layouts live in `src/data/residences.ts`. Each split divides a bay in metres along X or Z. Walls, openings, furniture placement, room areas, camera positions, lights and the floor picker use these same dimensions.
- Copy `.env.example` to `.env.local` for local configuration. Set `NEXT_PUBLIC_SITE_URL` to the canonical origin before building. The default is `https://aurelis-residences.pages.dev`.
- To enable notifications set `RESEND_API_KEY`, `VIEWING_FROM` (verified sender) and `VIEWING_TO` (sales inbox) on the server and restart. Keep them out of client variables. In a Node deployment, the server checks fields and the floor/type combination before sending plain text. A successful provider response with an ID indicates a submitted request, with the actual viewing date still pending confirmation.
- With any of those three settings absent, GET `/api/enquiries` reports demo mode. Valid POSTs return `sent: false` and `demo: true` without storing or mailing the submission. The client shows that distinction. There is no database or WhatsApp dependency.

### Exploring the residences

Use [floor 1](http://localhost:3100/?floor=1), [floor 13](http://localhost:3100/?floor=13) or any `?floor=1` through `?floor=20` link. Select a level on the tower to bring the camera to its balcony. The tower stays intact while the furnished 3D plan loads. A gold edge marks the chosen level. On a phone you can also tap Explore floors for a larger target. In a plan, ↑ and ↓ change floors and retain the top-down projection. In a room, ← and → move between viewpoints. Escape stops playback, returns to the floor, or returns to the tower.

Play tour moves through eight views. Opening a panel interrupts playback until the panel closes. Dragging or zooming hands control back to the visitor. The separate Orbit button rotates the tower. The reduced-motion preference skips camera flights and the room sweep. Open Explore rooms or All amenities for image previews. On compact touchscreens these menus open as bottom sheets.

Inside a room, double-click or double-tap a detail to centre and magnify it. Repeat to return to the original field of view. Reset camera also restores the starting direction. Room map shows the eight spaces on the current floor. The gold room follows your position and the arrow follows your gaze. Select any space to jump there. The map starts collapsed on small or touch-only screens.

The renderer supersamples stationary views where the pixel budget allows. During turns it draws slightly beyond the screen edges and reuses the result while the new view stays inside that area. Changes in lighting, viewpoint or zoom that need more detail trigger a fresh render. Sustained slow frames on high-density screens can lower the canvas resolution once per room visit. The full offscreen buffer stays available for stationary detail. The reduced graphics option in Demo bypasses this pass and dynamic shadows.

Open [floor 20](http://localhost:3100/?start=penthouse) for the furnished penthouse or [the rooftop lounge](http://localhost:3100/?start=rooftop) to see the terrace. The roof and penthouse have separate click targets on the tower. Use Rooftop from the penthouse plan or Floor 20 from the roof to switch directly between them. Both destinations also appear in Explore floors.

## Build and test

```sh
npm run check
npm run lint
npm test
npm run build
```

Run the browser suite with the development server running on port 3100. To use a different port, set `BASE_URL` before running the tests.

To run the mobile navigation and camera checks with Playwright WebKit in PowerShell, use the following commands. The multi-touch pinch test uses Chromium's input protocol and runs in the default suite.

```powershell
npx playwright install webkit
$env:TOUR_BROWSER='webkit'
npx playwright test tests/e2e/mobile-qa.spec.ts tests/e2e/room-map.spec.ts
Remove-Item Env:TOUR_BROWSER
```

```powershell
npx playwright install chromium
$env:BASE_URL='http://localhost:3000'
npm test
```

The build exports static files into `out/` for Cloudflare Pages. The deployed showcase validates demo enquiries locally. For a Node deployment with a POST handler, set `AURELIS_SERVER=true` for both the build and start commands. Keep sales credentials out of static builds.

Development credit [Manglam Technical Agency](https://manglamtechnicalagency.com).
