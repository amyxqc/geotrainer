import { useEffect, useState } from "react";
import { loadPacks, type PackIndex } from "../core/packs/index.ts";

/**
 * App shell. M1 milestone-1 skeleton: loads + validates the bundled content
 * packs and reports what the drill engine has to work with. Drill and companion
 * features (T6/T7) mount here as they land.
 */
export function App() {
  const [index, setIndex] = useState<PackIndex | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    try {
      setIndex(loadPacks());
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    }
  }, []);

  return (
    <main style={{ fontFamily: "system-ui, sans-serif", maxWidth: 720, margin: "3rem auto", padding: "0 1rem" }}>
      <h1>GeoTrainer</h1>
      <p>Learn to read the world — drill the meta, master the map.</p>
      {error && <p style={{ color: "crimson" }}>Pack load error: {error}</p>}
      {index && (
        <ul>
          <li>{index.all.length} cards loaded across {index.packNames.length} packs</li>
          <li>{index.byType.meta.length} meta cards · {index.byType.drill.length} drill cards</li>
          <li>Regions with content: {Object.keys(index.byRegion).sort().join(", ")}</li>
        </ul>
      )}
    </main>
  );
}
