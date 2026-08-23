import { CheckCircle2, Info, LoaderCircle } from "lucide-react";

interface ProcessingStatusProps {
  message: string;
  progress?: number;
  status: "info" | "processing" | "success";
}

export function ProcessingStatus({
  message,
  progress,
  status,
}: ProcessingStatusProps) {
  const normalizedProgress = Math.min(100, Math.max(0, progress ?? 0));
  const isProcessing = status === "processing";
  const isInfo = status === "info";

  return (
    <div
      aria-atomic="true"
      aria-live="polite"
      className={`rounded-xl border px-4 py-3 text-sm ${
        isProcessing
          ? "border-cyan-300/20 bg-cyan-300/[0.06] text-cyan-100"
          : isInfo
            ? "border-indigo-300/20 bg-indigo-300/[0.06] text-indigo-100"
            : "border-emerald-300/20 bg-emerald-300/[0.06] text-emerald-100"
      }`}
      role="status"
    >
      <div className="flex items-center gap-3">
        {isProcessing ? (
          <LoaderCircle aria-hidden="true" className="size-4 animate-spin" />
        ) : isInfo ? (
          <Info aria-hidden="true" className="size-4" />
        ) : (
          <CheckCircle2 aria-hidden="true" className="size-4" />
        )}
        <span>{message}</span>
        {isProcessing && progress !== undefined ? (
          <span className="ml-auto font-semibold tabular-nums">
            {normalizedProgress}%
          </span>
        ) : null}
      </div>
      {isProcessing && progress !== undefined ? (
        <div
          aria-label={`Processing progress: ${normalizedProgress}%`}
          aria-valuemax={100}
          aria-valuemin={0}
          aria-valuenow={normalizedProgress}
          className="mt-3 h-1.5 overflow-hidden rounded-full bg-slate-800"
          role="progressbar"
        >
          <div
            className="h-full rounded-full bg-cyan-300 transition-[width]"
            style={{ width: `${normalizedProgress}%` }}
          />
        </div>
      ) : null}
    </div>
  );
}
