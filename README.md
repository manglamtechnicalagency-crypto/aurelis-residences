<div align="center">

# AURELIS RESIDENCES

### An immersive 3D architectural showroom

Explore a conceptual waterfront residence through real-time interactive architecture, furnished floor plans, room-level tours and cinematic lighting.

[**Launch live experience**](https://aurelis-residences.pages.dev/) · [**Explore floor 1**](https://aurelis-residences.pages.dev/?floor=1) · [**View penthouse**](https://aurelis-residences.pages.dev/?start=penthouse) · [**Manglam Technical Agency**](https://manglamtechnicalagency.com/)

<img src="docs/preview/desktop.jpg" alt="Aurelis Residences interactive architectural showroom, desktop view" width="900" />

</div>

> **Concept project:** Aurelis Residences is a fictional architectural demonstration inspired by Dubai Harbour. The property, layouts, dimensions, materials and surroundings illustrate a digital experience, not an actual development or verified property specification.

## Project overview

Aurelis Residences transforms a conventional real-estate brochure into an interactive 3D property experience. Visitors can explore the tower, select a residence, examine its furnished plan, enter individual rooms, discover amenities and review a demonstration viewing enquiry.

| Experience | What visitors can explore |
| --- | --- |
| **20 residence floors** | Distinct furnished architectural layouts, connected to a selectable tower façade. |
| **160 room and terrace destinations** | Room-level viewpoints, an interactive room map and direct navigation between spaces. |
| **7 amenity experiences** | Entrance, reception, porte-cochère, garden, swimming pool, wellness centre and rooftop lounge. |
| **Penthouse and rooftop** | Separate selection targets, floor plans and direct navigation. |
| **Dynamic atmosphere** | Seven lighting presets from sunrise to night, camera transitions and guided tours. |
| **Accessible navigation** | Touch, keyboard, reduced-motion support and a static fallback when WebGL is unavailable. |

## Visual walkthrough

<table>
  <tr>
    <td width="50%"><img src="docs/preview/plan.jpg" alt="Furnished architectural floor plan" width="420" /><br /><b>Interactive floor plans</b></td>
    <td width="50%"><img src="docs/preview/room.jpg" alt="Interior living room viewpoint" width="420" /><br /><b>Room-level exploration</b></td>
  </tr>
  <tr>
    <td><img src="public/images/amenity4.webp" alt="Swimming pool architectural concept" width="420" /><br /><b>Amenity environments</b></td>
    <td><img src="docs/preview/night.jpg" alt="Aurelis at night" width="420" /><br /><b>Dynamic lighting</b></td>
  </tr>
</table>

[Desktop preview](docs/preview/desktop.jpg) · [Mobile preview](docs/preview/mobile.jpg) · [Asset guide](docs/assets.md) · [QA and validation history](docs/validation.md)

## Technology stack

| Area | Technology |
| --- | --- |
| Application | Next.js App Router · React · strict TypeScript |
| Real-time 3D | React Three Fiber · Drei · Three.js · WebGL |
| Animation | GSAP · Motion |
| UI and state | Tailwind CSS · Radix UI · Zustand · Lucide |
| Enquiry validation | React Hook Form · Zod |
| Assets | Procedural geometry · bundled Blender GLB collection · local WebP textures |
| Testing and hosting | Playwright · ESLint · TypeScript · Cloudflare Pages |

## Getting started

**Requirements:** Node.js 22.13 or later and npm.

```bash
git clone https://github.com/manglamtechnicalagency-crypto/aurelis-residences.git
cd aurelis-residences
npm ci
npm run dev -- --port 3100
```

Open [http://localhost:3100](http://localhost:3100). The demonstration works without third-party API credentials.

On Windows, use `npm.cmd` or `npx.cmd` if PowerShell blocks the command shims.

### Explore the experience

- Drag to orbit the tower, and use the mouse wheel or pinch gesture to zoom.
- Select a floor on the building or through **Explore floors** to enter a furnished plan.
- Switch projections, open a room, and use the room map to jump between spaces.
- Use the time slider, Orbit button and Play tour to explore the building at different times.
- Double-click or double-tap a room detail to centre and magnify it; use Reset camera to restore the view.
- Arrow keys navigate floors or room viewpoints; Escape exits the current view or stops playback.
- Use reduced-motion and reduced-graphics options when appropriate.

**Direct links:** [Floor 1](https://aurelis-residences.pages.dev/?floor=1) · [Floor 13](https://aurelis-residences.pages.dev/?floor=13) · [Penthouse](https://aurelis-residences.pages.dev/?start=penthouse) · [Rooftop](https://aurelis-residences.pages.dev/?start=rooftop)

## Project architecture

```text
aurelis-residences/
├── src/
│   ├── app/                 # Routes, metadata and enquiry API
│   ├── components/          # Showroom interface and scene controls
│   │   └── scene/           # Three.js geometry, materials and rendering
│   └── data/
│       ├── property.ts      # Branding, property metadata, amenities
│       └── residences.ts   # Twenty furnished layout definitions
├── public/
│   ├── images/              # Local views and WebGL fallback gallery
│   ├── materials/           # Real-time architectural materials
│   └── models/              # GLB collection and optional assets
├── scripts/                 # Asset generation and inspection tools
├── tests/e2e/               # Playwright acceptance checks
└── docs/                    # Preview images, asset guide and QA records
```

The architectural layout data drives walls, openings, room dimensions, furniture placement, camera destinations and floor selectors. Optional GLB, HDR and panorama assets can be supplied through the asset manifest in `src/data/property.ts`. See the [asset guide](docs/assets.md) for formats, coordinate conventions and Blender regeneration.

### Rendering and responsive design

The experience uses instanced geometry, reusable textures and adaptive rendering to balance visual fidelity with browser performance. The reduced-graphics mode limits expensive effects; a local gallery provides an alternative to real-time WebGL. Performance varies by device, GPU and browser, and a universal frame-rate guarantee is not made.

## Enquiry configuration

Copy `.env.example` to `.env.local` for local configuration.

| Variable | Purpose |
| --- | --- |
| `NEXT_PUBLIC_SITE_URL` | Canonical website origin; defaults to the Cloudflare Pages address. |
| `AURELIS_SERVER` | Enable the Node deployment when set to `true` for both build and start. |
| `RESEND_API_KEY` | Server-side email provider credential. |
| `VIEWING_FROM` | Verified sender address. |
| `VIEWING_TO` | Sales enquiry inbox. |

The static Cloudflare showcase uses **demo enquiries** and does not send or store a viewing request. Real email notifications require a Node deployment with all three email settings configured. A successful submission is not a confirmed appointment.

Keep credentials server-side and out of version control.

## Build and quality assurance

Run the development server on port 3100 in a separate terminal, then:

```bash
npm run check
npm run lint
npx playwright install chromium
npm test
npm run build
```

For a different server address, set `BASE_URL` before running tests. See [QA and validation history](docs/validation.md) for the recorded browser coverage, room and floor checks, performance measurements and limitations.

The repository documents desktop Chromium and emulated touch testing. Physical phone and native Safari performance require additional verification.

## Deployment

The default production build exports static files into `out/` for Cloudflare Pages. A separate Node deployment is required for server-side enquiry delivery.

```bash
npm run build
npx wrangler pages deploy out --project-name=aurelis-residences --branch=preview
```

Validate the preview before releasing to production. The preview command requires authorized Cloudflare access and does not modify the production branch.

**Live showcase:** [aurelis-residences.pages.dev](https://aurelis-residences.pages.dev/)

---

**Designed and developed by [Manglam Technical Agency](https://manglamtechnicalagency.com/)**

An original demonstration of interactive real-estate experiences, modern web engineering and architectural visualization.
