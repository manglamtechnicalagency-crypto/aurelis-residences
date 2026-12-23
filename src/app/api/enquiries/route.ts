import { enquiry } from "@/lib/enquiry";
import { property, layout } from "@/data/property";
// Cache the capability check without stripping the headers from POST in dev.
export const revalidate = false;
const { RESEND_API_KEY: key, VIEWING_FROM: from, VIEWING_TO: to } = process.env;
const demo = !(key && from && to);
export function GET() {
  return Response.json({ demo });
}
export async function POST(req: Request) {
  if (
    !req.headers.get("content-type")?.startsWith("application/json") ||
    Number(req.headers.get("content-length")) > 12000
  )
    return Response.json({ error: "Invalid request" }, { status: 400 });
  const result = enquiry.safeParse(await req.json().catch(() => null));
  if (
    !result.success ||
    layout(Number(result.data.floor)).type !== result.data.type
  )
    return Response.json(
      { error: "Check the viewing details." },
      { status: 422 },
    );
  if (demo) return Response.json({ demo: true, sent: false });
  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: "Bearer " + key,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from,
        to: [to],
        reply_to: result.data.email,
        subject: property.brand + " viewing enquiry",
        text: Object.entries(result.data)
          .map(([k, v]) => k + " — " + v)
          .join("\n"),
      }),
      signal: AbortSignal.timeout(10000),
    });
    if (response.ok && (await response.json()).id)
      return Response.json({ sent: true });
  } catch {}
  return Response.json(
    { error: "Delivery failed. Please try again later." },
    { status: 502 },
  );
}
