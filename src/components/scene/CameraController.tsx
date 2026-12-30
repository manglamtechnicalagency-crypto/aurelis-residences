import { useLayoutEffect, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { MathUtils, PerspectiveCamera, Vector3 } from "three";
import gsap from "gsap";
import { useTour } from "@/stores/experience";
import { layout } from "@/data/property";
import { neighbours } from "./district";
import { height } from "./levels";
import { motionState as m } from "./motionState";

const clamp = MathUtils.clamp;
// target xyz, orbit radius, azimuth, elevation and vertical field of view
function pose(
  x: number,
  y: number,
  z: number,
  r: number,
  a: number,
  e: number,
  f = 39,
  studio = 0,
) {
  return { x, y, z, r, a, e, f, studio };
}
const amenities = [
  pose(0, 3, 9, 14, 0, 0.015, 61),
  pose(0, 1.8, 1, 5.9, 0, 0, 70),
  pose(0, 2.2, 11, 11, -0.49, 0.04, 59),
  pose(-21, 1.4, 1, 13, -0.65, 0.23, 60),
  pose(21, 1, 0, 16, 0.15, 0.18, 56),
  pose(0, 1.25, -16, 3.6, 0.34, 0.15, 82),
  pose(0, 75, 4, 11, 0.58, 0.36, 58),
];
const INITIAL_POSE = pose(0, 38, 0, 162, 0.98, 0.2);
const shortest = (x: number) => Math.atan2(Math.sin(x), Math.cos(x));
export function CameraController() {
  const { gl, size, invalidate, camera } = useThree();
  const { mode, floor, room, amenity, top, facade, revision, visit, zoom } =
    useTour();

  const current = useRef({ ...INITIAL_POSE });
  const goal = useRef({ ...INITIAL_POSE });
  const destination = useRef({ ...INITIAL_POSE });
  const moving = useRef(false);
  const prior = useRef({ mode, floor, room, amenity, revision: -1 });
  const tourTime = useRef(0);
  const playing = useTour((s) => s.playing);
  const panel = useTour((s) => s.panel);
  useLayoutEffect(() => {
    if (!playing || panel) return;
    const resume = () => {
      if (!document.hidden) invalidate();
    };
    resume();
    document.addEventListener("visibilitychange", resume);
    return () => document.removeEventListener("visibilitychange", resume);
  }, [playing, panel, invalidate]);
  const lastHeading = useRef(NaN);
  const reduced = useRef(false);
  const firstFrame = useRef(true);
  const tween = useRef<gsap.core.Timeline | null>(null);
  const aspect = size.width / size.height;
  useLayoutEffect(() => {
    document.documentElement.classList.remove("navigating");
    const c = current.current,
      y = height(floor) + 0.26,
      plan = layout(floor);
    const mobile = aspect < 0.85;
    const compact = size.height <= 530 && aspect > 1;
    const spot = plan.rooms[room];
    const target =
      mode === "amenity"
        ? { ...amenities[amenity] }
        : mode === "room"
          ? pose(
              spot.eyeX,
              y + [1.54, 1.61, 1.69, 1.52, 1.48, 1.55, 1.53, 1.66][room],
              36 + spot.eyeZ,
              0.01,
              spot.look,
              room === 7 ? 0.125 : room === 5 ? 0.275 : 0.15,
              (mobile ? 92 : 73) + (spot.run < 4 ? 9 : 0),
            )
          : mode === "plan"
            ? pose(
                0,
                y + 0.7,
                36 + (plan.terrace - 2) / 2,
                Math.max(
                  (top ? 32 : 36) +
                    (plan.terrace - 2) * 1.6 +
                    (compact ? 12 : 0),
                  (plan.w * 2 + (mobile ? 10 : 8)) / aspect / 0.69,
                ),
                top ? 0 : 0.42,
                top ? 1.569 : 0.88,
                39,
                1,
              )
            : facade
              ? pose(0, 41, 0, 58, 0.27, 0.035)
              : pose(
                  0,
                  mobile
                    ? MathUtils.clamp(24 - (844 - size.height) * 0.036, 14, 25)
                    : compact
                      ? 30
                      : 38.6,
                  0,
                  Math.max(
                    mobile
                      ? MathUtils.clamp(
                          226 + (844 - size.height) * 0.26,
                          201,
                          300,
                        )
                      : compact
                        ? 193
                        : 160,
                    72 / aspect,
                  ),
                  0.54,
                  mobile ? 0.142 : 0.103,
                );
    if (mode === "building" && !facade && mobile && size.width <= 480) {
      // Leave a clear strip between the entrance and the touch controls.
      target.y -= 3;
    }
    if (mode === "amenity" && mobile) target.f += 16;
    // Mobile browser chrome and rotation resize the canvas. Keep the
    // visitor's direction and relative zoom instead of replaying entry.
    if (mode === "room" && revision === prior.current.revision) {
      c.f = clamp((c.f * target.f) / destination.current.f, 34, 102);
      Object.assign(goal.current, c);
      destination.current = target;
      moving.current = false;
      invalidate();
      return;
    }
    tourTime.current = 0;
    if (!useTour.getState().ready && mode !== "building" && mode !== "extract")
      Object.assign(c, target);
    destination.current = target;
    const {
      mode: was,
      floor: prevFloor,
      room: prevRoom,
      amenity: prevAmenity,
    } = prior.current;
    prior.current = { mode, floor, room, amenity, revision };
    // Keep large changes of scene clear of ceilings, walls and the tower core.
    // The outgoing view is briefly retained by SceneBlend during these moves.
    const fromApartment = was === "plan" || was === "room";
    if (
      (mode === "room" && (was !== "room" || room !== prevRoom)) ||
      (mode === "amenity" && (was !== "amenity" || prevAmenity !== amenity)) ||
      ((fromApartment || was === "amenity") && mode === "building")
    ) {
      Object.assign(c, target, {
        a: target.a + 0.075,
        e: target.e + 0.017,
        f: target.f + 5.5,
      });
    }
    if (mode === "plan" && was === "room")
      Object.assign(c, target, { r: target.r * 0.77, e: target.e - 0.19 });
    if (
      mode === "plan" &&
      (was === "extract" ||
        was === "building" ||
        was === "amenity" ||
        (was === "plan" && prevFloor !== floor))
    ) {
      Object.assign(c, target, {
        y: target.y - 1.55 * Math.sign(floor - prevFloor),
        e: was === "extract" ? target.e - 0.23 : target.e,
        r: target.r * (was === "extract" ? 1.12 : 1.06),
      });
    }
    if (mode === "extract" && was === "amenity")
      Object.assign(c, pose(0, y, 0, mobile ? 116 : 92, 0.68, 0.18));
    m.progress = 0;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    reduced.current = reduce;
    firstFrame.current = true;
    const t = gsap.timeline({
      paused: true,
      onComplete: () => {
        moving.current = false;
        // Stay on the chosen storey until its furnished model is ready.
        Object.assign(goal.current, c);
        if (mode === "extract") {
          visit("plan");
          return;
        }
        invalidate();
      },
    });
    tween.current = t;
    moving.current = true;
    if (mode === "extract") {
      // Approach from the visitor's side. Keep the shell intact and never
      // fly through the building when arriving from the other facade.
      const distance = mobile ? 63 : 41;
      t.to(c, {
        ...pose(0, y + 1.2, 0, distance, c.a + 0.075, 0.045, 39),
        duration: mobile ? 0.82 : 1.04,
        ease: "sine.inOut",
      });
    } else {
      target.a = c.a + shortest(target.a - c.a);
      t.to(c, {
        ...target,
        duration:
          mode === "building" && !revision
            ? 1.85
            : mode === "plan"
              ? 0.79
              : 0.94,
        ease: mode === "room" || was === "room" ? "power2.inOut" : "sine.inOut",
      });
    }
    if (reduce) t.progress(1);
    invalidate();
    return () => {
      t.kill();
    };
  }, [
    mode,
    floor,
    room,
    amenity,
    top,
    facade,
    revision,
    aspect,
    size.width,
    size.height,
    visit,
    invalidate,
  ]);
  useLayoutEffect(() => {
    const el = gl.domElement,
      points = new Map<number, Vector3>();
    let press: PointerEvent | null = null;
    let tap: PointerEvent | null = null;
    function inspect(ev: PointerEvent) {
      if (!halt()) return;
      const g = goal.current;
      const normal = destination.current.f;
      if (g.f < normal * 0.75) {
        g.f = normal;
        return;
      }
      // Use the camera's actual projection so the tapped detail stays
      // centred even after dragging, pinching or changing orientation.
      const bounds = el.getBoundingClientRect();
      const ray = new Vector3(
        ((ev.clientX - bounds.left) / bounds.width) * 2 - 1,
        1 - ((ev.clientY - bounds.top) / bounds.height) * 2,
        0,
      )
        .unproject(camera)
        .sub(camera.position)
        .normalize();
      g.a += shortest(Math.atan2(-ray.x, -ray.z) - g.a);
      g.e = clamp(-Math.asin(ray.y), -1.35, 1.36);
      g.f = normal * 0.56;
    }
    function halt() {
      if (mode === "extract") return false;
      if (useTour.getState().playing)
        useTour.getState().set({ playing: false });
      if (useTour.getState().hover) useTour.getState().set({ hover: 0 });
      document.documentElement.classList.add("navigating");
      if (moving.current) {
        tween.current?.kill();
        moving.current = false;
        // Dampen remaining travel while taking rotational input immediately.
        Object.assign(goal.current, current.current);
        if (mode !== "building") {
          const { x, y, z, studio, r, f } = destination.current;
          Object.assign(goal.current, { x, y, z, studio, r, f });
        }
      }
      invalidate();
      return true;
    }
    function magnify(s: number) {
      if (!halt()) return;
      const g = goal.current;
      if (mode === "room") g.f = clamp(g.f * s, 34, 102);
      else
        g.r = clamp(
          g.r * s,
          mode === "building" ? 26 : mode === "plan" ? 11 : 2,
          mode === "plan" ? 135 : Math.max(destination.current.r * 1.15, 255),
        );
    }
    function wheel(ev: WheelEvent) {
      ev.preventDefault();
      magnify(
        Math.exp(
          clamp(ev.deltaY * (ev.deltaMode === 1 ? 16 : 1), -220, 220) * 0.001,
        ),
      );
    }
    function down(ev: PointerEvent) {
      press = mode === "room" && !points.size && ev.button === 0 ? ev : null;
      if (!press) tap = null;
      el.setPointerCapture(ev.pointerId);
      points.set(ev.pointerId, new Vector3(ev.clientX, ev.clientY, 0));
    }
    const next = new Vector3();
    function move(ev: PointerEvent) {
      const p = points.get(ev.pointerId);
      if (!p) return;
      if (press) {
        if (
          Math.hypot(ev.clientX - press.clientX, ev.clientY - press.clientY) < 4
        )
          return;
        press = tap = null;
      }
      next.set(ev.clientX, ev.clientY, 0);
      let other: Vector3 | undefined;
      for (const v of points.values())
        if (v !== p) {
          other = v;
          break;
        }
      if (other) {
        // Coincident fingers have no useful scale and can cause a sudden
        // jump to the closest zoom as one pointer crosses the other.
        const from = p.distanceTo(other);
        const to = next.distanceTo(other);
        if (from >= 8 && to >= 8) magnify(from / to);
      } else {
        if (!halt()) return;
        const g = goal.current;
        const speed =
          mode === "room" ? Math.min(1, g.f / destination.current.f) : 1;
        g.a += (p.x - next.x) * 0.006 * speed;
        g.e = clamp(
          g.e + (next.y - p.y) * 0.005 * speed,
          mode === "room"
            ? -1.35
            : mode === "building"
              ? -Math.min(0.25, (g.y - 2) / g.r)
              : mode === "plan"
                ? 0.18
                : -0.06,
          mode === "room" ? 1.36 : mode === "plan" ? 1.569 : 1.1,
        );
      }
      p.copy(next);
    }
    const up = (ev: PointerEvent) => {
      points.delete(ev.pointerId);
      if (
        press &&
        ev.type === "pointerup" &&
        ev.timeStamp - press.timeStamp < 300
      ) {
        if (
          tap &&
          ev.timeStamp - tap.timeStamp < 350 &&
          Math.hypot(ev.clientX - tap.clientX, ev.clientY - tap.clientY) < 30
        ) {
          inspect(ev);
          tap = null;
        } else tap = ev;
      }
      press = null;
    };
    el.addEventListener("wheel", wheel, { passive: false });
    el.addEventListener("pointerdown", down);
    el.addEventListener("pointermove", move);
    el.addEventListener("lostpointercapture", up);
    el.addEventListener("pointerup", up);
    el.addEventListener("pointercancel", up);
    function buttons(e: Event) {
      magnify((e as CustomEvent<number>).detail);
    }
    window.addEventListener("tourzoom", buttons);
    return () => {
      el.removeEventListener("wheel", wheel);
      el.removeEventListener("pointerdown", down);
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerup", up);
      el.removeEventListener("pointercancel", up);
      el.removeEventListener("lostpointercapture", up);
      window.removeEventListener("tourzoom", buttons);
    };
  }, [gl, camera, invalidate, mode, room, zoom]);
  useFrame(({ camera }, dt) => {
    const cam = camera as PerspectiveCamera;
    const c = current.current;
    // Advance the paused GSAP timeline on the WebGL clock. A delayed idle
    // frame or a tab becoming visible again cannot skip the whole move.
    let animating = moving.current;
    if (moving.current && tween.current) {
      const t = tween.current;
      t.time(t.time() + (firstFrame.current ? 1 / 60 : Math.min(0.085, dt)));
      firstFrame.current = false;
      if (moving.current) invalidate();
    } else {
      if (playing && !panel && !document.hidden) {
        const delta = Math.min(0.09, dt);
        tourTime.current += delta;
        if (mode === "building") {
          goal.current.a += delta * 0.14;
          if (!document.documentElement.classList.contains("navigating"))
            document.documentElement.classList.add("navigating");
        } else if (mode === "room") {
          if (!reduced.current)
            goal.current.a =
              destination.current.a + 0.35 * Math.sin(tourTime.current * 0.66);
          if (tourTime.current >= 5.8) {
            tourTime.current = 0;
            if (room === 7) visit("plan");
            else visit("room", room + 1, true);
          }
        }
        invalidate();
      }
      for (const key of [
        "x",
        "y",
        "z",
        "a",
        "r",
        "e",
        "f",
        "studio",
      ] as const) {
        const goalValue = goal.current[key];
        if (c[key] === goalValue) continue;
        c[key] = reduced.current
          ? goalValue
          : MathUtils.damp(
              c[key],
              goalValue,
              key === "a" || key === "e" ? 13 : 10,
              Math.min(0.045, dt),
            );
        if (Math.abs(c[key] - goalValue) > 0.00005) {
          animating = true;
          invalidate();
        } else c[key] = goalValue;
      }
    }
    m.moving = animating;
    if (mode === "extract") m.progress = tween.current?.progress() ?? 1;
    m.studio = c.studio;
    m.heading = c.a;
    // Rise above foreground roofs during orbit. Keep the user's pitch so
    // it returns smoothly when the line of sight clears the neighbours.
    let pitch = c.e;
    if (mode === "building" || mode === "extract") {
      for (const site of neighbours) {
        const diff = Math.abs(shortest(c.a - Math.atan2(site.x, site.z)));
        const weight =
          (1 - MathUtils.smoothstep(diff, 0.29, 1.16)) *
          MathUtils.smoothstep(c.r, 36, 56);
        const roofAngle = Math.atan2(
          10 + site.floors * 3.38,
          Math.hypot(site.x, site.z) - 21,
        );
        pitch = Math.max(pitch, MathUtils.lerp(c.e, roofAngle, weight));
      }
    }
    m.pitch = pitch;
    cam.position.set(
      c.x + c.r * Math.sin(c.a) * Math.cos(pitch),
      c.y + c.r * Math.sin(pitch),
      c.z + c.r * Math.cos(c.a) * Math.cos(pitch),
    );
    cam.lookAt(c.x, c.y, c.z);
    // Orbit is only used to derive a direction indoors. Keep the viewpoint
    // fixed so turning the head never shifts nearby surfaces sideways.
    if (mode === "room") cam.position.set(c.x, c.y, c.z);
    // Give the cutaway enough depth precision to separate thin inlays
    // and stone finishes from the floor below at the widest plan zoom.
    cam.near =
      mode === "plan"
        ? 0.65
        : mode === "building" || mode === "extract"
          ? 0.25
          : 0.04;
    cam.fov = c.f;
    const landscape = size.height <= 530 && aspect > 1;
    if ((aspect < 0.85 || landscape) && mode === "plan")
      cam.setViewOffset(
        size.width,
        size.height,
        size.width * (landscape ? -0.035 : 0.065),
        size.height * (landscape ? 0.083 : size.height < 620 ? 0.116 : 0.085),
        size.width,
        size.height,
      );
    else if (cam.view?.enabled) cam.clearViewOffset();
    cam.updateProjectionMatrix();
    if (lastHeading.current === c.a) return;
    lastHeading.current = c.a;
    document.documentElement.style.setProperty(
      "--heading",
      -c.a * 57.2958 + "deg",
    );
  }, -2);
  return null;
}
