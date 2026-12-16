"use client";

import { useMemo, useState } from "react";
import { geoNaturalEarth1, geoPath } from "d3-geo";
import { feature } from "topojson-client";
import type { GeometryCollection, Topology } from "topojson-specification";
import type { Feature, FeatureCollection, Geometry } from "geojson";
import worldAtlasRaw from "world-atlas/countries-110m.json";

export interface CountryMetric {
  code: string;
  name: string;
  views: number;
  sharePct: number;
}

/** ISO 3166-1 numeric -> Alpha-2 lookup for BCEA global audience & diaspora countries */
const NUMERIC_TO_ISO2: Record<string, string> = {
  "124": "CA",
  "840": "US",
  "484": "MX",
  "076": "BR",
  "032": "AR",
  "170": "CO",
  "604": "PE",
  "152": "CL",
  "826": "GB",
  "250": "FR",
  "276": "DE",
  "528": "NL",
  "724": "ES",
  "380": "IT",
  "752": "SE",
  "578": "NO",
  "616": "PL",
  "756": "CH",
  "040": "AT",
  "056": "BE",
  "372": "IE",
  "620": "PT",
  "300": "GR",
  "818": "EG",
  "012": "DZ",
  "504": "MA",
  "434": "LY",
  "788": "TN",
  "729": "SD",
  "682": "SA",
  "784": "AE",
  "634": "QA",
  "414": "KW",
  "512": "OM",
  "400": "JO",
  "422": "LB",
  "275": "PS",
  "368": "IQ",
  "792": "TR",
  "231": "ET",
  "566": "NG",
  "710": "ZA",
  "404": "KE",
  "586": "PK",
  "356": "IN",
  "156": "CN",
  "392": "JP",
  "410": "KR",
  "458": "MY",
  "360": "ID",
  "050": "BD",
  "036": "AU",
  "554": "NZ",
};

const TEAL_SCALE = ["#98CCD3", "#63B1BC", "#2F94A2", "#0D646B", "#074852"] as const;
const UNVISITED_FILL = "#DCDFE3";

function getChoroplethFill(views: number, maxViews: number): string {
  if (views <= 0 || maxViews <= 0) return UNVISITED_FILL;
  // Power curve prevents a dominant #1 country (Canada ~52%) from washing out Egypt/US/Gulf mid-tones
  const normalized = Math.pow(views / maxViews, 0.42);
  if (normalized >= 0.86) return TEAL_SCALE[4];
  if (normalized >= 0.62) return TEAL_SCALE[3];
  if (normalized >= 0.44) return TEAL_SCALE[2];
  if (normalized >= 0.28) return TEAL_SCALE[1];
  return TEAL_SCALE[0];
}

interface CountryShape {
  id: string;
  iso2: string | null;
  name: string;
  d: string;
}

const MAP_WIDTH = 960;
const MAP_HEIGHT = 440;

