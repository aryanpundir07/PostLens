import { CircleAlert, X } from "lucide-react";

interface ErrorAlertProps {
  message: string;
  onDismiss?: () => void;
  title?: string;
}

export function ErrorAlert({
  message,
  onDismiss,
  title = "We couldn’t use that selection",
}: ErrorAlertProps) {
  return (
    <div
      aria-atomic="true"
      className="mb-4 flex items-start gap-3 rounded-xl border border-red-300/20 bg-red-300/[0.07] p-4 text-red-100"
      role="alert"
    >
      <CircleAlert
        aria-hidden="true"
        className="mt-0.5 size-5 shrink-0 text-red-300"
      />
      <div className="min-w-0 flex-1">
        <p className="text-sm font-semibold">{title}</p>
        <p className="mt-1 text-xs leading-5 text-red-100/75">{message}</p>
      </div>
      {onDismiss ? (
        <button
          aria-label="Dismiss error"
          className="flex size-8 shrink-0 items-center justify-center rounded-lg text-red-200 transition outline-none hover:bg-red-200/10 focus-visible:ring-2 focus-visible:ring-red-200"
          onClick={onDismiss}
          type="button"
        >
          <X aria-hidden="true" className="size-4" />
        </button>
      ) : null}
    </div>
  );
}
