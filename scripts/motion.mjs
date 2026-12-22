import { chromium } from "@playwright/test";
const browser = await chromium.launch({
  channel: "chromium",
  args: ["--enable-unsafe-swiftshader"],
});
const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
page.on("pageerror", (e) => console.error(e.message));
page.on("console", (m) => {
  if (m.type() === "error") console.error(m.text().slice(0, 500));
});
try {
  await page.addInitScript(() => {
    const stats = (window.frameStats = []);
    let draws = 0,
      triangles = 0;
    for (const method of [
      "drawElements",
      "drawElementsInstanced",
      "drawArrays",
      "drawArraysInstanced",
    ]) {
      const api = WebGL2RenderingContext.prototype;
      const draw = api[method];
      api[method] = function (...args) {
        draws++;
        const indexed = method.includes("Elements");
        triangles +=
          ((indexed ? args[1] : args[2]) *
            (method.endsWith("Instanced") ? args.at(-1) : 1)) /
          3;
        return draw.apply(this, args);
      };
    }
    function tick(t) {
      if (draws) stats.push([Math.round(t), draws, Math.round(triangles),document.querySelector("main")?.dataset.mode]);
      draws = triangles = 0;
      requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  });
  await page.goto(process.env.BASE_URL || "http://localhost:3180");
  await page.locator("main[data-ready=true]").waitFor({ timeout: 60000 });
  await page.waitForTimeout(2300);
  async function measure(label, act, duration) {
    await page.evaluate(() => (window.frameStats.length = 0));
    await act();
    await page.waitForTimeout(duration);
    const rows = await page.evaluate(() => window.frameStats);
    const deltas = rows
      .slice(1)
      .map(([t], i) => t - rows[i][0])
      .sort((a, b) => a - b);
    const stalls=rows.flatMap(([t,,,mode],i)=>i>0&&t-rows[i-1][0]>100?[{ms:t-rows[i-1][0],at:t-rows[0][0],mode,previous:rows[i-1][3]}]:[])
    const typical = rows.slice(3).sort((a, b) => a[2] - b[2]);
    console.log(label, {
      frames: rows.length,
      median: deltas[deltas.length >> 1],
      p95: deltas[Math.floor(deltas.length * 0.95)],
      max: deltas.at(-1),stalls,
      drawsAndTriangles: typical[typical.length >> 1]?.slice(1,3),
    });
  }
  const click = (name) =>
    page.getByRole("button", { name, exact: true }).first().click();
  await measure("facade", () => click("Facade view"), 1700);
  await measure("extract", () => page.mouse.click(660, 400), 3800);
  await page.locator('main[data-mode="plan"]').waitFor();
  await measure("room", () => click("Living room"), 1750);
  await measure("adjacent", () => click("Next"), 1750);
  await measure(
    "return",
    () => page.locator("nav button").first().click(),
    2000,
  );
} finally {
  await browser.close();
}
