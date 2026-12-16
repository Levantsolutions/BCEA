"use client";

import type { AdZone } from "@/lib/schemas";

/**
 * Privacy-first, cookie-free sponsor & engagement telemetry.
 * Works natively in Netlify static export (persists aggregate totals in localStorage
 * and optionally forwards to NEXT_PUBLIC_BACKEND_API_URL when configured).
 */
const seen = new Set<string>();
const AD_LOG_KEY = "bcea_ad_events_v1";

function forwardBackend(endpoint: string, payload: Record<string, string>) {
  const base = process.env.NEXT_PUBLIC_BACKEND_API_URL;
  if (!base) return;
  try {
    void fetch(`${base.replace(/\/$/, "")}${endpoint}`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(payload),
      keepalive: true,
    });
  } catch {
    /* analytics must never break UX */
  }
}

function recordLocal(payload: Record<string, string>) {
  try {
    const raw = localStorage.getItem(AD_LOG_KEY);
    const list = raw ? (JSON.parse(raw) as Record<string, string>[]) : [];
    list.unshift({ ...payload, ts: new Date().toISOString() });
    localStorage.setItem(AD_LOG_KEY, JSON.stringify(list.slice(0, 300)));
    window.dispatchEvent(new CustomEvent("bcea:telemetry", { detail: payload }));
  } catch {
    /* ignore */
  }
}

export function trackImpression(zone: AdZone, sponsorId: string) {
  if (typeof window === "undefined") return;
  const key = `${location.pathname}|${zone}|${sponsorId}`;
  if (seen.has(key)) return;
  seen.add(key);
  const payload = { type: "impression", zone, sponsor_id: sponsorId, path: location.pathname };
  recordLocal(payload);
  forwardBackend("/analytics/ad", payload);
}

export function trackClick(zone: AdZone, sponsorId: string) {
  if (typeof window === "undefined") return;
  const payload = { type: "click", zone, sponsor_id: sponsorId, path: location.pathname };
  recordLocal(payload);
  forwardBackend("/analytics/ad", payload);
}

export function trackEngagement(event: string) {
  if (typeof window === "undefined") return;
  const payload = { type: "engagement", event, path: location.pathname };
  recordLocal(payload);
}
