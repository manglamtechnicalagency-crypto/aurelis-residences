import * as Dialog from "@radix-ui/react-dialog";
import { ArrowUpRight, X } from "lucide-react";
import { useTour } from "@/stores/experience";
import { amenities, layout, floors, property as p } from "@/data/property";
import { Booking } from "./Booking";
import { Button } from "../ui/button";
export function Panel() {
  const { panel, set, floor, visit, low } = useTour();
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
          onCloseAutoFocus={(e) => {
            e.preventDefault();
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
              Fictional development · Demonstration data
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
                Floors 1–16 · Luxury residences · {layout(1).area} m²
                <br />
                Floors 17–19 · Premium residences · {layout(17).area} m²
                <br />
                Floor 20 · Signature penthouse · {layout(20).area} m²
              </p>
              <p>
                Drag to look around, pinch or scroll to zoom, and select a floor
                to see the furnished plan. Use Explore rooms for a
                keyboard-accessible tour.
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
              {floors.map((n) => (
                <button
                  key={n}
                  className="row"
                  aria-pressed={floor === n}
                  onClick={() => visit("extract", n)}
                >
                  <b>{String(n).padStart(2, "0")}</b>
                  <span>{layout(n).type}</span>
                  {layout(n).area} m²
                  <ArrowUpRight />
                </button>
              ))}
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
                onClick={() => visit("room", i)}
              >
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
                onClick={() => visit("amenity", i)}
              >
                {name}
                <ArrowUpRight />
              </button>
            ))
          )}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
