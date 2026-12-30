import { useState, useSyncExternalStore } from "react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { enquiry, today, Enquiry } from "@/lib/enquiry";
import { layout, types, floors } from "@/data/property";
import { useTour } from "@/stores/experience";
import { Button } from "../ui/button";
import { ArrowUpRight } from "lucide-react";
const staticTour = process.env.NEXT_PUBLIC_STATIC_TOUR === "true";
async function fetchDemoMode(): Promise<boolean> {
  if (staticTour) return true;
  try {
    const response = await fetch("/api/enquiries");
    if (!response.ok) return true;
    const payload = (await response.json()) as { demo?: boolean };
    return Boolean(payload.demo);
  } catch {
    return true;
  }
}
let demoSnapshot: boolean | null = staticTour ? true : null;
let demoRequested = staticTour;
const demoListeners = new Set<() => void>();
function subscribeDemo(listener: () => void) {
  demoListeners.add(listener);
  if (!demoRequested) {
    demoRequested = true;
    void fetchDemoMode().then((isDemo) => {
      demoSnapshot = isDemo;
      demoListeners.forEach((cb) => cb());
    });
  }
  return () => {
    demoListeners.delete(listener);
  };
}
const getDemoSnapshot = () => demoSnapshot;
const getDemoServerSnapshot = () => (staticTour ? true : null);
export function Booking() {
  const { floor, set } = useTour();
  const demo = useSyncExternalStore(
    subscribeDemo,
    getDemoSnapshot,
    getDemoServerSnapshot,
  );
  const [status, update] = useState("");
  const [problem, error] = useState("");
  const {
    register,
    control,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<Enquiry>({
    resolver: zodResolver(enquiry),
    defaultValues: { floor: String(floor || 1), type: layout(floor).type },
  });
  const type = useWatch({ control, name: "type" });
  async function submit(data: Enquiry) {
    error("");
    if (demo) {
      update(
        "Demo complete. Your details passed validation. Nothing was sent or saved.",
      );
      return;
    }
    try {
      const res = await fetch("/api/enquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      const result = await res.json();
      if (!res.ok || (!result.sent && !result.demo))
        error(result.error || "Delivery could not be confirmed.");
      else
        update(
          result.sent
            ? "Your viewing request was sent. The team will contact you to confirm the date."
            : "Demo complete. Your details passed validation. Nothing was sent or saved.",
        );
    } catch {
      error("Delivery could not be confirmed. Please try again.");
    }
  }
  if (status)
    return (
      <div role="status">
        <p className="my-6">{status}</p>
        <Button onClick={() => set({ panel: null })}>Return to tour</Button>
      </div>
    );
  return (
    <form onSubmit={handleSubmit(submit)} noValidate>
      {demo && (
        <p className="text-sm bg-[#eae4da] p-3 mb-4">
          Demo mode · Enquiries are validated only. Nothing is sent or saved.
        </p>
      )}
      {(["name", "email", "phone"] as const).map((field, i) => (
        <label key={field}>
          {["Full name", "Email address", "Phone number"][i]}
          <input
            autoComplete={["name", "email", "tel"][i]}
            type={["text", "email", "tel"][i]}
            {...register(field)}
          />
          <small>{errors[field]?.message}</small>
        </label>
      ))}
      <label>
        Preferred property type
        <select
          {...register("type", {
            onChange: (e) =>
              setValue(
                "floor",
                String([1, 17, 20][types.indexOf(e.target.value)]),
              ),
          })}
        >
          {types.map((t) => (
            <option key={t}>{t}</option>
          ))}
        </select>
      </label>
      <div className="grid grid-cols-2 gap-3">
        <label>
          Selected floor
          <select {...register("floor")}>
            {floors
              .filter((n) => layout(n).type === type)
              .map((n) => (
                <option key={n} value={n}>
                  Floor {n}
                </option>
              ))}
          </select>
        </label>
        <label>
          Viewing date
          <input type="date" min={today()} {...register("date")} />
          <small>{errors.date?.message}</small>
        </label>
      </div>
      <label>
        Message (optional)
        <textarea rows={2} {...register("message")} />
        <small>{errors.message?.message}</small>
      </label>
      <div role="alert">{problem}</div>
      <Button className="w-full" disabled={isSubmitting || demo === null}>
        {isSubmitting
          ? "Checking…"
          : demo
            ? "Validate demo enquiry"
            : "Request private viewing"}
        <ArrowUpRight size={17} />
      </Button>
    </form>
  );
}
