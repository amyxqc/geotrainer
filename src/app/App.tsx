import { useEffect, useMemo, useState } from "react";
import { loadPacks, type PackIndex } from "../core/packs/index.ts";
import { loadProgress, saveProgress, type Progress } from "../core/store/index.ts";
import { DrillSession } from "../features/drill/DrillSession.tsx";

/**
 * App shell — milestone-1 first playable drill. Loads + validates the bundled
 * packs, restores progress from localStorage, and runs a drill session over the
 * drill cards. The companion flow (T7) and share renderer (T9) mount alongside
 * this as they land.
 */
export function App() {
  const [index, setIndex] = useState<PackIndex | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [progress, setProgress] = useState<Progress | null>(null);

  useEffect(() => {
    try {
      setIndex(loadPacks());
      setProgress(loadProgress(window.localStorage));
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    }
  }, []);

  const drillCards = useMemo(() => index?.byType.drill ?? [], [index]);

  function handleProgress(next: Progress) {
    setProgress(next);
    saveProgress(window.localStorage, next);
  }

  return (
    <main style={{ fontFamily: "system-ui, sans-serif", maxWidth: 640, margin: "3rem auto", padding: "0 1rem" }}>
      <h1>GeoTrainer</h1>
      <p>Learn to read the world — drill the meta, master the map.</p>
      {error && <p style={{ color: "crimson" }}>Pack load error: {error}</p>}
      {index && progress && (
        <>
          <p style={{ color: "#666", fontSize: 14 }}>
            {index.byType.drill.length} drills · {index.byType.meta.length} meta cards ·{" "}
            {Object.keys(index.byRegion).length} regions
          </p>
          <DrillSession cards={drillCards} progress={progress} onProgressChange={handleProgress} />
        </>
      )}
    </main>
  );
}
