import { BadgeCheck, CheckCircle2, Gauge, Lightbulb } from "lucide-react";

import type { ContentAnalysisResult } from "@/types";

interface ContentAnalysisProps {
  result: ContentAnalysisResult;
}

const clarityLabels = {
  balanced: "Balanced",
  clear: "Clear",
  complex: "Complex",
  fragmented: "Fragmented",
} as const;

const lengthLabels = {
  focused: "Focused",
  "too-long": "May be too long",
  "too-short": "May be too short",
} as const;

function yesOrNo(value: boolean) {
  return value ? "Yes" : "No";
}

export function ContentAnalysis({ result }: ContentAnalysisProps) {
  const { metrics } = result;
  const metricItems = [
    { label: "Words", value: metrics.wordCount.toLocaleString("en-US") },
    {
      label: "Sentences",
      value: metrics.sentenceCount.toLocaleString("en-US"),
    },
    {
      label: "Avg. sentence",
      value: `${metrics.averageSentenceLength} words`,
    },
    { label: "Clarity", value: clarityLabels[metrics.clarity] },
    { label: "Length", value: lengthLabels[metrics.lengthAssessment] },
    { label: "Call to action", value: yesOrNo(metrics.hasCallToAction) },
    { label: "Question", value: yesOrNo(metrics.hasQuestion) },
    { label: "Link", value: yesOrNo(metrics.hasLink) },
    { label: "Hashtags", value: metrics.hashtagCount.toString() },
    { label: "Emojis", value: metrics.emojiCount.toString() },
  ];

  return (
    <section
      aria-labelledby="content-analysis-title"
      className="overflow-hidden rounded-2xl border border-violet-300/20 bg-violet-950/20"
    >
      <p aria-live="polite" className="sr-only" role="status">
        Analysis complete. Heuristic engagement score: {result.score} out of
        100.
      </p>
      <div className="border-b border-white/10 px-4 py-5 sm:px-5">
        <p className="text-[0.68rem] font-semibold tracking-[0.16em] text-violet-300 uppercase">
          Step 4 · Analyse
        </p>
        <div className="mt-3 flex flex-col gap-4 sm:flex-row sm:items-center">
          <div
            aria-label={`Heuristic engagement score: ${result.score} out of 100`}
            className="flex size-24 shrink-0 flex-col items-center justify-center rounded-full border-4 border-violet-300/40 bg-slate-950 shadow-lg shadow-violet-950/40"
            role="img"
          >
            <span className="text-3xl font-bold text-violet-200">
              {result.score}
            </span>
            <span className="text-[0.65rem] text-slate-400">out of 100</span>
          </div>
          <div>
            <div className="flex items-center gap-2">
              <Gauge aria-hidden="true" className="size-5 text-violet-300" />
              <h3 className="text-lg font-semibold" id="content-analysis-title">
                Heuristic engagement score
              </h3>
            </div>
            <p className="mt-2 text-sm leading-6 text-slate-400">
              A transparent rule-based review of writing signals—not a
              scientific prediction of real engagement.
            </p>
          </div>
        </div>
      </div>

      <div className="space-y-6 p-4 sm:p-5">
        <div>
          <h4 className="text-sm font-semibold text-slate-200">
            Content signals
          </h4>
          <dl className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-5">
            {metricItems.map((item) => (
              <div
                className="rounded-xl border border-white/10 bg-slate-950/55 px-3 py-3"
                key={item.label}
              >
                <dt className="text-[0.68rem] text-slate-400">{item.label}</dt>
                <dd className="mt-1 text-xs font-semibold text-slate-200">
                  {item.value}
                </dd>
              </div>
            ))}
          </dl>
        </div>

        <div>
          <h4 className="text-sm font-semibold text-slate-200">
            Score breakdown
          </h4>
          <div className="mt-3 space-y-3">
            {result.breakdown.map((item) => (
              <div
                className="rounded-xl border border-white/10 bg-slate-950/55 p-3"
                key={item.label}
              >
                <div className="flex items-center justify-between gap-3 text-xs">
                  <span className="font-semibold text-slate-200">
                    {item.label}
                  </span>
                  <span className="text-violet-200">
                    {item.score}/{item.maximumScore}
                  </span>
                </div>
                <div
                  aria-label={`${item.label}: ${item.score} out of ${item.maximumScore}`}
                  aria-valuemax={item.maximumScore}
                  aria-valuemin={0}
                  aria-valuenow={item.score}
                  className="mt-2 h-1.5 overflow-hidden rounded-full bg-slate-800"
                  role="progressbar"
                >
                  <div
                    className="h-full rounded-full bg-violet-300"
                    style={{
                      width: `${(item.score / item.maximumScore) * 100}%`,
                    }}
                  />
                </div>
                <p className="mt-2 text-xs leading-5 text-slate-400">
                  {item.explanation}
                </p>
              </div>
            ))}
          </div>
        </div>

        <div className="grid gap-4 lg:grid-cols-2">
          <div className="rounded-xl border border-emerald-300/15 bg-emerald-300/[0.05] p-4">
            <div className="flex items-center gap-2 text-emerald-200">
              <BadgeCheck aria-hidden="true" className="size-4" />
              <h4 className="text-sm font-semibold">What already works</h4>
            </div>
            <ul className="mt-3 space-y-2">
              {result.strengths.map((strength) => (
                <li
                  className="flex gap-2 text-xs leading-5 text-slate-300"
                  key={strength}
                >
                  <CheckCircle2
                    aria-hidden="true"
                    className="mt-0.5 size-3.5 shrink-0 text-emerald-300"
                  />
                  {strength}
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-xl border border-amber-300/15 bg-amber-300/[0.05] p-4">
            <div className="flex items-center gap-2 text-amber-200">
              <Lightbulb aria-hidden="true" className="size-4" />
              <h4 className="text-sm font-semibold">Suggested improvements</h4>
            </div>
            <ol className="mt-3 space-y-2">
              {result.suggestions.map((suggestion, index) => (
                <li
                  className="flex gap-2 text-xs leading-5 text-slate-300"
                  key={suggestion}
                >
                  <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-amber-300/10 text-[0.65rem] font-semibold text-amber-200">
                    {index + 1}
                  </span>
                  {suggestion}
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>
    </section>
  );
}
