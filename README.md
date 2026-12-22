# Aurelis Residences

A full-screen architectural showroom built with Next.js App Router, strict TypeScript, React Three Fiber, Drei, Three.js, GSAP, Motion, Zustand and Tailwind. The enquiry flow uses a Radix dialog, a local shadcn-style button, React Hook Form and Zod.

**Demonstration property.** The design, Dubai Harbour setting, identity, floor schedule, dimensions and room details are fictional. The supplied assets are original procedural models and generated textures. They illustrate the experience and are unsuitable for verifying actual dimensions, views or finishes.

[Desktop preview](docs/desktop.jpg) · [Mobile](docs/mobile.jpg) · [Living room](public/images/room0.webp) · [Pool](public/images/amenity4.webp) · [Floor plan](docs/cutaway.jpg) · [Asset guide](docs/assets.md) · [Test results](docs/validation.md)

## Run

Use Node.js 22.13+ or a compatible newer release. The checked installation used Node 26.15.1 and npm 12.0.2 on Windows. In PowerShell, substitute `npm.cmd` and `npx.cmd` if the local execution policy blocks command shims.

```sh
npm ci
npm run dev -- --port 3100
```

Open [the showroom](http://localhost:3100). The demo works without network calls to third-party services or any API credentials. Drag to orbit, use the wheel or pinch to zoom, and click a level to follow the extraction. Explore floors also lists the ground and rooftop destinations. The sidebar switches between facade and overview or between plan projections. The time slider changes the lighting. In a room, drag to look around or choose a neighbouring room. Use Demo to see property details and reduce rendering quality.

## Configure

- Edit `src/data/property.ts` for names, agency credit, location, floor and room descriptions, layout parameters and the optional asset manifest. The monogram is inline in `src/app/page.tsx` and `src/app/icon.svg`. Keep room anchors and camera offsets aligned with geometry when changing the layout.
- Copy `.env.example` to `.env.local` for local configuration. Set `NEXT_PUBLIC_SITE_URL` to the canonical origin before building for deployment. Its development default is `http://localhost:3000`.
- To enable notifications set `RESEND_API_KEY`, `VIEWING_FROM` (verified sender) and `VIEWING_TO` (sales inbox) on the server and restart. Keep them out of client variables. The server checks fields and the floor/type combination before sending plain text. A successful provider response with an ID indicates a submitted request, with the actual viewing date still pending confirmation.
- With any of those three settings absent, GET `/api/enquiries` reports demo mode. Valid POSTs return `sent: false` and `demo: true` without storing or mailing the submission. The client shows that distinction. There is no database or WhatsApp dependency.

### Top floor and rooftop

Open [floor 20](http://localhost:3100/?start=penthouse) for the furnished penthouse or [the rooftop lounge](http://localhost:3100/?start=rooftop) to see the terrace. The roof and penthouse have separate click targets on the tower. Use Rooftop from the penthouse plan or Floor 20 from the roof to switch directly between them. Both destinations also appear in Explore floors.

## Build and test

```sh
npm run check
npm run lint
npm run build
npm run start -- --port 3180
```

In another PowerShell window, run the following against the production server. Omit the environment variable for the development server on port 3100.

```powershell
npx playwright install chromium
$env:BASE_URL='http://localhost:3180'
npm test
```

Use a Node deployment supporting Next.js route handlers. Before public launch, review the demo content, replace the architectural art with approved production assets, test the real sales inbox with consent, and configure traffic limits and the applicable privacy notice. Confirm performance on the intended hardware.

Development credit [Manglam Technical Agency](https://manglamtechnicalagency.com).
