import { useEffect, useMemo, useState } from "react";
import { loadPacks, type PackIndex } from "../core/packs/index.ts";
import { loadProgress, saveProgress, type Progress } from "../core/store/index.ts";
import { DrillSession } from "../features/drill/DrillSession.tsx";
import { CompanionMap } from "../features/companion/CompanionMap.tsx";

type View = "companion" | "drill";

/**
 * App shell — milestone 1. Loads + validates the bundled packs, restores
 * progress from localStorage, and offers the two pillars: the "explain my miss"
 * companion (the hero flow) and the drill engine (flashcard + MC).
 */
export function App() {
  const [index, setIndex] = useState<PackIndex | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [progress, setProgress] = useState<Progress | null>(null);
  const [view, setView] = useState<View>("companion");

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

  const tab = (id: View, label: string) => (
    <button
      onClick={() => setView(id)}
      aria-pressed={view === id}
      style={{
        padding: "0.4rem 0.9rem",
        border: "1px solid #ccc",
        borderRadius: 6,
        background: view === id ? "#3b82f6" : "#fff",
        color: view === id ? "#fff" : "#333",
        cursor: "pointer",
      }}
    >
      {label}
    </button>
  );

  return (
    <main style={{ fontFamily: "system-ui, sans-serif", maxWidth: 720, margin: "2.5rem auto", padding: "0 1rem" }}>
      <h1 style={{ marginBottom: 4 }}>GeoTrainer</h1>
      <p style={{ color: "#666", marginTop: 0 }}>Learn to read the world — drill the meta, master the map.</p>
      {error && <p style={{ color: "crimson" }}>Pack load error: {error}</p>}
      {index && progress && (
        <>
          <nav style={{ display: "flex", gap: 8, margin: "1rem 0 1.5rem" }}>
            {tab("companion", "Explain my miss")}
            {tab("drill", "Drill")}
          </nav>
          {view === "companion" ? (
            <CompanionMap index={index} />
          ) : (
            <DrillSession cards={drillCards} progress={progress} onProgressChange={handleProgress} />
          )}
        </>
      )}
    </main>
  );
}
