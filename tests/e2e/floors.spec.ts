import { test, expect } from "@playwright/test";
import { floors, layout } from "../../src/data/property";
import { joint, privateSpace } from "../../src/data/residences";
import { ResidencePage } from "../pages/ResidencePage";

test.describe("Floor architecture", () => {
  test("living, dining and kitchen connect across openings at least 1.5 m wide", () => {
    for (const floor of floors) {
      const common = layout(floor).rooms.filter(
        ({ key }) => key !== "terrace" && !privateSpace(key),
      );
      expect(common).toHaveLength(3);
      // Visit newly connected spaces too, so a route via the dining room counts.
      const reachable = new Set([common[0]]);
      for (const room of reachable) {
        for (const other of common) {
          if ((joint(room, other)?.length ?? 0) >= 1.5) reachable.add(other);
        }
      }
      const isolated = common.filter((room) => !reachable.has(room));
      expect
        .soft(
          isolated.map((r) => r.name),
          "Floor " + floor,
        )
        .toEqual([]);
    }
  });

  test("twenty distinct plans with valid room bounds and camera positions", () => {
    expect(floors).toEqual(Array.from({ length: 20 }, (_, i) => 20 - i));
    const names = new Set<string>();
    const interiors = new Set<string>();
    for (const floor of floors) {
      const plan = layout(floor);
      const { rooms } = plan;
      const label = "Floor " + floor;
      expect(plan.name.trim(), label).not.toBe("");
      expect(names.has(plan.name), label + " repeats a name").toBe(false);
      names.add(plan.name);
      expect(rooms, label).toHaveLength(8);
      expect(new Set(rooms.map((r) => r.name)).size, label).toBe(8);

      // Compare the actual interior geometry independently of labels and finishes.
      const signature = rooms
        .slice(0, 7)
        .map(({ x, z, width, depth }) =>
          [x, z, width, depth].map((m) => m.toFixed(2)).join(","),
        )
        .sort()
        .join("|");
      expect(interiors.has(signature), label + " repeats an interior").toBe(
        false,
      );
      interiors.add(signature);

      let total = 0;
      for (const [i, r] of rooms.entries()) {
        const where = label + " " + r.name;
        const { width, depth } = r;
        expect(width, where).toBeGreaterThan(0);
        expect(depth, where).toBeGreaterThan(0);
        expect(Math.abs(r.eyeX - r.x), where).toBeLessThan(width / 2);
        expect(Math.abs(r.eyeZ - r.z), where).toBeLessThan(depth / 2);
        expect(Math.abs(r.x) + width / 2, where).toBeLessThanOrEqual(plan.w);
        expect(r.z - depth / 2, where).toBeGreaterThanOrEqual(-7);
        expect(r.z + depth / 2, where).toBeLessThanOrEqual(5 + plan.terrace);
        expect(r.area, where).toBeCloseTo(width * depth);
        total += width * depth;
        for (const other of rooms.slice(i + 1)) {
          const dx = (width + other.width) / 2 - Math.abs(r.x - other.x);
          const dz = (depth + other.depth) / 2 - Math.abs(r.z - other.z);
          expect(
            Math.min(dx, dz),
            where + " overlaps " + other.name,
          ).toBeLessThan(1e-6);
        }
      }
      expect(total, label).toBeCloseTo(plan.area);
    }
  });
});

test.describe("3D floor navigation", () => {
  test.use({ reducedMotion: "reduce" });

  test("a guided tour advances and returns control to the visitor", async ({
    page,
  }) => {
    const tour = new ResidencePage(page);
    await tour.open(12);
    await tour.button("Play tour").click();
    await tour.expectRoom(12, "Living room");
    await tour.expectRoom(12, "Dining room");
    await tour.button("Stop tour").click();
    await expect(tour.button("Play tour")).toBeVisible();
    await page.keyboard.press("ArrowRight");
    await tour.expectRoom(12, "Kitchen");
    await page.keyboard.press("Escape");
    await tour.expectPlan(12);
    await page.keyboard.press("ArrowUp");
    await tour.expectPlan(13);
    await page.keyboard.press("ArrowDown");
    await tour.expectPlan(12);
    await page.keyboard.press("Escape");
    await tour.button("Auto orbit").click();
    await expect(tour.button("Stop orbit")).toBeVisible();
    await tour.button("Zoom in").click();
    await expect(tour.button("Auto orbit")).toBeVisible();
  });

  test("all 160 markers are reachable from floor 01 to the penthouse", async ({
    page,
  }) => {
    test.slow();
    const errors: string[] = [];
    page.on("pageerror", (error) => errors.push(error.message));
    page.on("console", (message) => {
      if (message.type() === "error") errors.push(message.text());
    });
    const tour = new ResidencePage(page);
    await tour.open(1);
    for (let floor = 2; floor <= 20; floor++) {
      await test.step("Go up to floor " + floor, async () => {
        await tour.button("Floor up").click();
        await tour.expectPlan(floor);
      });
    }
    await tour.button("Floor down").press("Enter");
    await tour.expectPlan(19);
    await tour.button("Master suite").press("Enter");
    await tour.expectRoom(19, "Master suite");
    await tour.button("Floor plan").press("Space");
    await tour.expectPlan(19);
    expect(errors).toEqual([]);
  });

  test.describe("Touch controls", () => {
    test.use({
      viewport: { width: 360, height: 720 },
      isMobile: true,
      hasTouch: true,
    });

    test("a tap after changing floors opens the right apartment", async ({
      page,
    }) => {
      const tour = new ResidencePage(page);
      await tour.open(19);
      await tour.button("Floor up").tap();
      await tour.expectPlan(20);
      await tour.button("Private spa").tap();
      await tour.expectRoom(20, "Private spa");
      await tour.button("Floor plan").tap();
      await tour.expectPlan(20);
      await tour.button("Floor down").tap();
      await tour.expectPlan(19);
    });
  });
});
