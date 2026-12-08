import { fetchActivity } from "@/lib/activity";

// Refresh GitHub data at most every 6 hours.
export const revalidate = 21600;

export async function GET() {
  try {
    const payload = await fetchActivity();
    if (payload.items.length === 0 && !payload.calendar) {
      return Response.json({ items: [], calendar: null }, { status: 503, headers: { "Cache-Control": "no-store" } });
    }
    return Response.json(payload, { headers: { "Cache-Control": "public, s-maxage=21600, stale-while-revalidate=86400" } });
  } catch {
    return Response.json({ items: [], calendar: null }, { status: 503, headers: { "Cache-Control": "no-store" } });
  }
}
