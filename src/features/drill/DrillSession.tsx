import { useState } from "react";
import type { DrillCard } from "../../core/schema/pack.ts";
import { newReviewState, review, srsKey, type Rating } from "../../core/srs/index.ts";
import { recordMastery, type Progress } from "../../core/store/index.ts";
import { drillBuckets, gradeMultipleChoice, ratingFromCorrect } from "./grade.ts";
import { MasteryMeter } from "./MasteryMeter.tsx";

/**
 * A drill session over a list of drill cards. Handles flashcard (self-graded)
 * and multiple-choice (auto-graded) fully; blind-map cards are shown with a
 * placeholder because the map interaction lands with the companion (T7), which
 * owns the shared MapLibre component. Every answer updates FSRS scheduling +
 * mastery and reports a new Progress upward.
 */
export function DrillSession({
  cards,
  progress,
  onProgressChange,
  now,
}: {
  cards: DrillCard[];
  progress: Progress;
  onProgressChange: (p: Progress) => void;
  now?: Date;
}) {
  const [i, setI] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const [picked, setPicked] = useState<string | null>(null);
  const [answered, setAnswered] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);

  if (cards.length === 0) return <p>No drills available.</p>;

  if (i >= cards.length) {
    return (
      <section aria-label="session complete">
        <h2>Session complete</h2>
        <p>
          {correctCount} / {answered} correct
        </p>
      </section>
    );
  }

  const card = cards[i];
  const at = now ?? new Date();

  function grade(rating: Rating, correct: boolean) {
    const key = srsKey(card);
    const prev = progress.reviews[key] ?? newReviewState(at);
    const nextState = review(prev, rating, at);
    let next: Progress = {
      ...progress,
      reviews: { ...progress.reviews, [key]: nextState },
    };
    next = recordMastery(next, drillBuckets(card), correct);
    onProgressChange(next);
    setAnswered((n) => n + 1);
    if (correct) setCorrectCount((n) => n + 1);
    advance();
  }

  function advance() {
    setRevealed(false);
    setPicked(null);
    setI((n) => n + 1);
  }

  return (
    <section aria-label="drill">
      <p className="progress-count">
        Card {i + 1} of {cards.length}
      </p>
      <MasteryMeter progress={progress} bucket={`region:${card.region}`} label={card.region} />
      <h2>{card.prompt}</h2>

      {card.mode === "flashcard" && (
        <div>
          {!revealed ? (
            <button onClick={() => setRevealed(true)}>Reveal</button>
          ) : (
            <div>
              <p aria-label="answer">{card.answer.name}</p>
              <button onClick={() => grade("again", false)}>Again</button>
              <button onClick={() => grade("good", true)}>Good</button>
            </div>
          )}
        </div>
      )}

      {card.mode === "multiple-choice" && (
        <div>
          {card.choices.map((choice) => {
            const isPicked = picked === choice;
            const isAnswer = choice === card.answer.name;
            return (
              <button
                key={choice}
                disabled={picked !== null}
                aria-pressed={isPicked}
                data-correct={picked !== null && isAnswer ? "true" : undefined}
                onClick={() => setPicked(choice)}
              >
                {choice}
              </button>
            );
          })}
          {picked !== null && (
            <div>
              <p role="status">
                {gradeMultipleChoice(picked, card.answer.name)
                  ? "Correct"
                  : `Wrong — ${card.answer.name}`}
              </p>
              <button
                onClick={() => {
                  const correct = gradeMultipleChoice(picked, card.answer.name);
                  grade(ratingFromCorrect(correct), correct);
                }}
              >
                Next
              </button>
            </div>
          )}
        </div>
      )}

      {card.mode === "blind-map" && (
        <div>
          <p aria-label="blind-map placeholder">Map answer coming with the companion (T7).</p>
          <button onClick={() => advance()}>Skip</button>
        </div>
      )}
    </section>
  );
}
