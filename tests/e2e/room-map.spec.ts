import { expect, test } from "@playwright/test";
import { ResidencePage } from "../pages/ResidencePage";

test.use({ reducedMotion: "reduce" });

test("room map tracks the camera and switches viewpoints", async ({ page }) => {
  const tour = new ResidencePage(page);
  await tour.open(11);
  await tour.button("Living room").click();
  await tour.expectRoom(11, "Living room");
  const map = page.getByRole("group", { name: "Jump to a room" });
  await expect(map.getByRole("button")).toHaveCount(8);
  await expect(tour.button("Go to Living room")).toHaveAttribute(
    "aria-current",
    "location",
  );
  const heading = () =>
    map
      .locator(".map-heading")
      .evaluate((el) => getComputedStyle(el).transform);
  const start = await heading();
  await page.mouse.dblclick(890, 330);
  await expect.poll(heading).not.toBe(start);
  await tour.button("Reset camera").click();
  await expect.poll(heading).toBe(start);
  await tour.button("Go to Kitchen").press("Enter");
  await tour.expectRoom(11, "Kitchen");
  await expect(tour.button("Go to Kitchen")).toHaveAttribute(
    "aria-current",
    "location",
  );
  await tour.button("Room map").click();
  await expect(map).toBeHidden();
});

test.describe("touch navigation", () => {
  test.use({ isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
  test("two-finger zoom changes the room view without zooming the page", async ({
    page,
    browserName,
  }) => {
    test.skip(
      browserName !== "chromium",
      "Multi-touch input uses Chromium CDP",
    );
    const tour = new ResidencePage(page);
    await page.setViewportSize({ width: 412, height: 860 });
    await tour.open(11);
    await tour.button("Living room").tap();
    await tour.expectRoom(11, "Living room");
    const session = await page.context().newCDPSession(page);
    const crop = () =>
      page.screenshot({ clip: { x: 86, y: 210, width: 230, height: 280 } });
    const before = await crop();
    for (const radius of [40, 55, 75, 100, 120]) {
      await session.send("Input.dispatchTouchEvent", {
        type: radius === 40 ? "touchStart" : "touchMove",
        touchPoints: [
          { x: 206 - radius, y: 345, id: 1 },
          { x: 206 + radius, y: 345, id: 2 },
        ],
      });
    }
    await session.send("Input.dispatchTouchEvent", {
      type: "touchEnd",
      touchPoints: [],
    });
    await expect.poll(async () => !(await crop()).equals(before)).toBeTruthy();
    expect(await page.evaluate(() => window.visualViewport?.scale)).toBe(1);
    await tour.expectRoom(11, "Living room");
    await tour.button("Reset camera").tap();
    await expect.poll(async () => (await crop()).equals(before)).toBeTruthy();
  });

  test("touch zoom, drag, reset and navigation keep the 3D room active", async ({
    page,
  }) => {
    const tour = new ResidencePage(page);
    const errors: string[] = [];
    page.on("pageerror", (error) => errors.push(error.message));
    page.on("console", (msg) => {
      if (msg.type() === "error") errors.push(msg.text());
    });
    await page.setViewportSize({ width: 390, height: 844 });
    await tour.open(11);
    await tour.button("Living room").tap();
    await tour.expectRoom(11, "Living room");
    const heading = () =>
      page
        .locator("html")
        .evaluate((root) => root.style.getPropertyValue("--heading"));
    const start = await heading();
    await page.touchscreen.tap(250, 300);
    await page.touchscreen.tap(250, 300);
    await expect.poll(heading).not.toBe(start);
    const zoomed = await heading();
    await page.mouse.move(100, 300);
    await page.mouse.down();
    await page.mouse.move(220, 320, { steps: 6 });
    await page.mouse.up();
    await expect.poll(heading).not.toBe(zoomed);
    const turned = await heading();
    await page.setViewportSize({ width: 844, height: 390 });
    await expect(page.locator("canvas")).toHaveCSS("width", "844px");
    expect(await heading()).toBe(turned);
    await page.setViewportSize({ width: 390, height: 844 });
    await expect(page.locator("canvas")).toHaveCSS("width", "390px");
    await tour.button("Reset camera").tap();
    await expect.poll(heading).toBe(start);
    await tour.button("Next").tap();
    await tour.expectRoom(11, "Dining room");
    await expect(tour.main).toHaveAttribute("data-ready", "true");
    await expect(page.locator("canvas")).toBeVisible();
    expect(errors).toEqual([]);
  });

  test("compact room map works in both orientations", async ({ page }) => {
    const tour = new ResidencePage(page);
    await page.setViewportSize({ width: 320, height: 568 });
    await tour.open(20);
    await tour.button("Grand salon").tap();
    const toggle = tour.button("Room map");
    await expect(toggle).toHaveAttribute("aria-expanded", "false");
    await toggle.tap();
    await tour.button("Go to Private spa").tap();
    await tour.expectRoom(20, "Private spa");
    await expect(toggle).toHaveAttribute("aria-expanded", "false");
    await page.setViewportSize({ width: 568, height: 320 });
    await toggle.tap();
    await tour.button("Go to Outdoor terrace").tap();
    await tour.expectRoom(20, "Outdoor terrace");
  });
});
