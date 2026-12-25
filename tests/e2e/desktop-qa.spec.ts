import { expect, test } from "@playwright/test";
import { ResidencePage } from "../pages/ResidencePage";

test.use({ viewport: { width: 821, height: 535 }, reducedMotion: "reduce" });

test("a compact laptop can navigate after graphics loss and resume the same floor", async ({
  page,
}) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, "hardwareConcurrency", { value: 4 });
  });
  const tour = new ResidencePage(page);
  await tour.open(20);

  const slider = page.getByRole("slider", { name: "Time of day" });
  await slider.press("ArrowDown");
  await expect(slider).toHaveValue("2.95");
  await tour.expectPlan(20);

  // Simulate a GPU reset during a presentation, after the scene has loaded.
  await page.locator("canvas").evaluate((canvas: HTMLCanvasElement) => {
    const context = canvas.getContext("webgl2");
    const loss = context?.getExtension("WEBGL_lose_context");
    if (!loss) throw new Error("WebGL context loss simulation is unavailable");
    loss.loseContext();
  });
  await expect(tour.button("Retry 3D")).toBeVisible();
  await tour.button("Rooftop").click();
  await expect(tour.heading).toHaveText("Rooftop lounge");
  await tour.button("Floor 20").click();
  await tour.button("Floor down").press("Enter");
  await expect(tour.main).toHaveAttribute("data-floor", "19");
  await tour.button("Retry 3D").click();
  await expect(tour.main).toHaveAttribute("data-ready", "true", {
    timeout: 60_000,
  });
  await tour.expectPlan(19);
  await expect(slider).toHaveValue("2.95");
  await tour.button("Explore rooms").press("Enter");
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toBeHidden();
  await expect(tour.button("Explore rooms")).toBeFocused();
  await tour.expectPlan(19);
});