export function WorldMapChoropleth({
  countries,
  selectedCountry,
  onSelectCountry,
}: {
  countries: CountryMetric[];
  selectedCountry: string;
  onSelectCountry: (code: string) => void;
}) {
  const [hovered, setHovered] = useState<{
    name: string;
    iso2: string | null;
    metric: CountryMetric | null;
    x: number;
    y: number;
  } | null>(null);

  const shapes = useMemo<CountryShape[]>(() => {
    const topo = worldAtlasRaw as unknown as Topology<{
      countries: GeometryCollection<{ name?: string }>;
    }>;
    const fcRaw = feature(topo, topo.objects.countries) as FeatureCollection<
      Geometry,
      { name?: string }
    >;

    // Exclude Antarctica (ISO numeric 010) for balanced world framing
    const filteredFeatures: Feature<Geometry, { name?: string }>[] = fcRaw.features.filter(
      (f) => String(f.id ?? "").padStart(3, "0") !== "010",
    );

    const filteredCollection: FeatureCollection<Geometry, { name?: string }> = {
      type: "FeatureCollection",
      features: filteredFeatures,
    };

    const projection = geoNaturalEarth1().fitExtent(
      [
        [10, 8],
        [MAP_WIDTH - 10, MAP_HEIGHT - 8],
      ],
      filteredCollection,
    );
    const pathGenerator = geoPath(projection);

    const out: CountryShape[] = [];
    for (const f of filteredFeatures) {
      const d = pathGenerator(f);
      if (!d) continue;
      const numericId = String(f.id ?? "").padStart(3, "0");
      const iso2 = NUMERIC_TO_ISO2[numericId] ?? null;
      out.push({
        id: numericId || String(out.length),
        iso2,
        name: f.properties?.name ?? iso2 ?? "Region",
        d,
      });
    }
    return out;
  }, []);

  const byCode = useMemo(() => {
    const map = new Map<string, CountryMetric>();
    for (const c of countries) {
      map.set(c.code, c);
    }
    return map;
  }, [countries]);

  const maxViews = useMemo(
    () => Math.max(...countries.map((c) => c.views), 1),
    [countries],
  );

  return (
    <div className="relative overflow-hidden rounded-2xl border border-sand bg-white">
      <div
        className="relative w-full"
        onMouseLeave={() => setHovered(null)}
      >
        <svg
          viewBox={`0 0 ${MAP_WIDTH} ${MAP_HEIGHT}`}
          role="img"
          aria-label="Global visitor distribution choropleth world map"
          className="block h-auto w-full select-none"
        >
          <g>
            {shapes.map((shape) => {
              const metric = shape.iso2 ? (byCode.get(shape.iso2) ?? null) : null;
              const views = metric?.views ?? 0;
              const isSelected = Boolean(shape.iso2 && selectedCountry === shape.iso2);
              const isDimmed = selectedCountry !== "ALL" && !isSelected && views > 0;
              const fill = getChoroplethFill(views, maxViews);
              const isInteractive = Boolean(metric && shape.iso2);

              return (
                <path
                  key={shape.id}
                  d={shape.d}
                  fill={fill}
                  fillOpacity={isDimmed ? 0.32 : 1}
                  stroke={isSelected ? "#0B1F3A" : "#FFFFFF"}
                  strokeWidth={isSelected ? 1.5 : 0.65}
                  strokeLinejoin="round"
                  className={
                    isInteractive
                      ? "cursor-pointer transition-opacity duration-150 hover:opacity-85"
                      : "transition-colors duration-150 hover:fill-[#CFD4DA]"
                  }
                  onMouseMove={(e) => {
                    const rect = e.currentTarget.ownerSVGElement?.getBoundingClientRect();
                    if (!rect) return;
                    setHovered({
                      name: metric?.name ?? shape.name,
                      iso2: shape.iso2,
                      metric,
                      x: e.clientX - rect.left,
                      y: e.clientY - rect.top,
                    });
                  }}
                  onClick={() => {
                    if (!shape.iso2 || !metric) return;
                    onSelectCountry(selectedCountry === shape.iso2 ? "ALL" : shape.iso2);
                  }}
                />
              );
            })}
          </g>
        </svg>

        {/* Crisp Floating Hover Tooltip */}
        {hovered && (
          <div
            style={{
              left: `clamp(12px, ${hovered.x + 14}px, calc(100% - 220px))`,
              top: `max(12px, ${hovered.y - 54}px)`,
            }}
            className="pointer-events-none absolute z-20 w-52 rounded-xl border border-sand bg-nile/95 px-3 py-2 text-xs text-white shadow-lg backdrop-blur-xs"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="truncate font-bold text-white">{hovered.name}</span>
              {hovered.iso2 && (
                <span className="rounded bg-white/15 px-1.5 py-0.5 font-mono text-[0.62rem] font-bold text-gold">
                  {hovered.iso2}
                </span>
              )}
            </div>
            {hovered.metric ? (
              <div className="mt-1 flex items-baseline justify-between gap-2">
                <span className="tabular font-bold text-emerald-300">
                  {hovered.metric.views.toLocaleString()} views
                </span>
                <span className="tabular text-[0.7rem] text-white/75">
                  {hovered.metric.sharePct.toFixed(1)}%
                </span>
              </div>
            ) : (
              <p className="mt-1 text-[0.68rem] text-white/65">No visits in selected period</p>
            )}
            {hovered.metric && (
              <p className="mt-1 text-[0.64rem] text-gold/90">
                {selectedCountry === hovered.iso2
                  ? "Click to show all countries"
                  : "Click to cross-filter dashboard"}
              </p>
            )}
          </div>
        )}
      </div>

      {/* Bottom Legend Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-sand/70 bg-canvas/55 px-4 py-2.5 text-[0.72rem] text-ink-2">
        <span>
          {hovered ? (
            <strong className="tabular text-nile">
              {hovered.name}
              {hovered.iso2 ? ` (${hovered.iso2})` : ""}:{" "}
              {hovered.metric
                ? `${hovered.metric.views.toLocaleString()} pageviews (${hovered.metric.sharePct.toFixed(1)}%)`
                : "0 visits"}
            </strong>
          ) : (
            "Natural Earth projection · Hover any nation for traffic or click a shaded country to cross-filter."
          )}
        </span>

        <div className="flex items-center gap-1.5">
          <span>No visits</span>
          <span
            className="inline-block size-3 rounded-xs border border-sand"
            style={{ backgroundColor: UNVISITED_FILL }}
          />
          <span className="ms-2">Low</span>
          {TEAL_SCALE.map((hex) => (
            <span
              key={hex}
              className="inline-block size-3 rounded-xs"
              style={{ backgroundColor: hex }}
            />
          ))}
          <span>High</span>
        </div>
      </div>
    </div>
  );
}
