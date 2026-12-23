import sharp from "sharp";

const overlay = Buffer.from(`
<svg width="1200" height="630" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="left" x1="0" x2="1">
      <stop offset="0" stop-color="#071119" stop-opacity=".83"/>
      <stop offset=".44" stop-color="#071119" stop-opacity=".24"/>
      <stop offset="1" stop-color="#071119" stop-opacity="0"/>
    </linearGradient>
    <linearGradient id="bottom" y1="0" y2="1">
      <stop offset="0" stop-color="#071119" stop-opacity=".08"/>
      <stop offset="1" stop-color="#071119" stop-opacity=".48"/>
    </linearGradient>
  </defs>
  <rect width="1200" height="630" fill="url(#left)"/>
  <rect width="1200" height="630" fill="url(#bottom)"/>
  <circle cx="84" cy="89" r="25" fill="none" stroke="#e8c89a" stroke-width="2"/>
  <path d="M67 106 84 70 101 106H94L84 84 74 106ZM77 106 84 92 91 106Z" fill="none" stroke="#e8c89a" stroke-width="1.8"/>
  <text x="128" y="85" fill="#fffaf0" font-family="Arial,sans-serif" font-size="24" letter-spacing="5">AURELIS</text>
  <text x="130" y="108" fill="#e8c89a" font-family="Arial,sans-serif" font-size="9" letter-spacing="4">RESIDENCES</text>
  <text x="72" y="470" fill="#f7f1e7" font-family="Georgia,serif" font-size="58">The Tower</text>
  <text x="76" y="512" fill="#f4d4a7" font-family="Arial,sans-serif" font-size="16" letter-spacing="2">DUBAI HARBOUR · UAE</text>
  <line x1="76" y1="540" x2="240" y2="540" stroke="#e8c89a" stroke-width="2"/>
  <text x="76" y="574" fill="#ffffff" font-family="Arial,sans-serif" font-size="15" letter-spacing="1">An immersive 3D residence experience</text>
</svg>`);

await sharp("public/images/building.webp")
  .extract({ left: 0, top: 72, width: 1440, height: 756 })
  .resize(1200, 630, { fit: "fill" })
  .composite([{ input: overlay }])
  .jpeg({ quality: 91, mozjpeg: true })
  .toFile("public/images/og-aurelis.jpg");
