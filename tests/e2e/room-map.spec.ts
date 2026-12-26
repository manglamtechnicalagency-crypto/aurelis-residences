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
    map.locator(".map-heading").evaluate((el) => getComputedStyle(el).transform);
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
