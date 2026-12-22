import {mkdirSync} from "node:fs";
import { chromium } from "@playwright/test";
mkdirSync("test-results",{recursive:true});
const browser = await chromium.launch({
  channel: "chromium",
  args: ["--enable-unsafe-swiftshader"],
});
const page = await browser.newPage({
  viewport: { width: 1280, height: 800 },
  reducedMotion: "reduce",
});
page.on("pageerror", (e) => console.log(e.message.slice(0, 1000)));
page.on("console", (m) => {
  if (m.type() === "error") console.log(m.text().slice(0, 1200));
});
try {
  await page.goto(process.env.BASE_URL || "http://localhost:3180");
  await page.locator("main[data-ready=true]").waitFor({ timeout: 60000 });
  const btn = (name) =>
    page.getByRole("button", { name, exact: true }).first().click();
  const profile = async (name) => {
    await page.waitForTimeout(900);
    await page.screenshot({ path: "test-results/" + name + ".jpg" });
    console.log(
      name,
      await page.evaluate(async () => {
        const canvas = document.querySelector("canvas"),
          gl = canvas.getContext("webgl2"),
          ext = gl.getExtension("WEBGL_debug_renderer_info");
        const renderer = ext
          ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL)
          : "unknown";
        const times = [];
        const start = performance.now();
        let prev = start;
        while (performance.now() - start < 4200) {
          await new Promise(requestAnimationFrame);
          const t = performance.now();
          times.push(t - prev);
          prev = t;
          canvas.dispatchEvent(
            new WheelEvent("wheel", {
              deltaY: times.length % 12 < 6 ? 12 : -12,
              cancelable: true,
              bubbles: true,
            }),
          );
        }
        return {
          renderer,
          frames: times.length, fps: (times.length*1000/(prev-start)).toFixed(1),
          medianMs: times.sort((a, b) => a - b)[times.length >> 1],
          resolution: [canvas.width, canvas.height],
        };
      }),
    );
  };
  await profile("tower");
  await btn("Explore floors");
  await page.getByRole("button", { name: /12 Luxury/ }).click();
  await page.locator("main[data-mode=plan]").waitFor();
  await profile("plan");
  await btn("Explore rooms");
  await page.getByRole("button", { name: /Living room.*m²/ }).click();
  await profile("living");
  await page.locator("nav button").last().click();
  await btn("All amenities");
  await page.getByRole("dialog").getByText("Swimming pool").click();
  await profile("pool");
} finally {
  await browser.close();
}
