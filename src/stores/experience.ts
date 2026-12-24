import { create } from "zustand";
import { property } from "@/data/property";
export type Mode = "building" | "extract" | "plan" | "room" | "amenity";
export type Panel =
  "floors" | "booking" | "info" | "rooms" | "amenities" | null;
const initial = {
  building: property.brand,
  mode: "building" as Mode,
  floor: 0,
  room: 0,
  amenity: 0,
  hover: 0,
  panel: null as Panel,
  time: 3,
  progress: 0,
  low: false,
  ready: false,
  failed: false,
  top: false,
  facade: false,
  playing: false,
  revision: 0,
  zoom: 0,
  booking: false,
  preparing: "",
};
// The live WebGL world stages heavy geometry before a route commits. The
// gallery fallback never waits for a renderer.
type PrepareVisit = (mode: Mode, n: number, commit: () => void) => void;
let preparation: PrepareVisit | undefined;
export function registerVisitPreparation(next: PrepareVisit) {
  preparation = next;
  return () => {
    if (preparation === next) preparation = undefined;
  };
}
export const useTour = create<
  typeof initial & {
    set: (s: Partial<typeof initial>) => void;
    visit: (mode: Mode, n?: number, playing?: boolean) => void;
  }
>((set, get) => ({
  ...initial,
  set,
  visit: (mode, n = 0, playing = false) => {
    const commit = () =>
      set((s) => ({
        preparing: "",
        mode:
          mode === "extract" &&
          (s.failed || s.mode === "plan" || s.mode === "room")
            ? "plan"
            : mode,
        playing,
        hover: 0,
        panel: null,
        top: mode === "plan" && s.mode === "plan" ? s.top : false,
        facade: false,
        zoom: 0,
        revision: s.revision + 1,
        floor:
          mode === "building" || mode === "amenity"
            ? 0
            : mode === "extract" || (mode === "plan" && n)
              ? n
              : s.floor,
        room: mode === "room" ? n : 0,
        amenity: mode === "amenity" ? n : 0,
      }));
    if (preparation && get().ready && !get().failed)
      preparation(mode, n, commit);
    else commit();
  },
}));
