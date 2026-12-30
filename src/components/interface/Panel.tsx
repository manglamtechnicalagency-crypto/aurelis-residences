import Image from "next/image";
import { useRef } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { ArrowUpRight, X } from "lucide-react";
import { useTour } from "@/stores/experience";
import { amenities, layout, floors, property as p } from "@/data/property";
import { Booking } from "./Booking";
import { Button } from "../ui/button";
import { palettes, privateSpace } from "@/data/residences";
export function MiniPlan({ floor }: { floor: number }) {
  const { w, rooms, palette, terrace } = layout(floor);
  const color = palettes[palette][1];
  return (
    <svg
      className="blueprint"
      viewBox={[-w - 0.3, -7.3, w * 2 + 0.6, 12.6 + terrace].join(" ")}
      aria-hidden="true"
    >
      {rooms.map((r) => (
        <g key={r.key}>
          <rect
            x={r.x - r.width / 2}
            y={r.z - r.depth / 2}
            width={r.width}
            height={r.depth}
            stroke="#564837"
            strokeWidth=".24"
            fill={color}
            fillOpacity={
              privateSpace(r.key) ? 0.29 : r.key === "terrace" ? 0.12 : 0.045
            }
          />
          {r.key === "dining" ? (
            <ellipse cx={r.x} cy={r.z} rx={1.35} ry={0.78} fill={color} />
          ) : (
            <rect
              x={r.x - r.width * 0.24}
              y={r.z - r.depth * 0.215}
              width={r.width * 0.48}
              height={r.depth * 0.43}
              rx=".3"
              fill={color}
              fillOpacity={r.key === "terrace" ? 0 : 0.7}
            />
          )}
        </g>
      ))}
    </svg>
  );
}
export function Panel() {
  const { panel, set, floor, visit, low, mode, room, amenity } = useTour();
  const opener = useRef<HTMLElement | null>(null);
  const plan = layout(floor);
  const title =
    panel &&
    {
      booking: "Book a private viewing",
      info: "The development",
      floors: "Explore floors",
      rooms: "Explore rooms",
      amenities: "Amenities",
    }[panel];
  const close = () => set({ panel: null });
  return (
    <Dialog.Root
      open={!!panel}
      onOpenChange={(open) => {
        if (!open) close();
      }}
    >
      <Dialog.Portal>
        <Dialog.Overlay className="overlay" />
        <Dialog.Content
          className="panel"
          onOpenAutoFocus={() => {
            const active = document.activeElement;
            opener.current =
              active instanceof HTMLElement && active !== document.body
                ? active
                : null;
          }}
          onCloseAutoFocus={(e) => {
            e.preventDefault();
            if (opener.current?.isConnected) {
              opener.current.focus({ preventScroll: true });
              return;
            }
            document
              .querySelector<HTMLButtonElement>(
                'nav button[aria-current="page"]',
              )
              ?.focus();
          }}
        >
          <div className="panelHead">
            <div className="kicker">{p.brand}</div>
            <Dialog.Close asChild>
              <Button variant="icon" aria-label="Close panel">
                <X size={20} />
              </Button>
            </Dialog.Close>
            <Dialog.Title>{title}</Dialog.Title>
            <Dialog.Description className="text-xs text-stone-600">
              {panel === "rooms"
                ? "Floor " +
                  floor +
                  " · " +
                  plan.name +
                  " · " +
                  plan.area +
                  " m²"
                : panel === "floors"
                  ? "Select a level to explore"
                  : "Fictional development · Demonstration data"}
            </Dialog.Description>
          </div>
          {panel === "booking" ? (
            <Booking />
          ) : panel === "info" ? (
            <div className="space-y-5 text-sm leading-relaxed">
              <p>
                {p.brand} is an interactive architectural concept set in{" "}
                {p.location}. The building, location, layouts and specifications
                are illustrative.
              </p>
              <p>
                Floors 1–16 · Luxury residences
                <br />
                Floors 17–19 · Premium residences
                <br />
                Floor 20 · Signature penthouse · {layout(20).area} m²
              </p>
              <p>
                Drag to look around, pinch or scroll to zoom, and select a floor
                to see the furnished plan. Use ↑ and ↓ to change floors, ← and →
                to change rooms, and Escape to go back.
              </p>
              <label className="flex gap-3 items-center min-h-11">
                <input
                  type="checkbox"
                  checked={low}
                  onChange={(e) => set({ low: e.target.checked })}
                />{" "}
                Reduced graphics quality
              </label>
              <p>
                Developed by{" "}
                <a
                  className="underline"
                  href={p.url}
                  target="_blank"
                  rel="noreferrer"
                >
                  {p.agency}
                </a>
              </p>
            </div>
          ) : panel === "floors" ? (
            <>
              <button className="row" onClick={() => visit("amenity", 6)}>
                Rooftop lounge
                <ArrowUpRight />
              </button>
              {floors.map((n) => {
                const home = layout(n);
                return (
                  <button
                    key={n}
                    className="row residence-row"
                    aria-label={
                      String(n).padStart(2, "0") +
                      " " +
                      home.type +
                      " · " +
                      home.name +
                      " · " +
                      home.area +
                      " m²"
                    }
                    aria-pressed={floor === n}
                    onClick={() => visit("extract", n)}
                  >
                    <b>{String(n).padStart(2, "0")}</b>
                    <MiniPlan floor={n} />
                    <span>
                      {home.name}
                      <small>{home.type}</small>
                    </span>
                    {home.area} m²
                    <ArrowUpRight />
                  </button>
                );
              })}
              <button className="row" onClick={() => visit("amenity", 1)}>
                Ground · Reception lobby
                <ArrowUpRight />
              </button>
            </>
          ) : panel === "rooms" ? (
            plan.rooms.map((r, i) => (
              <button
                className="row"
                key={r.name}
                aria-current={
                  mode === "room" && room === i ? "true" : undefined
                }
                onClick={() => visit("room", i)}
              >
                <Image
                  className="preview"
                  unoptimized
                  alt=""
                  width={112}
                  height={76}
                  src={"/images/floors/" + floor + "-" + i + ".webp"}
                />
                <span>{r.name}</span>
                {r.area} m²
                <ArrowUpRight />
              </button>
            ))
          ) : (
            amenities.map(([name], i) => (
              <button
                className="row"
                key={name}
                aria-current={
                  mode === "amenity" && amenity === i ? "true" : undefined
                }
                onClick={() => visit("amenity", i)}
              >
                <Image
                  className="preview"
                  unoptimized
                  alt=""
                  width={112}
                  height={76}
                  src={"/images/amenity" + i + ".webp"}
                />
                <span>{name}</span>
                <ArrowUpRight />
              </button>
            ))
          )}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
