/**
 * Event tracking through Vercel Web Analytics (cookieless, so no consent banner is needed).
 * The adapter injects the Vercel script in production; until it loads, calls are queued.
 * On Vercel's Hobby plan page views are recorded but custom events need a Pro plan.
 * To switch providers, change only this file.
 */
type Props = Record<string, string | number | boolean>;

declare global {
  interface Window {
    va?: (event: "event" | "beforeSend" | "pageview", payload?: unknown) => void;
    vaq?: unknown[][];
  }
}

export function track(name: string, data: Props = {}): void {
  if (typeof window === "undefined") return;
  window.va ??= (...args: unknown[]) => {
    (window.vaq ??= []).push(args);
  };
  try {
    window.va("event", { name, data });
  } catch {
    /* analytics must never break the page */
  }
}

/**
 * Track clicks on elements with data-track="event_name" (extra data-track-* attributes become
 * event data), plus every phone and email link on the site.
 */
export function initClickTracking(): void {
  document.addEventListener(
    "click",
    (e) => {
      const el = (e.target as Element | null)?.closest?.("a, button");
      if (!el) return;
      const name = el.getAttribute("data-track");
      if (name) {
        const data: Props = { page: location.pathname };
        for (const attr of Array.from(el.attributes)) {
          if (attr.name.startsWith("data-track-")) data[attr.name.slice(11)] = attr.value;
        }
        track(name, data);
        return;
      }
      const href = el.getAttribute("href") ?? "";
      if (href.startsWith("tel:")) track("phone_click", { page: location.pathname });
      else if (href.startsWith("mailto:")) track("email_click", { page: location.pathname });
    },
    { capture: true },
  );
}
