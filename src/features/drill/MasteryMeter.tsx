import { masteryRatio, type Progress } from "../../core/store/index.ts";

/** A small progress bar showing mastery (correct / seen) for one bucket. */
export function MasteryMeter({
  progress,
  bucket,
  label,
}: {
  progress: Progress;
  bucket: string;
  label: string;
}) {
  const ratio = masteryRatio(progress, bucket);
  const pct = Math.round(ratio * 100);
  const stat = progress.mastery[bucket];
  return (
    <div className="mastery-meter" aria-label={`${label} mastery`}>
      <span>{label}</span>
      <div
        role="progressbar"
        aria-valuenow={pct}
        aria-valuemin={0}
        aria-valuemax={100}
        style={{ background: "#eee", height: 8, borderRadius: 4, overflow: "hidden" }}
      >
        <div style={{ width: `${pct}%`, height: "100%", background: "#3b82f6" }} />
      </div>
      <small>
        {stat ? `${stat.correct}/${stat.seen} (${pct}%)` : "not started"}
      </small>
    </div>
  );
}
