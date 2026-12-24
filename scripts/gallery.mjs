// Render real views of the selected apartments for the WebGL-free tour.
// Pass a list of floor numbers to regenerate only changed layouts.
import { chromium, expect } from "@playwright/test";
import { mkdir } from "node:fs/promises";
import sharp from "sharp";
import { residences } from "../src/data/residences.ts";

const selected = process.argv.slice(2).map(Number);
const levels = selected.length
  ? selected
  : Array.from({ length: 20 }, (_, i) => i + 1);
const folder = process.env.GALLERY_DIR || "public/images/floors";
await mkdir(folder, { recursive: true });
const browser = await chromium.launch({
  channel: "chromium",
  args: ["--enable-unsafe-swiftshader"],
});
try {
  const page = await browser.newPage({
    viewport: { width: 960, height: 660 },
    reducedMotion: "reduce",
  });
  page.setDefaultTimeout(90000);
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  const main = page.getByRole("main");
  const button = (name) =>
    page.getByRole("button", { name, exact: true }).first();
  await page.goto(
    (process.env.BASE_URL || "http://localhost:3000") + "/?floor=" + levels[0],
  );
  await main.locator('[aria-label="Top-down view"]').waitFor();
  // Keep layout, interaction and canvas sizing intact while hiding the UI.
  await page.addStyleTag({
    content: "main > :not(.scene),.spot {opacity:0!important}",
  });
  const capture = async (name) => {
    // The renderer returns to full resolution after three quiet frames.
    await page.evaluate(async () => {
      for (let i = 0; i < 6; i++) await new Promise(requestAnimationFrame);
    });
    if (errors.length) throw new Error(errors.join("\n"));
    await expect(main).toHaveAttribute("data-ready", "true");
    const pixels = await page.screenshot({ type: "png" });
    const file =
      name === "tower" && !process.env.GALLERY_DIR
        ? "public/images/building.webp"
        : folder + "/" + name + ".webp";
    await sharp(pixels).webp({ quality: 80 }).toFile(file);
  };
  if (levels.includes(1)) {
    await page.setViewportSize({ width: 1440, height: 900 });
    await button("Building").click();
    await expect(main).toHaveAttribute("data-mode", "building");
    await capture("tower");
    await page.setViewportSize({ width: 960, height: 660 });
    await button("Explore floors").click();
    await page
      .getByRole("dialog")
      .getByRole("button", {
        name: new RegExp("^" + String(levels[0]).padStart(2, "0") + " "),
      })
      .click();
  }
  for (const [i, level] of levels.entries()) {
    if (i) {
      await button("Floor " + levels[i - 1]).click();
      await page
        .getByRole("dialog")
        .getByRole("button", {
          name: new RegExp("^" + String(level).padStart(2, "0") + " "),
        })
        .click();
    }
    await expect(main).toHaveAttribute("data-floor", String(level));
    await expect(main).toHaveAttribute("data-mode", "plan");
    await page.mouse.move(2, 2);
    await capture(String(level));
    await button(level === 20 ? "Grand salon" : "Living room").click();
    await expect(main).toHaveAttribute("data-mode", "room");
    for (let r = 0; r < 8; r++) {
      if (r) await button("Next").click();
      await expect(page.getByRole("heading", { level: 1 })).toHaveText(
        residences[level - 1].rooms[r].name,
      );
      await capture(level + "-" + r);
    }
    await button("Floor plan").click();
    await expect(main).toHaveAttribute("data-mode", "plan");
    console.log("Rendered floor " + level + " and all eight rooms");
  }
} finally {
  await browser.close();
}
