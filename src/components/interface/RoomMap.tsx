import { useState } from "react";
import {
  Armchair,
  Bath,
  BedDouble,
  BookOpen,
  ChefHat,
  ChevronDown,
  Fence,
  LayoutPanelTop,
  Monitor,
  Shirt,
  Sofa,
  Utensils,
} from "lucide-react";
import { layout } from "@/data/property";
import { useTour } from "@/stores/experience";

export function RoomMap() {
  const { floor, room, visit } = useTour();
  const { rooms, w, terrace, guest } = layout(floor);
  const [open, setOpen] = useState(
    () =>
      matchMedia(
        "(min-width: 1100px) and (min-height: 760px) and (hover: hover)",
      ).matches,
  );
  const [preview, setPreview] = useState<number | null>(null);
  const icons = {
    living: Sofa,
    dining: Utensils,
    kitchen: ChefHat,
    master: BedDouble,
    wardrobe: Shirt,
    bath: Bath,
    guest: {
      study: Monitor,
      library: BookOpen,
      bed: BedDouble,
      salon: Armchair,
    }[guest],
    terrace: Fence,
  };
  const depth = 12 + terrace;
  const selected = preview ?? room;
  return (
    <>
      <button
        className="map-toggle"
        aria-expanded={open}
        onClick={() => {
          setPreview(null);
          setOpen(!open);
        }}
      >
        <LayoutPanelTop size={15} /> Room map <ChevronDown size={14} />
      </button>
      {open && (
        <div className="room-map" role="group" aria-label="Jump to a room">
          <div className="map-rooms" style={{ aspectRatio: (2 * w) / depth }}>
            {rooms.map((space, i) => {
              const Icon = icons[space.key];
              return (
                <button
                  key={space.key}
                  aria-label={`Go to ${space.name}`}
                  aria-current={room === i ? "location" : undefined}
                  style={{
                    left: `${((space.x - space.width / 2 + w) / (2 * w)) * 100}%`,
                    top: `${((space.z - space.depth / 2 + 7) / depth) * 100}%`,
                    width: `${(space.width / (2 * w)) * 100}%`,
                    height: `${(space.depth / depth) * 100}%`,
                  }}
                  onMouseEnter={() => setPreview(i)}
                  onMouseLeave={() => setPreview(null)}
                  onFocus={() => setPreview(i)}
                  onBlur={() => setPreview(null)}
                  onClick={() => {
                    setPreview(null);
                    if (
                      matchMedia(
                        "(hover: none), (max-width: 820px), (max-height: 670px)",
                      ).matches
                    )
                      setOpen(false);
                    visit("room", i);
                  }}
                >
                  {room === i ? (
                    <span className="map-heading" />
                  ) : (
                    <Icon size={15} />
                  )}
                </button>
              );
            })}
          </div>
          <div className="map-caption">
            {rooms[selected].name}
            <span>{rooms[selected].area} m²</span>
          </div>
        </div>
      )}
    </>
  );
}
