// Thin wrapper over PostHog (free tier). Without NEXT_PUBLIC_POSTHOG_KEY every call is a
// no-op, so local development and forks work without an analytics account.
import posthog from "posthog-js";

export type AnalyticsEvent =
  | "upload_submitted"
  | "result_viewed"
  | "photo_rejected"
  | "affiliate_click"
  | "style_card_saved"
  | "feedback";

let started = false;

export function initAnalytics(): void {
  const key = process.env.NEXT_PUBLIC_POSTHOG_KEY;
  if (started || !key || typeof window === "undefined") return;
  posthog.init(key, {
    api_host: process.env.NEXT_PUBLIC_POSTHOG_HOST || "https://us.i.posthog.com",
    autocapture: false,
    capture_pageview: true,
    persistence: "localStorage",
  });
  started = true;
}

export function track(event: AnalyticsEvent, props?: Record<string, string | number | boolean>): void {
  if (started) posthog.capture(event, props);
}
