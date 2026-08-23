"use client";

import {
  Check,
  ChartNoAxesCombined,
  Clipboard,
  Download,
  FileCheck2,
  RefreshCw,
} from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";

import { createTextFileName, downloadTextFile } from "@/lib/download";
import { getTextStatistics } from "@/lib/text-statistics";

interface ExtractionResultProps {
  fileName: string;
  onAnalyze: () => void;
  onClear: () => void;
  onTextChange: (text: string) => void;
  pageCount?: number;
  sourceSummary: string;
  text: string;
}

interface ResultFeedback {
  message: string;
  type: "error" | "success";
}

function formatNumber(value: number) {
  return value.toLocaleString("en-US");
}

export function ExtractionResult({
  fileName,
  onAnalyze,
  onClear,
  onTextChange,
  pageCount,
  sourceSummary,
  text,
}: ExtractionResultProps) {
  const [feedback, setFeedback] = useState<ResultFeedback | null>(null);
  const feedbackTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const statistics = useMemo(() => getTextStatistics(text), [text]);
  const hasText = text.trim().length > 0;

  useEffect(() => {
    return () => {
      if (feedbackTimer.current) {
        clearTimeout(feedbackTimer.current);
      }
    };
  }, []);

  const showFeedback = (nextFeedback: ResultFeedback) => {
    if (feedbackTimer.current) {
      clearTimeout(feedbackTimer.current);
    }

    setFeedback(nextFeedback);
    feedbackTimer.current = setTimeout(() => setFeedback(null), 3000);
  };

  const handleCopy = async () => {
    try {
      if (!navigator.clipboard) {
        throw new Error("Clipboard API unavailable");
      }

      await navigator.clipboard.writeText(text);
      showFeedback({
        message: "Text copied to your clipboard.",
        type: "success",
      });
    } catch {
      showFeedback({
        message: "Copy failed. Select the text and copy it manually.",
        type: "error",
      });
    }
  };

  const handleDownload = () => {
    try {
      downloadTextFile(text, createTextFileName(fileName));
      showFeedback({ message: "TXT download started.", type: "success" });
    } catch {
      showFeedback({
        message: "Download failed. Copy the text and save it manually.",
        type: "error",
      });
    }
  };

  const statisticItems = [
    { label: "Characters", value: formatNumber(statistics.characterCount) },
    { label: "Words", value: formatNumber(statistics.wordCount) },
    {
      label: "Reading time",
      value:
        statistics.estimatedReadingMinutes === 0
          ? "0 min"
          : `${statistics.estimatedReadingMinutes} min`,
    },
    ...(pageCount === undefined
      ? []
      : [{ label: "PDF pages", value: formatNumber(pageCount) }]),
  ];

  return (
    <section
      aria-labelledby="extraction-result-title"
      className="overflow-hidden rounded-2xl border border-white/10 bg-slate-900/70"
    >
      <div className="flex items-start gap-3 border-b border-white/10 px-4 py-4 sm:px-5">
        <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-emerald-300/10 text-emerald-300">
          <FileCheck2 aria-hidden="true" className="size-4" />
        </span>
        <div>
          <h3 className="text-sm font-semibold" id="extraction-result-title">
            Review extracted text
          </h3>
          <p className="mt-0.5 text-xs text-slate-400">{sourceSummary}</p>
        </div>
      </div>

      <div className="p-4 sm:p-5">
        <label
          className="text-xs font-semibold text-slate-300"
          htmlFor="extracted-text"
        >
          Extracted text
        </label>
        <textarea
          className="mt-2 min-h-72 w-full resize-y rounded-xl border border-slate-700 bg-slate-950/80 px-4 py-3 text-sm leading-6 text-slate-200 transition outline-none placeholder:text-slate-600 focus:border-cyan-300/60 focus:ring-2 focus:ring-cyan-300/20"
          id="extracted-text"
          onChange={(event) => onTextChange(event.target.value)}
          spellCheck="true"
          value={text}
        />

        <dl
          aria-label="Extracted text statistics"
          className={`mt-4 grid gap-2 ${pageCount === undefined ? "grid-cols-2 sm:grid-cols-3" : "grid-cols-2 sm:grid-cols-4"}`}
        >
          {statisticItems.map((item) => (
            <div
              className="rounded-xl border border-white/10 bg-slate-950/60 px-3 py-3"
              key={item.label}
            >
              <dt className="text-[0.68rem] text-slate-400">{item.label}</dt>
              <dd className="mt-1 text-sm font-semibold text-slate-200">
                {item.value}
              </dd>
            </div>
          ))}
        </dl>

        <button
          className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-violet-300 px-4 py-3 text-sm font-semibold text-slate-950 transition hover:bg-violet-200 focus-visible:ring-2 focus-visible:ring-violet-100 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-950 disabled:cursor-not-allowed disabled:opacity-50"
          disabled={!hasText}
          onClick={onAnalyze}
          type="button"
        >
          <ChartNoAxesCombined aria-hidden="true" className="size-4" />
          Analyse engagement
        </button>

        <div className="mt-4 grid gap-2 sm:grid-cols-2">
          <button
            className="flex items-center justify-center gap-2 rounded-xl bg-cyan-300 px-4 py-2.5 text-sm font-semibold text-slate-950 transition hover:bg-cyan-200 focus-visible:ring-2 focus-visible:ring-cyan-100 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-950 disabled:cursor-not-allowed disabled:opacity-50"
            disabled={!hasText}
            onClick={handleCopy}
            type="button"
          >
            {feedback?.message.startsWith("Text copied") ? (
              <Check aria-hidden="true" className="size-4" />
            ) : (
              <Clipboard aria-hidden="true" className="size-4" />
            )}
            Copy text
          </button>
          <button
            className="flex items-center justify-center gap-2 rounded-xl border border-white/10 px-4 py-2.5 text-sm font-semibold text-slate-200 transition hover:border-cyan-300/30 hover:bg-cyan-300/[0.07] focus-visible:ring-2 focus-visible:ring-cyan-300 disabled:cursor-not-allowed disabled:opacity-50"
            disabled={!hasText}
            onClick={handleDownload}
            type="button"
          >
            <Download aria-hidden="true" className="size-4" />
            Download TXT
          </button>
        </div>

        {feedback ? (
          <p
            className={`mt-3 text-xs ${feedback.type === "error" ? "text-red-300" : "text-emerald-300"}`}
            role={feedback.type === "error" ? "alert" : "status"}
          >
            {feedback.message}
          </p>
        ) : null}

        <button
          className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold text-slate-400 transition hover:bg-white/5 hover:text-slate-200 focus-visible:ring-2 focus-visible:ring-cyan-300"
          onClick={onClear}
          type="button"
        >
          <RefreshCw aria-hidden="true" className="size-4" />
          Process another file
        </button>
      </div>
    </section>
  );
}
