"use client";
import dynamic from "next/dynamic";
import { useState, useEffect, useRef } from "react";
import { LazyMotion, domAnimation, m } from "motion/react";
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
  Play,
  Pause,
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
import { RoomMap } from "@/components/interface/RoomMap";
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
            run={() => set({ facade: !facade, playing: false })}
          >
            <Box />
          </Action>
        )}
        <Action
          name="Reset camera"
          run={() =>
            set({
              revision: revision + 1,
              top: false,
              facade: false,
              playing: false,
            })
          }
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
const GUEST_LABELS: Record<string, string> = {
  study: "studio",
  library: "library",
};
function formatDetailsSubtitle({
  building,
  failed,
  hover,
  facility,
  inside,
  amenity,
  plan,
  roomInfo,
}: {
  building: boolean;
  failed: boolean;
  hover: number;
  facility: boolean;
  inside: boolean;
  amenity: number;
  plan: ReturnType<typeof layout>;
  roomInfo: ReturnType<typeof layout>["rooms"][number];
}): { text: string; className?: string } | null {
  if (building) {
    if (failed) return null;
    if (!hover)
      return { text: "Select a floor to explore its 3D plan", className: "guide" };
    return {
      text:
        hover === rooftopLevel
          ? "Rooftop lounge"
          : `Floor ${hover} · ${layout(hover).name} · ${layout(hover).area} m²`,
      className: "hover",
    };
  }
  if (facility) return { text: amenities[amenity][1] };
  if (inside) return { text: `${roomInfo.area} m² · ${roomInfo.info}` };
  const secondRoom =
    plan.bedrooms === 2
      ? "2 bedrooms"
      : `1 bedroom + ${GUEST_LABELS[plan.guest] ?? "salon"}`;
  const outdoor = plan.garden === "pool" ? "Plunge pool" : "Balcony";
  return { text: `${plan.area} m²   ·   ${secondRoom}   ·   ${outdoor}` };
}
function getDetailsMeta({
  building,
  facility,
  inside,
  facade,
  floor,
  amenity,
  planName,
  planType,
  roomName,
}: {
  building: boolean;
  facility: boolean;
  inside: boolean;
  facade: boolean;
  floor: number;
  amenity: number;
  planName: string;
  planType: string;
  roomName: string;
}) {
  if (building)
    return { label: p.location, title: facade ? "The Facade" : "The Tower" };
  if (facility)
    return {
      label: amenity === 6 ? "Rooftop" : "Ground level",
      title: amenities[amenity][0],
    };
  if (inside) return { label: `Floor ${floor} · ${planName}`, title: roomName };
  return {
    label: `${planName} · ${planType}`,
    title: floor === 20 ? "Penthouse" : `Floor ${String(floor).padStart(2, "0")}`,
  };
}
function getPlayAriaLabel(building: boolean, playing: boolean) {
  if (building) return playing ? "Stop orbit" : "Auto orbit";
  return playing ? "Stop tour" : "Play tour";
}
function getExploreLabel(building: boolean, mode: string) {
  if (building) return "Explore floors";
  if (mode === "extract") return "Opening plan…";
  return "Explore rooms";
}
function DetailsActions({
  building,
  inside,
  facility,
  mode,
  ready,
  playing,
  room,
  onStep,
  onPanel,
  onTogglePlay,
}: {
  building: boolean;
  inside: boolean;
  facility: boolean;
  mode: string;
  ready: boolean;
  playing: boolean;
  room: number;
  onStep: (d: number) => void;
  onPanel: (panel: "floors" | "rooms" | "amenities") => void;
  onTogglePlay: (startRoom?: number) => void;
}) {
  const showStepper = inside || facility;
  const showPlayback = ready && !facility && mode !== "extract";
  const playLabel = getPlayAriaLabel(building, playing);
  const playText = playing ? "Stop" : building ? "Orbit" : "Play tour";
  return (
    <div className="actions">
      {showStepper ? (
        <>
          <Action name="Previous" run={() => onStep(-1)}>
            <ChevronLeft />
          </Action>
          <button onClick={() => onPanel(facility ? "amenities" : "rooms")}>
            {facility ? "All amenities" : "Explore rooms"}
            <ChevronUp size={15} />
          </button>
          <Action name="Next" run={() => onStep(1)}>
            <ChevronRight />
          </Action>
        </>
      ) : (
        <button
          className="explore"
          disabled={mode === "extract"}
          onClick={() => onPanel(building ? "floors" : "rooms")}
        >
          <Layers3 size={18} />
          {getExploreLabel(building, mode)}
          {mode !== "extract" && <ChevronDown size={15} />}
        </button>
      )}
      {showPlayback && (
        <button
          className="playback"
          aria-label={playLabel}
          onClick={() => onTogglePlay(inside ? room : 0)}
        >
          {playing ? <Pause /> : <Play />}
          <span>{playText}</span>
        </button>
      )}
    </div>
  );
}
function BackBar({
  mode,
  floor,
  amenity,
  inside,
  facility,
  ready,
}: {
  mode: string;
  floor: number;
  amenity: number;
  inside: boolean;
  facility: boolean;
  ready: boolean;
}) {
  const { visit, set } = useTour();
  return (
    <div className="back glass">
      <button onClick={() => (inside ? visit("plan") : visit("building"))}>
        <ArrowLeft size={16} />
        {inside ? "Floor plan" : "Building"}
      </button>
      {inside && ready && <RoomMap />}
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
      {mode === "plan" && (
        <>
          <button
            aria-label="Floor down"
            disabled={floor === 1}
            onClick={() => visit("plan", floor - 1)}
          >
            <ChevronDown size={16} />
          </button>
          <button
            aria-label="Floor up"
            disabled={floor === 20}
            onClick={() => visit("plan", floor + 1)}
          >
            <ChevronUp size={16} />
          </button>
        </>
      )}
      {mode === "plan" && floor === 20 && (
        <button onClick={() => visit("amenity", 6)}>
          Rooftop <ArrowUpRight size={15} />
        </button>
      )}
    </div>
  );
}
function Details() {
  const {
    set,
    mode,
    floor,
    room,
    amenity,
    visit,
    hover,
    facade,
    failed,
    ready,
    playing,
  } = useTour();
  const plan = layout(floor);
  const r = plan.rooms[room];
  const building = mode === "building";
  const inside = mode === "room";
  const facility = mode === "amenity";
  const { label, title } = getDetailsMeta({
    building,
    facility,
    inside,
    facade,
    floor,
    amenity,
    planName: plan.name,
    planType: plan.type,
    roomName: r.name,
  });
  const subtitle = formatDetailsSubtitle({
    building,
    failed,
    hover,
    facility,
    inside,
    amenity,
    plan,
    roomInfo: r,
  });
  const showMarkers = building && !hover && !facade && ready && !playing;
  const go = (d: number) =>
    facility
      ? visit("amenity", (amenity + d + 7) % 7)
      : visit("room", (room + d + 8) % 8);
  const togglePlay = (startRoom?: number) => {
    if (building || playing) set({ playing: !playing });
    else visit("room", startRoom ?? 0, true);
  };
  return (
    <>
      {showMarkers && <Markers />}
      <m.section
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
        {subtitle && <p className={subtitle.className}>{subtitle.text}</p>}
        <DetailsActions
          building={building}
          inside={inside}
          facility={facility}
          mode={mode}
          ready={ready}
          playing={playing}
          room={room}
          onStep={go}
          onPanel={(panel) => set({ panel })}
          onTogglePlay={togglePlay}
        />
      </m.section>
      {!building && (
        <BackBar
          mode={mode}
          floor={floor}
          amenity={amenity}
          inside={inside}
          facility={facility}
          ready={ready}
        />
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
          <strong>
            <small>Floor 20</small>Penthouse
          </strong>
          <ArrowUpRight />
        </span>
      </button>
      <button className="pin mid" onClick={() => set({ panel: "floors" })}>
        <i />
        <span>
          <strong>
            <small>Floors 01–19</small>Residences
          </strong>
          <ArrowUpRight />
        </span>
      </button>
      <button className="pin ground" onClick={() => visit("amenity", 0)}>
        <i />
        <span>
          <strong>
            <small>Ground & roof</small>Amenities
          </strong>
          <ArrowUpRight />
        </span>
      </button>
    </div>
  );
}
const NAV_CHOICES = ["Building", "Residences", "Penthouse", "Amenities"] as const;
const DRAG_HINTS: Record<string, string> = {
  building: "Drag to rotate",
  plan: "Select a room to enter",
  room: "Drag to look · Double-click to zoom",
};
function useTourBootstrap() {
  const { mode, floor, room, amenity, set, visit } = useTour();
  const opened = useRef(false);
  useEffect(() => {
    // Resolve deep links before WebGL starts. The world then stages the
    // requested apartment on mount, including after a context restore.
    if (opened.current) return;
    opened.current = true;
    const params = new URLSearchParams(window.location.search);
    const start = params.get("start");
    const level = Number(params.get("floor"));
    if (start === "penthouse") visit("plan", 20);
    else if (start === "rooftop") visit("amenity", 6);
    else if (Number.isInteger(level) && level >= 1 && level <= 20)
      visit("plan", level);
  }, [visit]);
  useEffect(() => {
    const canvas = document.createElement("canvas");
    const gl = canvas.getContext("webgl2");
    if (!gl) set({ failed: true });
    else gl.getExtension("WEBGL_lose_context")?.loseContext();
  }, [set]);
  useEffect(() => {
    function navigate(e: KeyboardEvent) {
      if (
        e.altKey ||
        e.ctrlKey ||
        e.metaKey ||
        e.defaultPrevented ||
        useTour.getState().panel ||
        e.target instanceof HTMLInputElement
      )
        return;
      if (e.key === "Escape") {
        if (useTour.getState().preparing) {
          if (mode === "extract") visit("building");
          else
            visit(
              mode,
              mode === "room" ? room : mode === "amenity" ? amenity : floor,
            );
        } else if (useTour.getState().playing) set({ playing: false });
        else if (mode === "room") visit("plan");
        else if (mode !== "building") visit("building");
      }
      if (mode === "plan" && e.key === "ArrowUp" && floor < 20)
        visit("plan", floor + 1);
      if (mode === "plan" && e.key === "ArrowDown" && floor > 1)
        visit("plan", floor - 1);
      if (mode === "room" && (e.key === "ArrowRight" || e.key === "ArrowLeft"))
        visit("room", (room + (e.key === "ArrowRight" ? 1 : 7)) % 8);
    }
    window.addEventListener("keydown", navigate);
    return () => window.removeEventListener("keydown", navigate);
  }, [mode, floor, room, amenity, visit, set]);
}
function SiteHeader() {
  const { mode, floor, set, visit } = useTour();
  const active =
    mode === "building" ? 0 : mode === "amenity" ? 3 : floor === 20 ? 2 : 1;
  const actions = [
    () => visit("building"),
    () => set({ panel: "floors" }),
    () => visit("extract", 20),
    () => visit("amenity", 0),
  ];
  return (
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
        {NAV_CHOICES.map((name, i) => (
          <button
            key={name}
            aria-current={active === i ? "page" : undefined}
            onClick={actions[i]}
          >
            {name}
          </button>
        ))}
      </nav>
      <button className="book" onClick={() => set({ panel: "booking" })}>
        Book a viewing <ArrowUpRight size={18} />
      </button>
    </header>
  );
}
function LoadingStatus({
  failed,
  mode,
  gallery,
  progress,
  onNextSlide,
  onRetry,
}: {
  failed: boolean;
  mode: string;
  gallery: number;
  progress: number;
  onNextSlide: () => void;
  onRetry: () => void;
}) {
  return (
    <div className="status glass" role="status">
      {failed ? (
        <>
          {mode === "building" && (
            <button onClick={onNextSlide}>
              Gallery {gallery + 1}/3 <ChevronRight size={17} />
            </button>
          )}
          <button onClick={onRetry}>Retry 3D</button>
        </>
      ) : (
        <>
          <Hand size={18} />
          {progress
            ? `Loading assets · ${progress}%`
            : "Loading architecture…"}
        </>
      )}
    </div>
  );
}
function getBackdropStyle(
  ready: boolean,
  failed: boolean,
  mode: string,
  gallery: number,
  floor: number,
  room: number,
  amenity: number,
) {
  if (ready) return undefined;
  let image = `floors/${floor}`;
  if (mode === "building") image = ["building", "plan", "room0"][gallery];
  else if (mode === "room") image = `floors/${floor}-${room}`;
  else if (mode === "amenity") image = `amenity${amenity}`;
  const selected = failed || mode !== "building" ? image : "building";
  return { backgroundImage: `url(/images/${selected}.webp)` };
}
export default function Home() {
  const { mode, floor, room, amenity, progress, preparing, ready, failed, set, visit, hover } =
    useTour();
  useTourBootstrap();
  const [gallery, slide] = useState(0);
  const backdropStyle = getBackdropStyle(
    ready,
    failed,
    mode,
    gallery,
    floor,
    room,
    amenity,
  );
  const showDragHint = ready && mode !== "extract" && !preparing;
  const retry = () => {
    if (mode === "extract") visit("plan");
    set({ failed: false });
  };
  return (
    <LazyMotion features={domAnimation}>
      <main
        data-mode={mode}
        data-floor={floor}
        data-ready={ready}
        className={hover ? "hovering" : ""}
      >
        <div className="scene" data-gallery={failed} style={backdropStyle}>
          {!failed && <Experience />}
        </div>
        <div className="shade" />
        <SiteHeader />
        <Details />
        {ready && (
          <>
            <Controls />
            <Clock />
            {showDragHint && (
              <div className="drag">
                {mode === "plan" ? <Plus size={18} /> : <Orbit size={20} />}
                {DRAG_HINTS[mode] ?? "Drag to look around"}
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
        {ready && preparing && (
          <div className="preparing" role="status">
            {preparing}
          </div>
        )}
        {!ready && (
          <LoadingStatus
            failed={failed}
            mode={mode}
            gallery={gallery}
            progress={progress}
            onNextSlide={() => slide((gallery + 1) % 3)}
            onRetry={retry}
          />
        )}
        <Panel />
      </main>
    </LazyMotion>
  );
}
