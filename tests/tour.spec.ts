import { test, expect, type Page } from "@playwright/test";
import { amenities } from "../src/data/property";
const button = (page: Page, name: string) =>
  page.getByRole("button", { name, exact: true }).first();
const nav = (page: Page, name: string) =>
  page.getByRole("navigation").getByRole("button", { name });
const mode = (page: Page, name: string) =>
  expect(page.locator("main")).toHaveAttribute("data-mode", name);
const failures: string[] = [];
test.beforeEach(({ page }) => {
  failures.length = 0;
  page.on("pageerror", (e) => failures.push(e.message));
  page.on("console", (m) => {
    if (m.type() === "error") failures.push(m.text());
  });
  page.on("response", (r) => {
    if (r.status() >= 400) failures.push(r.url());
  });
});
test.afterEach(() => expect(failures).toEqual([]));
async function ready(page: Page) {
  await page.goto("/");
  await expect(page.locator("main")).toHaveAttribute("data-ready", "true", {
    timeout: 60000,
  });
}
async function rotate(page: Page) {
  const heading = () =>
    page.locator("html").evaluate((e) => e.style.getPropertyValue("--heading"));
  const before = await heading();
  await page.mouse.move(614, 372);
  await page.mouse.down();
  await page.mouse.move(707, 388, { steps: 6 });
  await page.mouse.up();
  await expect.poll(heading).not.toBe(before);
}
test("orbit, zoom, lighting, raycast, floor focus, hotspots and interiors", async ({
  page,
}) => {
  await ready(page);
  await button(page, "Night").click();
  await expect(page.getByRole("slider")).toHaveAttribute(
    "aria-valuetext",
    "Night",
  );
  await rotate(page);
  await button(page, "Zoom in").click();
  await button(page, "Zoom out").click();
  await button(page, "Facade view").click();
  await button(page, "Overview").click();
  await button(page, "Reset camera").click();
  await button(page, "Sunrise").click();
  await page.mouse.move(680, 409);
  await expect(page.locator(".hover")).toContainText("Floor");
  await page.mouse.click(680, 409);
  await mode(page, "extract");
  await expect(page.locator(".hover, .status.glass")).toHaveCount(0);
  await mode(page, "plan");
  await expect(page.locator(".spot")).toHaveCount(8);
  await expect(page.locator(".spot span:visible")).toHaveCount(0);
  await button(page, "Top-down view").click();
  await button(page, "Isometric view").click();
  const living = button(page, "Living room");
  await living.hover();
  await expect(living.locator("span")).toBeVisible();
  await living.click();
  await mode(page, "room");
  await rotate(page);
  await button(page, "Next").click();
  await expect(page.locator("h1")).toHaveText("Dining room");
  await button(page, "Previous").click();
  await button(page, "Floor plan").click();
  await mode(page, "plan");
  await button(page, "Explore rooms").click();
  await page.getByRole("dialog").getByText("Kitchen").click();
  await mode(page, "room");
  await nav(page, "Building").click();
  await mode(page, "building");
  await button(page, "Fullscreen").click();
  await button(page, "Exit fullscreen").click();
});
test("open the top floor and move between the rooftop and penthouse", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await ready(page);
  // Check the smaller crown and the terrace independently of the penthouse below.
  await page.mouse.move(683, 103);
  await expect(page.locator(".hover")).toContainText("Rooftop lounge");
  await page.mouse.move(683, 154);
  await expect(page.locator(".hover")).toContainText("Floor 20");
  await page.mouse.move(683, 127);
  await expect(page.locator(".hover")).toContainText("Rooftop lounge");
  await page.mouse.click(683, 127);
  await expect(page.locator("h1")).toHaveText("Rooftop lounge");
  await page.goto("/?start=penthouse");
  await mode(page, "plan");
  await expect(page.locator("h1")).toHaveText("Penthouse");
  await expect(page.locator(".spot")).toHaveCount(8);
  await button(page, "Rooftop").click();
  await expect(page.locator("h1")).toHaveText("Rooftop lounge");
  await button(page, "Floor 20").click();
  await mode(page, "plan");
  await page.goto("/?start=rooftop");
  await expect(page.locator("h1")).toHaveText("Rooftop lounge");
});
test("penthouse, spa and all seven amenity presets", async ({ page }) => {
  await ready(page);
  await nav(page, "Penthouse").click();
  await mode(page, "plan");
  await button(page, "Private spa").click();
  await expect(page.locator("h1")).toHaveText("Private spa");
  await nav(page, "Amenities").click();
  await mode(page, "amenity");
  for (const [name] of amenities) {
    await button(page, "All amenities").click();
    await page.getByRole("dialog").getByText(name, { exact: true }).click();
    await expect(page.locator("h1")).toHaveText(name);
  }
  await button(page, "Property information and settings").click();
  await page.getByRole("checkbox").check();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toHaveCount(0);
});
test("enquiry rejects invalid fields and validates demo without sending", async ({
  page,
  request,
}) => {
  const bad = await request.post("/api/enquiries", { data: {} });
  expect(bad.status()).toBe(422);
  test.skip(
    !(await (await request.get("/api/enquiries")).json()).demo,
    "No live notifications during tests",
  );
  await ready(page);
  await nav(page, "Residences").click();
  await page.getByRole("button", { name: /18 Premium/ }).click();
  await mode(page, "plan");
  await button(page, "Book a viewing").click();
  await expect(page.getByLabel("Selected floor")).toHaveValue("18");
  await button(page, "Validate demo enquiry").click();
  await expect(page.getByText("Enter your full name")).toBeVisible();
  await page.getByLabel("Full name").fill("Test Visitor");
  await page.getByLabel("Email address").fill("visit@example.com");
  await page.getByLabel("Phone number").fill("5551234567");
  await page.getByLabel("Viewing date").fill("2099-11-25");
  await button(page, "Validate demo enquiry").click();
  await expect(page.getByText(/Demo complete/)).toBeVisible();
});
for (const width of [360, 430])
  test(
    "mobile " + width + " floor sheet, rooms and viewing",
    async ({ browser }) => {
      const page = await browser.newPage({
        viewport: { width, height: width === 360 ? 720 : 932 },
        hasTouch: true,
        isMobile: true,
        reducedMotion: "reduce",
      });
      page.on("pageerror", (e) => failures.push(e.message));
      page.on("response", (r) => {
        if (r.status() >= 400) failures.push(r.url());
      });
      await ready(page);
      await button(page, "Explore floors").tap();
      await page.getByRole("button", { name: /19 Premium/ }).tap();
      await mode(page, "plan");
      await expect(page.locator(".spot")).toHaveCount(8);
      await button(page, "Explore rooms").tap();
      await page.getByRole("dialog").getByText("Master suite").tap();
      await mode(page, "room");
      await button(page, "Book a viewing").tap();
      await expect(page.getByLabel("Selected floor")).toHaveValue("19");
      await button(page, "Close panel").tap();
      await nav(page, "Building").tap();
      await page.close();
    },
  );
test("WebGL unavailable still supports accessible gallery and plans", async ({
  page,
}) => {
  await page.addInitScript(() => {
    const get = HTMLCanvasElement.prototype.getContext;
    Object.defineProperty(HTMLCanvasElement.prototype, "getContext", {
      value: function (type: string, ...rest: unknown[]) {
        return type.includes("webgl")
          ? null
          : Reflect.apply(get, this, [type, ...rest]);
      },
    });
  });
  await page.goto("/");
  await button(page, "Retry 3D").waitFor();
  await page.getByText("Gallery 1/3").click();
  await nav(page, "Penthouse").click();
  await mode(page, "plan");
  await button(page, "Explore rooms").click();
  await page.getByRole("dialog").getByText("Penthouse lounge").click();
  await mode(page, "room");
});
