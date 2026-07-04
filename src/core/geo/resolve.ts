import booleanPointInPolygon from "@turf/boolean-point-in-polygon";
import type { Feature, MultiPolygon, Polygon, Position } from "geojson";
import regionData from "../../assets/geo/ne_50m_admin_0.simplified.json";
import { haversineKm, type LngLat } from "./distance.ts";

/** A country polygon feature carrying its normalized ISO code + name. */
type RegionProps = { iso: string; name: string };
type RegionFeature = Feature<Polygon | MultiPolygon, RegionProps>;

const features = (regionData as { features: RegionFeature[] }).features;

export interface RegionResolution {
  iso: string;
  name: string;
  /** true = the click landed inside this country; false = nearest-country fallback. */
  exact: boolean;
}

/** Iterate every coordinate of a polygon / multipolygon geometry. */
function* eachPosition(geom: Polygon | MultiPolygon): Generator<Position> {
  const rings = geom.type === "Polygon" ? geom.coordinates : geom.coordinates.flat();
  for (const ring of rings) for (const pos of ring) yield pos;
}

/** Minimum great-circle distance (km) from a point to any vertex of a feature. */
function nearestVertexKm(pt: LngLat, feature: RegionFeature): number {
  let min = Infinity;
  for (const [lng, lat] of eachPosition(feature.geometry)) {
    const d = haversineKm(pt, { lng, lat });
    if (d < min) min = d;
  }
  return min;
}

/**
 * Resolve a clicked lng/lat to a country.
 *
 * 1. Point-in-polygon (turf ray-casting) over every country → exact hit.
 * 2. Miss (ocean, or just off a simplified coastline) → nearest country by
 *    minimum vertex distance, flagged `exact: false`.
 *
 * There is no right/wrong answer to grade here — the companion just needs to
 * know which country the user meant. Returns null only if the dataset is empty.
 */
export function resolveRegion(lng: number, lat: number): RegionResolution | null {
  const point: Position = [lng, lat];
  for (const feature of features) {
    if (booleanPointInPolygon(point, feature)) {
      return { iso: feature.properties.iso, name: feature.properties.name, exact: true };
    }
  }
  // Fallback: nearest country (handles ocean clicks + coastline simplification drift).
  let best: RegionFeature | null = null;
  let bestKm = Infinity;
  const pt = { lng, lat };
  for (const feature of features) {
    const d = nearestVertexKm(pt, feature);
    if (d < bestKm) {
      bestKm = d;
      best = feature;
    }
  }
  if (!best) return null;
  return { iso: best.properties.iso, name: best.properties.name, exact: false };
}

/** All ISO codes present in the bundled region dataset (for tests / lookups). */
export function knownRegionCodes(): Set<string> {
  return new Set(features.map((f) => f.properties.iso));
}
