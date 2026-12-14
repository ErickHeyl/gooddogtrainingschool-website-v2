import type { APIContext } from "astro";

export const json = (data: unknown, status = 200, headers: Record<string, string> = {}) =>
  new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json", "Cache-Control": "no-store", ...headers },
  });

export function clientIp(ctx: APIContext): string {
  const fwd = ctx.request.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  if (fwd) return fwd;
  try {
    return ctx.clientAddress || "unknown";
  } catch {
    return "unknown";
  }
}

/** Parse a small JSON body; returns undefined if it's too big or not JSON. */
export async function readJson(request: Request, maxBytes = 10_000): Promise<unknown> {
  const text = await request.text();
  if (text.length > maxBytes) return undefined;
  try {
    return JSON.parse(text);
  } catch {
    return undefined;
  }
}
