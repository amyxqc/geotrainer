// @vitest-environment jsdom
import { useState } from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { DrillSession } from "./DrillSession.tsx";
import { emptyProgress, type Progress } from "../../core/store/index.ts";
import { parsePack, type DrillCard } from "../../core/schema/pack.ts";

const NOW = new Date("2026-01-01T00:00:00Z");

function drillCards(): DrillCard[] {
  const pack = parsePack({
    pack: "t",
    license: "CC-BY-SA-4.0",
    cards: [
      {
        id: "mc-au", type: "drill", mode: "multiple-choice", region: "AU",
        prompt: "Capital of Australia?", answer: { name: "Canberra" },
        choices: ["Sydney", "Canberra"], source: "https://example.com/au", confidence: "reviewed",
      },
      {
        id: "flash-jp", type: "drill", mode: "flashcard", region: "JP",
        prompt: "Capital of Japan?", answer: { name: "Tokyo" },
        source: "https://example.com/jp", confidence: "reviewed",
      },
    ],
  });
  return pack.cards.filter((c): c is DrillCard => c.type === "drill");
}

/** Harness that owns progress state and exposes the latest value for assertions. */
function Harness({ sink }: { sink: (p: Progress) => void }) {
  const [progress, setProgress] = useState<Progress>(emptyProgress());
  return (
    <DrillSession
      cards={drillCards()}
      progress={progress}
      now={NOW}
      onProgressChange={(p) => {
        setProgress(p);
        sink(p);
      }}
    />
  );
}

describe("DrillSession", () => {
  it("grades a correct multiple-choice answer and records mastery", async () => {
    const user = userEvent.setup();
    let latest: Progress = emptyProgress();
    render(<Harness sink={(p) => (latest = p)} />);

    await user.click(screen.getByRole("button", { name: "Canberra" }));
    expect(screen.getByRole("status").textContent).toContain("Correct");

    await user.click(screen.getByRole("button", { name: "Next" }));
    expect(latest.mastery["region:AU"]).toEqual({ seen: 1, correct: 1 });
    expect(Object.keys(latest.reviews)).toHaveLength(1);
  });

  it("marks a wrong multiple-choice answer and shows the right one", async () => {
    const user = userEvent.setup();
    let latest: Progress = emptyProgress();
    render(<Harness sink={(p) => (latest = p)} />);

    await user.click(screen.getByRole("button", { name: "Sydney" }));
    expect(screen.getByRole("status").textContent).toContain("Wrong — Canberra");

    await user.click(screen.getByRole("button", { name: "Next" }));
    expect(latest.mastery["region:AU"]).toEqual({ seen: 1, correct: 0 });
  });

  it("self-grades a flashcard after reveal and completes the session", async () => {
    const user = userEvent.setup();
    let latest: Progress = emptyProgress();
    render(<Harness sink={(p) => (latest = p)} />);

    // Card 1: MC → answer correctly to advance to the flashcard.
    await user.click(screen.getByRole("button", { name: "Canberra" }));
    await user.click(screen.getByRole("button", { name: "Next" }));

    // Card 2: flashcard.
    expect(screen.getByText("Capital of Japan?")).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "Reveal" }));
    expect(screen.getByLabelText("answer").textContent).toContain("Tokyo");
    await user.click(screen.getByRole("button", { name: "Good" }));

    // Session complete.
    expect(screen.getByLabelText("session complete")).toBeTruthy();
    expect(screen.getByText("2 / 2 correct")).toBeTruthy();
    expect(latest.mastery["region:JP"]).toEqual({ seen: 1, correct: 1 });
  });
});
