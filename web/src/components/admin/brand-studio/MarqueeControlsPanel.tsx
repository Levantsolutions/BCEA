"use client";

import { RotateCcw, SlidersHorizontal } from "lucide-react";
import type { MarqueeDisplayConfig } from "@/types/bcea";
import { useBrandLibrary } from "@/context/BrandLibraryContext";
import { DEFAULT_BRAND_LIBRARY } from "@/data/seedEnterprise";
import { PartnerMarquee } from "@/components/home/PartnerMarquee";

const HEIGHT_PRESETS: Array<{
  id: MarqueeDisplayConfig["heightPreset"];
  label: string;
  px: string;
  defaultLogo: number;
  defaultScale: number;
}> = [
  { id: "compact", label: "Compact", px: "56px", defaultLogo: 28, defaultScale: 0.85 },
  { id: "standard", label: "Standard", px: "80px", defaultLogo: 40, defaultScale: 1.0 },
  { id: "showcase", label: "Showcase", px: "112px", defaultLogo: 56, defaultScale: 1.2 },
  { id: "large", label: "Large Featured", px: "140px", defaultLogo: 72, defaultScale: 1.38 },
];

const SPEED_PRESETS = [
  { label: "Slow (48s)", value: 48 },
  { label: "Medium (32s)", value: 32 },
  { label: "Fast (18s)", value: 18 },
];

/**
 * Shared Control Panel widget for sizing & pacing the public Homepage Partner Marquee.
 * Mounted inside both `/admin/brand-library` (Tab 1) and `/admin/cms` (Partners & Marquee).
 */
