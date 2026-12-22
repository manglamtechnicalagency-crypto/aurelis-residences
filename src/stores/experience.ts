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
  revision: 0,
  zoom: 0,
  booking: false,
};
export const useTour = create<
  typeof initial & {
    set: (s: Partial<typeof initial>) => void;
    visit: (mode: Mode, n?: number) => void;
  }
>((set) => ({
  ...initial,
  set,
  visit: (mode, n = 0) =>
    set((s) => ({
      mode: mode === "extract" && s.failed ? "plan" : mode,
      hover: 0,
      panel: null,
      top: false,
      facade: false,
      zoom: 0,
      revision: s.revision + 1,
      floor:
        mode === "building" || mode === "amenity"
          ? 0
          : mode === "extract"
            ? n
            : s.floor,
      room: mode === "room" ? n : 0,
      amenity: mode === "amenity" ? n : 0,
    })),
}));
