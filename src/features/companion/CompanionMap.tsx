import { useEffect, useRef, useState } from "react";
import maplibregl, { type StyleSpecification } from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
import type { GeoJSON } from "geojson";
import regionData from "../../assets/geo/ne_50m_admin_0.simplified.json";
import { resolveRegion, type RegionResolution } from "../../core/geo/index.ts";
import type { PackIndex } from "../../core/packs/index.ts";
import type { MetaCard } from "../../core/schema/pack.ts";
import { buildShareLines, downloadBlob, renderShareCardBlob } from "../share/shareCard.ts";
import { explainRegion } from "./lookup.ts";

// Basemap style with NO external tiles/glyphs: the bundled country polygons are
// the map. Land + borders only; country names are shown via HTML on hover/click,
// which sidesteps MapLibre's glyph-server requirement for label text.
const OCEAN = "#a9c9e8";
const LAND = "#e8e4d8";
const LAND_HOVER = "#cfe0a3";
const BORDER = "#8a8a7a";

const style: StyleSpecification = {
  version: 8,
  sources: {
    countries: { type: "geojson", data: regionData as GeoJSON, generateId: true },
  },
  layers: [
    { id: "ocean", type: "background", paint: { "background-color": OCEAN } },
    {
      id: "country-fill",
      type: "fill",
      source: "countries",
      paint: {
        "fill-color": [
          "case",
          ["boolean", ["feature-state", "hover"], false],
          LAND_HOVER,
          LAND,
        ],
      },
    },
    { id: "country-line", type: "line", source: "countries", paint: { "line-color": BORDER, "line-width": 0.5 } },
  ],
};

/**
 * The "explain my miss" companion. Click where a round actually was; the map
 * resolves which country you meant (turf point-in-polygon + nearest-country
 * fallback) and shows the ranked, sourced tells you should have read for a place
 * like that. Never touches Google/GeoGuessr imagery — the location comes from
 * your click.
 */
export function CompanionMap({ index }: { index: PackIndex }) {
  const container = useRef<HTMLDivElement>(null);
  const [selection, setSelection] = useState<RegionResolution | null>(null);
  const [cards, setCards] = useState<MetaCard[]>([]);

  useEffect(() => {
    if (!container.current) return;
    const map = new maplibregl.Map({
      container: container.current,
      style,
      center: [15, 20],
      zoom: 1.2,
      attributionControl: { customAttribution: "Boundaries: Natural Earth (public domain)" },
    });

    const popup = new maplibregl.Popup({ closeButton: false, closeOnClick: false });
    let hovered: number | string | undefined;

    map.on("mousemove", "country-fill", (e) => {
      map.getCanvas().style.cursor = "pointer";
      const f = e.features?.[0];
      if (!f) return;
      if (hovered !== undefined) map.setFeatureState({ source: "countries", id: hovered }, { hover: false });
      hovered = f.id;
      map.setFeatureState({ source: "countries", id: hovered! }, { hover: true });
      popup.setLngLat(e.lngLat).setText(String(f.properties?.name ?? "")).addTo(map);
    });
    map.on("mouseleave", "country-fill", () => {
      map.getCanvas().style.cursor = "";
      if (hovered !== undefined) map.setFeatureState({ source: "countries", id: hovered }, { hover: false });
      hovered = undefined;
      popup.remove();
    });

    map.on("click", (e) => {
      const r = resolveRegion(e.lngLat.lng, e.lngLat.lat);
      setSelection(r);
      setCards(r ? explainRegion(index, r.iso) : []);
    });

    return () => map.remove();
  }, [index]);

  return (
    <section aria-label="companion" style={{ display: "grid", gap: "1rem" }}>
      <p style={{ color: "#666", fontSize: 14, margin: 0 }}>
        Click where a round actually was — get the tells you should have read for a place like that.
      </p>
      <div ref={container} style={{ height: 360, borderRadius: 8, overflow: "hidden" }} />
      {selection && (
        <div aria-label="explanation">
          <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 4 }}>
            <h2 style={{ margin: 0 }}>
              {selection.name} {!selection.exact && <small style={{ color: "#888" }}>(nearest land)</small>}
            </h2>
            {cards.length > 0 && (
              <button
                onClick={async () => {
                  const lines = buildShareLines(selection.name, cards);
                  const blob = await renderShareCardBlob(lines);
                  downloadBlob(blob, `geotrainer-${selection.iso.toLowerCase()}.png`);
                }}
              >
                Share as image
              </button>
            )}
          </div>
          {cards.length === 0 ? (
            <p>
              No pack for {selection.name} yet.{" "}
              <a href="https://github.com/amyxqc/geotrainer" target="_blank" rel="noreferrer">
                Contribute one →
              </a>
            </p>
          ) : (
            cards.map((card) => (
              <article key={card.id} style={{ marginBottom: "1rem" }}>
                <h3 style={{ marginBottom: 4 }}>{card.title}</h3>
                <ul style={{ paddingLeft: "1.1rem" }}>
                  {card.tells.map((tell, i) => (
                    <li key={i} style={{ marginBottom: 8 }}>
                      <strong>{tell.text}</strong>
                      <div style={{ color: "#555", fontSize: 14 }}>{tell.how_to_spot}</div>
                      <a href={tell.source} target="_blank" rel="noreferrer" style={{ fontSize: 12 }}>
                        source
                      </a>
                    </li>
                  ))}
                </ul>
              </article>
            ))
          )}
        </div>
      )}
    </section>
  );
}
