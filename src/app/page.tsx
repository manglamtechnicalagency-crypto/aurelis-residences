"use client";
import dynamic from "next/dynamic";
import { useState, useEffect, useRef } from "react";
import { motion } from "motion/react";
import {
  ArrowUpRight,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  RotateCcw,
  Plus,
  Minus,
  Maximize,
  Minimize,
  Layers3,
  Sun,
  Moon,
  MapPin,
  Info,
  Orbit,
  Box,
  Grid2X2,
  ArrowLeft,
  Hand,
} from "lucide-react";
import { useTour } from "@/stores/experience";
import {
  amenities,
  times,
  property as p,
  layout,
  rooftopLevel,
} from "@/data/property";
import { Panel } from "@/components/interface/Panel";
const Experience = dynamic(() => import("@/components/scene/Experience"), {
  ssr: false,
});
function Action({
  name,
  run,
  children,
}: {
  name: string;
  run: () => void;
  children: React.ReactNode;
}) {
  return (
    <button title={name} aria-label={name} onClick={run}>
      {children}
    </button>
  );
}
function Clock() {
  const { set, time } = useTour();
  return (
    <div className="clock glass">
      <Action name="Sunrise" run={() => set({ time: 0 })}>
        <Sun size={19} />
      </Action>
      <div className="track">
        <input
          aria-label="Time of day"
          aria-valuetext={times[Math.round(time)]}
          type="range"
          min={0}
          max={6}
          step={0.05}
          value={time}
          onChange={(e) => set({ time: +e.target.value })}
        />
      </div>
      <Action name="Night" run={() => set({ time: 6 })}>
        <Moon size={17} />
      </Action>
      <output>{times[Math.round(time)]}</output>
    </div>
  );
}
function Controls() {
  const { mode, top, facade, revision, set } = useTour();
  const [full, toggle] = useState(false);
  useEffect(() => {
    const update = () => toggle(!!document.fullscreenElement);
    document.addEventListener("fullscreenchange", update);
    return () => document.removeEventListener("fullscreenchange", update);
  }, []);
  const zoom = (detail: number) =>
    window.dispatchEvent(new CustomEvent("tourzoom", { detail }));
  return (
    <aside className="tools">
      <div className="compass" aria-label="Compass">
        <span>N</span>
        <svg viewBox="0 0 40 40">
          <path fill="currentColor" d="M20 7 26 28 20 24Z" />
          <path fill="currentColor" opacity=".5" d="M20 7 14 28 20 24Z" />
        </svg>
      </div>
      <div className="glass">
        <Action name="Zoom in" run={() => zoom(0.83)}>
          <Plus />
        </Action>
        <Action name="Zoom out" run={() => zoom(1.2)}>
          <Minus />
        </Action>
      </div>
      <div className="glass">
        {mode === "plan" && (
          <Action
            name={top ? "Isometric view" : "Top-down view"}
            run={() => set({ top: !top })}
          >
            {top ? <Box /> : <Grid2X2 />}
          </Action>
        )}
        {mode === "building" && (
          <Action
            name={facade ? "Overview" : "Facade view"}
            run={() => set({ facade: !facade })}
          >
            <Box />
          </Action>
        )}
        <Action
          name="Reset camera"
          run={() => set({ revision: revision + 1, top: false, facade: false })}
        >
          <RotateCcw />
        </Action>
        <Action
          name={full ? "Exit fullscreen" : "Fullscreen"}
          run={() => {
            if (full && document.fullscreenElement)
              void document.exitFullscreen();
            else if (document.fullscreenEnabled)
              void document.documentElement.requestFullscreen();
            else {
              document.body.classList.toggle("focus");
              toggle(!full);
            }
          }}
        >
          {full ? <Minimize /> : <Maximize />}
        </Action>
      </div>
    </aside>
  );
}
function Details() {
  const { set, mode, floor, room, amenity, visit, hover, facade, failed } =
    useTour();
  const plan = layout(floor),
    r = plan.rooms[room];
  const building = mode === "building",
    inside = mode === "room",
    facility = mode === "amenity";
  const label = building
    ? p.location
    : facility
      ? amenity === 6
        ? "Rooftop"
        : "Ground level"
      : plan.type;
  const title = building
    ? facade
      ? "The Facade"
      : "The Tower"
    : facility
      ? amenities[amenity][0]
      : inside
        ? r.name
        : floor === 20
          ? "Penthouse"
          : "Floor " + String(floor).padStart(2, "0");
  const go = (d: number) =>
    facility
      ? visit("amenity", (amenity + d + 7) % 7)
      : visit("room", (room + d + 8) % 8);
  return (
    <>
      {building && !!hover && (
        <div className={hover >= 18 ? "hover glass upper" : "hover glass"}>
          {hover === rooftopLevel
            ? "Rooftop lounge"
            : `Floor ${hover} · ${layout(hover).type} · ${layout(hover).area} m²`}
        </div>
      )}
      {building && !hover && !facade && !failed && <Markers />}
      <motion.section
        key={title}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="details"
        aria-live="polite"
      >
        <div className="kicker">
          {building && <MapPin size={15} />}
          {label}
        </div>
        <h1>{title}</h1>
        {!building && (
          <p>
            {facility
              ? amenities[amenity][1]
              : inside
                ? r.area + " m² · " + r.info
                : plan.area +
                  " m²   ·   " +
                  (floor === 20 ? "Private spa" : "2 bedrooms") +
                  "   ·   " +
                  (floor === 20 ? "Terrace" : "Balcony")}
          </p>
        )}
        <div className="actions">
          {inside || facility ? (
            <>
              <Action name="Previous" run={() => go(-1)}>
                <ChevronLeft />
              </Action>
              <button
                onClick={() => set({ panel: facility ? "amenities" : "rooms" })}
              >
                {facility ? "All amenities" : "Explore rooms"}
                <ChevronUp size={15} />
              </button>
              <Action name="Next" run={() => go(1)}>
                <ChevronRight />
              </Action>
            </>
          ) : (
            <button
              onClick={() => set({ panel: building ? "floors" : "rooms" })}
            >
              <Layers3 size={18} />
              {building ? "Explore floors" : "Explore rooms"}
              <ChevronDown size={15} />
            </button>
          )}
        </div>
      </motion.section>
      {!building && (
        <div className="back glass">
          <button onClick={() => (inside ? visit("plan") : visit("building"))}>
            <ArrowLeft size={16} />
            {inside ? "Floor plan" : "Building"}
          </button>
          {facility && amenity === 6 && (
            <button onClick={() => visit("extract", 20)}>
              Floor 20 <ArrowUpRight size={15} />
            </button>
          )}
          {!facility && !inside && (
            <button onClick={() => set({ panel: "floors" })}>
              Floor {floor}
              <ChevronDown size={15} />
            </button>
          )}
          {mode === "plan" && floor === 20 && (
            <button onClick={() => visit("amenity", 6)}>
              Rooftop <ArrowUpRight size={15} />
            </button>
          )}
        </div>
      )}
    </>
  );
}
function Markers() {
  const { visit, set } = useTour();
  return (
    <div className="markers">
      <button className="pin high" onClick={() => visit("extract", 20)}>
        <i />
        <span>
          Penthouse
          <ArrowUpRight />
        </span>
      </button>
      <button className="pin mid" onClick={() => set({ panel: "floors" })}>
        <i />
        <span>
          Residences
          <ArrowUpRight />
        </span>
      </button>
      <button className="pin ground" onClick={() => visit("amenity", 0)}>
        <i />
        <span>
          Amenities
          <ArrowUpRight />
        </span>
      </button>
    </div>
  );
}
export default function Home() {
  const {
    mode,
    floor,
    room,
    amenity,
    progress,
    ready,
    failed,
    set,
    visit,
    hover,
  } = useTour();
  const opened = useRef(false);
  useEffect(() => {
    if (opened.current || (!ready && !failed)) return;
    opened.current = true;
    const start = new URLSearchParams(window.location.search).get("start");
    if (start === "penthouse") visit("extract", 20);
    if (start === "rooftop") visit("amenity", 6);
  }, [ready, failed, visit]);
  const [gallery, slide] = useState(0);
  const active =
    mode === "building" ? 0 : mode === "amenity" ? 3 : floor === 20 ? 2 : 1;
  const choices = ["Building", "Residences", "Penthouse", "Amenities"];
  const image =
    mode === "building"
      ? ["building", "plan", "room0"][gallery]
      : mode === "room"
        ? (floor === 20 ? "suite" : "room") + room
        : mode === "amenity"
          ? "amenity" + amenity
          : floor === 20
            ? "penthouse"
            : "plan";
  useEffect(() => {
    const canvas = document.createElement("canvas");
    const gl = canvas.getContext("webgl2");
    if (!gl) set({ failed: true });
    else gl.getExtension("WEBGL_lose_context")?.loseContext();
  }, [set]);
  return (
    <main
      data-mode={mode}
      data-ready={ready}
      className={hover ? "hovering" : ""}
    >
      <div
        className="scene"
        style={
          !ready
            ? {
                backgroundImage:
                  "url(/images/" + (failed ? image : "building") + ".webp)",
              }
            : {}
        }
      >
        {!failed && <Experience />}
      </div>
      <div className="shade" />
      <header>
        <button
          aria-label={p.brand}
          className="brand"
          onClick={() => visit("building")}
        >
          <svg
            width="44"
            height="50"
            viewBox="0 0 46 50"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.45"
          >
            <path d="M1 46 22 3 44 46H37L22 16 8 46ZM14 46 22 29 31 46ZM14 35H32" />
          </svg>
          <span>
            {p.name}
            <small>{p.suffix}</small>
          </span>
        </button>
        <nav aria-label="Explore">
          {choices.map((name, i) => (
            <button
              key={i}
              aria-current={active === i ? "page" : undefined}
              onClick={() =>
                i === 0
                  ? visit("building")
                  : i === 1
                    ? set({ panel: "floors" })
                    : i === 2
                      ? visit("extract", 20)
                      : visit("amenity", 0)
              }
            >
              {name}
            </button>
          ))}
        </nav>
        <button className="book" onClick={() => set({ panel: "booking" })}>
          Book a viewing <ArrowUpRight size={18} />
        </button>
      </header>
      <Details />
      {ready && (
        <>
          <Controls />
          <Clock />
          {mode === "building" && (
            <div className="drag">
              <Orbit size={20} />
              Drag to rotate
            </div>
          )}
        </>
      )}
      <button
        className="info"
        aria-label="Property information and settings"
        onClick={() => set({ panel: "info" })}
      >
        <Info size={17} />
        <span>Demo</span>
      </button>
      {!ready && (
        <div className="status glass" role="status">
          {failed ? (
            <>
              {mode === "building" && (
                <button onClick={() => slide((gallery + 1) % 3)}>
                  Gallery {gallery + 1}/3 <ChevronRight size={17} />
                </button>
              )}
              <button
                onClick={() => {
                  if (mode === "extract") visit("plan");
                  set({ failed: false });
                }}
              >
                Retry 3D
              </button>
            </>
          ) : (
            <>
              <Hand size={18} />
              {progress
                ? "Loading assets · " + progress + "%"
                : "Loading architecture…"}
            </>
          )}
        </div>
      )}
      <Panel />
    </main>
  );
}
