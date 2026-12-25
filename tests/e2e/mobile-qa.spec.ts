import { expect, test } from "@playwright/test";
import { ResidencePage } from "../pages/ResidencePage";

test.use({ isMobile: true, hasTouch: true, reducedMotion: "reduce" });

test("a direct tower tap opens a furnished plan that survives tablet rotation", async ({
  page,
}) => {
  const tour = new ResidencePage(page);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await expect(tour.main).toHaveAttribute("data-ready", "true", {
    timeout: 60_000,
  });
  await page.touchscreen.tap(195, 330);
  await expect(tour.main).toHaveAttribute("data-mode", "plan");
  const floor = Number(await tour.main.getAttribute("data-floor"));
  expect(floor).toBeGreaterThanOrEqual(1);
  expect(floor).toBeLessThanOrEqual(20);
  await tour.expectPlan(floor);

  for (const viewport of [
    { width: 768, height: 1024 },
    { width: 1024, height: 768 },
  ]) {
    await page.setViewportSize(viewport);
    await tour.expectPlan(floor);
    await expect(tour.button("Explore rooms")).toBeInViewport({ ratio: 1 });
    await tour.button("Explore rooms").tap();
    await expect(page.getByRole("dialog")).toBeInViewport();
    await tour.button("Close panel").tap();
  }
  await tour.button("Book a viewing").tap();
  await expect(page.getByLabel("Selected floor")).toHaveValue(String(floor));
});

test("compact phone retains room targets and tour controls after rotation", async ({
  page,
}) => {
  const tour = new ResidencePage(page);
  await page.setViewportSize({ width: 320, height: 568 });
  await tour.open(20);
  await expect(tour.button("Rooftop")).toBeInViewport({ ratio: 1 });
  await page.setViewportSize({ width: 568, height: 320 });
  await tour.expectPlan(20);
  await tour.button("Master suite").tap();
  await tour.expectRoom(20, "Master suite");
  await tour.button("Play tour").tap();
  await tour.button("Stop tour").tap();
  await tour.button("Floor plan").tap();
  await tour.expectPlan(20);
  await tour.button("Rooftop").tap();
  await expect(tour.heading).toHaveText("Rooftop lounge");
});
