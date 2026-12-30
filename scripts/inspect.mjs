import { chromium } from "@playwright/test";
import sharp from "sharp";
import { writeFile, rename } from "node:fs/promises";
const browser = await chromium.launch({
  channel: "chromium",
  args: ["--enable-unsafe-swiftshader"],
});
try {
  const page = await browser.newPage({
    viewport: { width: 1440, height: 900 },
  });
  page.setDefaultTimeout(120000);
  page.on("pageerror", (e) => console.log(e.message.slice(0, 500)));
  page.on("console", (m) => {
    if (m.type() === "error" || m.type() === "warning")
      console.log(m.text().slice(0, 500));
  });
  await page.goto(process.env.BASE_URL || "http://localhost:3100", {
    timeout: 100000,
    waitUntil: "domcontentloaded",
  });
  await page.locator("main[data-ready=true]").waitFor({ timeout: 180000 });
  console.log("ready");
  const shot = async (name) => {
    await page.waitForTimeout(2900);
    await page.screenshot({
      path: name + ".jpg",
      quality: 91,
      timeout: 180000,
      animations: "disabled",
    });
  };
  const btn = async (name) => {
    const target = page.getByRole("button", { name, exact: true }).first();
    await target.waitFor({ timeout: 45000 });
    await target.evaluate((el) => el.click());
  };
  const capture = async (name) => {
    await page.waitForTimeout(4000);
    await page.evaluate(() => {
      for (const el of document.querySelectorAll(".spot"))
        el.style.visibility = "hidden";
    });
    const css = await page.addStyleTag({
      content: "main > :not(.scene){visibility:hidden!important}",
    });
    const shot = await page.screenshot({
      type: "png",
      animations: "disabled",
      timeout: 180000,
    });
    await css.evaluate((el) => el.remove());
    await page.evaluate(() => {
      for (const el of document.querySelectorAll(".spot"))
        el.style.visibility = "visible";
    });
    const file = "public/images/" + name + ".webp";
    const temp = file + ".tmp";
    await writeFile(temp, await sharp(shot).webp({ quality: 93 }).toBuffer());
    await rename(temp, file);
    console.log(name);
  };
  await shot("desktop");
  if (process.argv.includes("assets")) {
    await capture("building");
    await page.getByRole("button", { name: "Explore floors" }).waitFor({
      timeout: 45000,
    });
    await btn("Explore floors");
    await page.getByRole("button", { name: /12 Luxury/ }).evaluate((el) => el.click());
    await page.locator("main[data-mode=plan][data-ready=true]").waitFor({
      timeout: 180000,
    });
    await page.waitForTimeout(4000);
    await shot("cutaway");
    await capture("plan");
    await btn("Explore rooms");
    await page
      .getByRole("button", { name: /Living room.*m²/ })
      .evaluate((el) => el.click());
    for (let i = 0; i < 8; i++) {
      await capture("room" + i);
      await btn("Next");
    }
    await btn("Penthouse");
    await page.locator("main[data-mode=plan][data-ready=true]").waitFor({
      timeout: 180000,
    });
    await page.waitForTimeout(4000);
    await capture("penthouse");
    await btn("Explore rooms");
    await page
      .getByRole("button", { name: /Grand salon.*m²/ })
      .evaluate((el) => el.click());
    for (let i = 0; i < 8; i++) {
      await capture("suite" + i);
      await btn("Next");
    }
    await btn("Amenities");
    for (let i = 0; i < 7; i++) {
      await capture("amenity" + i);
      await btn("Next");
    }
  }
  await page.locator("nav button").first().evaluate((el) => el.click());
  await page.setViewportSize({ width: 390, height: 844 });
  await shot("mobile");
} finally {
  await browser.close();
}
