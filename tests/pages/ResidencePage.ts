import { expect, type Page } from "@playwright/test";
import { layout } from "../../src/data/property";

export class ResidencePage {
  constructor(readonly page: Page) {}

  get main() {
    return this.page.getByRole("main");
  }

  get heading() {
    return this.page.getByRole("heading", { level: 1 });
  }

  button(name: string) {
    return this.page.getByRole("button", { name, exact: true });
  }

  async open(floor: number) {
    await this.page.goto("/?floor=" + floor);
    await expect(this.main).toHaveAttribute("data-ready", "true", {
      timeout: 60_000,
    });
    await this.expectPlan(floor);
  }

  async expectPlan(floor: number) {
    const title =
      floor === 20 ? "Penthouse" : "Floor " + String(floor).padStart(2, "0");
    await expect(this.main).toHaveAttribute("data-mode", "plan");
    await expect(this.main).toHaveAttribute("data-floor", String(floor));
    await expect(this.heading).toHaveText(title);

    // A projected button can be present but hidden behind another marker or the toolbar.
    const names = layout(floor)
      .rooms.map((room) => room.name)
      .sort();
    await expect
      .poll(
        () =>
          this.main.getByRole("button").evaluateAll((buttons, names) => {
            const reachable: string[] = [];
            for (const button of buttons) {
              const name = button.getAttribute("aria-label");
              if (!name || !names.includes(name)) continue;
              const { x, y, width, height } = button.getBoundingClientRect();
              const hit = document.elementFromPoint(
                x + width / 2,
                y + height / 2,
              );
              if (hit && button.contains(hit)) reachable.push(name);
            }
            return reachable.sort();
          }, names),
        { message: "Check all eight room targets on floor " + floor },
      )
      .toEqual(names);
  }

  async expectRoom(floor: number, name: string) {
    await expect(this.main).toHaveAttribute("data-floor", String(floor));
    await expect(this.main).toHaveAttribute("data-mode", "room");
    await expect(this.heading).toHaveText(name);
  }
}
