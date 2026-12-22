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
  page.on("pageerror", (e) => console.log(e.message.slice(0, 500)));
  page.on("console", (m) => {
    if (m.type() === "error" || m.type() === "warning")
      console.log(m.text().slice(0, 500));
  });
  await page.goto(process.env.BASE_URL || "http://localhost:3100", {
    timeout: 100000,
    waitUntil: "domcontentloaded",
  });
  await page
    .locator("main[data-ready=true]")
    .waitFor({ timeout: 75000 })
    .catch(() => {});
  console.log("ready", await page.locator("body").innerText());
  const shot = async (name) => {
    await page.waitForTimeout(2900);
    await page.screenshot({ path: name + ".jpg", quality: 91, timeout: 60000 });
  };
  const btn = (name) =>
    page
      .getByRole("button", { name, exact: true })
      .first()
      .click({ timeout: 16000 });
  const capture = async (name) => {
    await page.waitForTimeout(2150);
    await page.evaluate(() => {
      for (const el of document.querySelectorAll(".spot"))
        el.style.visibility = "hidden";
    });
    const css = await page.addStyleTag({
      content: "main > :not(.scene){visibility:hidden!important}",
    });
    const shot = await page.locator("canvas").screenshot({ timeout: 60000 });
    await css.evaluate((el) => el.remove());
    const file = "public/images/" + name + ".webp";
    const temp = file + ".tmp";
    await writeFile(temp, await sharp(shot).webp({ quality: 88 }).toBuffer());
    await rename(temp, file);
    await page.evaluate(() => {
      for (const el of document.querySelectorAll(".spot"))
        el.style.visibility = "visible";
    });
    console.log(name);
  };
  await shot("desktop");
  if (process.argv.includes("assets")) {
    await capture("building");
    await btn("Explore floors");
    await page.getByRole("button", { name: /12 Luxury/ }).click();
    await page.locator("main[data-mode=plan]").waitFor();
    await shot("cutaway");
    await capture("plan");
    await btn("Explore rooms");
    await page.getByRole("button", { name: /Living room.*m²/ }).click();
    for (let i = 0; i < 8; i++) {
      await capture("room" + i);
      await btn("Next");
    }
    await btn("Penthouse");
    await page.locator("main[data-mode=plan]").waitFor();
    await capture("penthouse");
    await btn("Explore rooms");
    await page.getByRole("button", { name: /Grand salon.*m²/ }).click();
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
  await page.locator("nav button").first().click();
  await page.setViewportSize({ width: 390, height: 844 });
  await shot("mobile");
} finally {
  await browser.close();
}
