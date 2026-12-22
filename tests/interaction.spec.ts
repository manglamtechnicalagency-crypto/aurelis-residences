import { test, expect } from "@playwright/test";
test("time changes rendered pixels and a touch pinch zooms the camera", async ({
  page,
  browserName,
}, testInfo) => {
  test.skip(browserName !== "chromium", "Chromium touch emulation");
  await page.setViewportSize({ width: 430, height: 900 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  const main = page.locator("main");
  await expect(main).toHaveAttribute("data-ready", "true", { timeout: 60000 });
  const pixels = () =>
    page.screenshot({ clip: { x: 95, y: 180, width: 234, height: 320 } });
  const day = await pixels();
  await page.getByRole("button", { name: "Night", exact: true }).click();
  await expect(page.getByRole("slider")).toHaveValue("6");
  await expect.poll(async () => !(await pixels()).equals(day)).toBeTruthy();
  const session = await page.context().newCDPSession(page);
  const touches = (r: number) => [
    { x: 200 - r, y: 320, id: 1 },
    { x: 200 + r, y: 320, id: 2 },
  ];
  await session.send("Input.dispatchTouchEvent", {
    type: "touchStart",
    touchPoints: touches(40),
  });
  for (const d of [60, 85, 110])
    await session.send("Input.dispatchTouchEvent", {
      type: "touchMove",
      touchPoints: touches(d),
    });
  await session.send("Input.dispatchTouchEvent", {
    type: "touchEnd",
    touchPoints: [],
  });
  await expect(page.locator("html")).toHaveClass(/navigating/);
  await expect(main).toHaveAttribute("data-mode", "building");
  await page.screenshot({ path: testInfo.outputPath("night.png") });
  await page.getByRole("button", { name: "Reset camera" }).click();
  await page.getByRole("button", { name: "Explore floors" }).click();
  const dialog = page.getByRole("dialog");
  await expect(dialog.locator(".row")).toHaveCount(22);
  await dialog.getByText("Rooftop lounge").click();
  await expect(page.locator("h1")).toHaveText("Rooftop lounge");
});
test("viewing failure keeps the enquiry editable", async ({ page }) => {
  await page.route("**/api/enquiries", (r) =>
    r.request().method() === "POST"
      ? r.fulfill({
          status: 502,
          json: { error: "Delivery failed. Please try again later." },
        })
      : r.fulfill({ json: { demo: false } }),
  );
  await page.goto("/");
  await page.getByRole("button", { name: "Book a viewing" }).click();
  await page.getByLabel("Full name").fill("Visitor Example");
  await page.getByLabel("Email address").fill("visitor@example.com");
  await page.getByLabel("Phone number").fill("5551112345");
  await page.getByLabel("Viewing date").fill("2099-05-14");
  await page
    .getByLabel("Preferred property type")
    .selectOption("Signature penthouse");
  await expect(page.getByLabel("Selected floor")).toHaveValue("20");
  await page.getByRole("button", { name: "Request private viewing" }).click();
  await expect(page.getByText(/Delivery failed/)).toBeVisible();
  await expect(page.getByLabel("Full name")).toHaveValue("Visitor Example");
});