export function MarqueeControlsPanel() {
  const { brand, updateMarqueeConfig } = useBrandLibrary();
  const cfg = brand.marquee;

  return (
    <div className="card space-y-5 p-5 md:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <span className="grid size-9 place-items-center rounded-xl bg-teal-50 text-teal">
            <SlidersHorizontal className="size-4" />
          </span>
          <div>
            <h2 className="font-display text-lg font-extrabold text-nile">
              Community Partners &amp; Accreditations Marquee Controls
            </h2>
            <p className="text-xs text-ink-2">
              Changes preview live below and update the public homepage marquee instantaneously.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <label className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-sand bg-canvas px-3.5 py-1.5 text-xs font-bold text-nile">
            <input
              type="checkbox"
              checked={cfg.enabled}
              onChange={(e) => updateMarqueeConfig({ enabled: e.target.checked })}
              className="size-3.5 accent-emerald"
            />
            {cfg.enabled ? "Marquee Visible" : "Marquee Hidden"}
          </label>
          <button
            type="button"
            onClick={() => updateMarqueeConfig(DEFAULT_BRAND_LIBRARY.marquee)}
            className="inline-flex h-8 items-center gap-1.5 rounded-full border border-sand bg-surface px-3 text-xs font-semibold text-ink-2 hover:border-gold hover:text-nile"
          >
            <RotateCcw className="size-3.5" />
            Reset
          </button>
        </div>
      </div>

      {/* Height Presets */}
      <div>
        <p className="mb-2 text-xs font-bold uppercase tracking-wider text-teal">
          Marquee Height Preset
        </p>
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
          {HEIGHT_PRESETS.map((preset) => {
            const active = cfg.heightPreset === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() =>
                  updateMarqueeConfig({
                    heightPreset: preset.id,
                    logoHeightPx: preset.defaultLogo,
                    cardScale: preset.defaultScale,
                  })
                }
                className={`rounded-xl border p-3 text-start transition ${
                  active
                    ? "border-nile bg-nile text-white shadow-sm"
                    : "border-sand bg-canvas text-nile hover:border-gold"
                }`}
              >
                <p className="text-xs font-bold">{preset.label}</p>
                <p className={`tabular mt-0.5 text-[0.7rem] ${active ? "text-gold" : "text-ink-2"}`}>
                  {preset.px} height
                </p>
              </button>
            );
          })}
        </div>
      </div>

      {/* Fine-Grained Sliders */}
      <div className="grid gap-4 md:grid-cols-3">
        <div className="rounded-xl border border-sand bg-canvas p-4">
          <div className="flex items-center justify-between text-xs font-bold text-nile">
            <span>Logo Height</span>
            <span className="tabular text-teal">{cfg.logoHeightPx}px</span>
          </div>
          <input
            type="range"
            min={24}
            max={84}
            step={2}
            value={cfg.logoHeightPx}
            onChange={(e) => updateMarqueeConfig({ logoHeightPx: Number(e.target.value) })}
            className="mt-2.5 w-full accent-teal"
          />
          <div className="mt-1 flex justify-between text-[0.65rem] text-ink-2">
            <span>24px</span>
            <span>54px</span>
            <span>84px</span>
          </div>
        </div>

        <div className="rounded-xl border border-sand bg-canvas p-4">
          <div className="flex items-center justify-between text-xs font-bold text-nile">
            <span>Card Padding &amp; Scale</span>
            <span className="tabular text-teal">{cfg.cardScale.toFixed(2)}×</span>
          </div>
          <input
            type="range"
            min={0.75}
            max={1.5}
            step={0.05}
            value={cfg.cardScale}
            onChange={(e) => updateMarqueeConfig({ cardScale: Number(e.target.value) })}
            className="mt-2.5 w-full accent-teal"
          />
          <div className="mt-1 flex justify-between text-[0.65rem] text-ink-2">
            <span>0.75×</span>
            <span>1.0×</span>
            <span>1.5×</span>
          </div>
        </div>

        <div className="rounded-xl border border-sand bg-canvas p-4">
          <div className="flex items-center justify-between text-xs font-bold text-nile">
            <span>Scroll Speed</span>
            <span className="tabular text-teal">{cfg.speedSeconds}s / loop</span>
          </div>
          <input
            type="range"
            min={14}
            max={60}
            step={2}
            value={cfg.speedSeconds}
            onChange={(e) => updateMarqueeConfig({ speedSeconds: Number(e.target.value) })}
            className="mt-2.5 w-full accent-teal"
          />
          <div className="mt-2 flex flex-wrap items-center justify-between gap-1">
            {SPEED_PRESETS.map((sp) => (
              <button
                key={sp.label}
                type="button"
                onClick={() => updateMarqueeConfig({ speedSeconds: sp.value })}
                className={`rounded-full px-2 py-0.5 text-[0.65rem] font-semibold ${
                  cfg.speedSeconds === sp.value
                    ? "bg-nile text-gold"
                    : "bg-surface text-ink-2 hover:text-nile"
                }`}
              >
                {sp.label.split(" ")[0]}
              </button>
            ))}
            <label className="ms-auto inline-flex cursor-pointer items-center gap-1 text-[0.68rem] font-semibold text-nile">
              <input
                type="checkbox"
                checked={cfg.pauseOnHover}
                onChange={(e) => updateMarqueeConfig({ pauseOnHover: e.target.checked })}
                className="size-3 accent-emerald"
              />
              Pause on hover
            </label>
          </div>
        </div>
      </div>

      {/* Live Preview Canvas */}
      <div className="overflow-hidden rounded-2xl border border-sand bg-canvas">
        <div className="flex items-center justify-between border-b border-sand bg-surface px-4 py-2 text-[0.7rem] font-bold uppercase tracking-wider text-ink-2">
          <span>Live Public Homepage Preview</span>
          <span className="tabular text-teal">
            {cfg.heightPreset} · {cfg.logoHeightPx}px logo · {cfg.cardScale.toFixed(2)}× · {cfg.speedSeconds}s
          </span>
        </div>
        <PartnerMarquee overrideConfig={cfg} previewMode />
      </div>
    </div>
  );
}
