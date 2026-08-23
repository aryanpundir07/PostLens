import { FileImage, FileText, UploadCloud } from "lucide-react";
import {
  useEffect,
  useId,
  useRef,
  useState,
  type DragEvent,
  type KeyboardEvent,
} from "react";

import { ACCEPTED_FILE_INPUT } from "@/lib/file-validation";

interface FileDropzoneProps {
  disabled?: boolean;
  focusOnMount?: boolean;
  onFilesSelected: (files: File[]) => void;
}

export function FileDropzone({
  disabled = false,
  focusOnMount = false,
  onFilesSelected,
}: FileDropzoneProps) {
  const inputId = useId();
  const dropzoneRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);

  useEffect(() => {
    if (focusOnMount) {
      dropzoneRef.current?.focus();
    }
  }, [focusOnMount]);

  const handleDragOver = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();

    if (!disabled) {
      event.dataTransfer.dropEffect = "copy";
      setIsDragging(true);
    }
  };

  const handleDragLeave = (event: DragEvent<HTMLDivElement>) => {
    const nextTarget = event.relatedTarget;

    if (
      !(nextTarget instanceof Node) ||
      !event.currentTarget.contains(nextTarget)
    ) {
      setIsDragging(false);
    }
  };

  const handleDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setIsDragging(false);

    if (!disabled) {
      onFilesSelected(Array.from(event.dataTransfer.files));
    }
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (!disabled && (event.key === "Enter" || event.key === " ")) {
      event.preventDefault();
      inputRef.current?.click();
    }
  };

  return (
    <div
      aria-describedby={`${inputId}-formats ${inputId}-limit`}
      aria-disabled={disabled}
      aria-label="Choose a PDF or image file"
      className={`relative overflow-hidden rounded-2xl border border-dashed transition-colors outline-none focus-visible:ring-2 focus-visible:ring-cyan-300 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-950 ${
        isDragging
          ? "border-cyan-300 bg-cyan-300/10"
          : "border-slate-600 bg-slate-900/60 hover:border-slate-500"
      } ${disabled ? "cursor-not-allowed opacity-60" : ""}`}
      onClick={() => {
        if (!disabled) {
          inputRef.current?.click();
        }
      }}
      onDragLeave={handleDragLeave}
      onDragOver={handleDragOver}
      onDrop={handleDrop}
      onKeyDown={handleKeyDown}
      ref={dropzoneRef}
      role="button"
      tabIndex={disabled ? -1 : 0}
    >
      <input
        accept={ACCEPTED_FILE_INPUT}
        aria-hidden="true"
        className="hidden"
        disabled={disabled}
        id={inputId}
        onClick={(event) => event.stopPropagation()}
        onChange={(event) => {
          const files = Array.from(event.target.files ?? []);

          if (files.length > 0) {
            onFilesSelected(files);
          }

          event.target.value = "";
        }}
        ref={inputRef}
        tabIndex={-1}
        type="file"
      />
      <div className="pointer-events-none flex min-h-64 flex-col items-center justify-center px-5 py-9 text-center">
        <span className="mb-5 flex size-14 items-center justify-center rounded-2xl border border-cyan-300/20 bg-cyan-300/10 text-cyan-300 shadow-lg shadow-cyan-950/30">
          <UploadCloud aria-hidden="true" className="size-7" />
        </span>
        <span
          aria-live="polite"
          className="text-base font-semibold text-slate-100 sm:text-lg"
        >
          {isDragging ? "Drop your file here" : "Drag and drop your file"}
        </span>
        <span className="mt-2 text-sm text-slate-400">
          or{" "}
          <span className="font-semibold text-cyan-300">
            browse your device
          </span>
        </span>
        <span
          className="mt-5 flex items-center gap-3 text-xs text-slate-400"
          id={`${inputId}-formats`}
        >
          <FileText aria-hidden="true" className="size-4" />
          PDF
          <span
            aria-hidden="true"
            className="size-1 rounded-full bg-slate-700"
          />
          <FileImage aria-hidden="true" className="size-4" />
          Images
        </span>
        <span className="sr-only" id={`${inputId}-limit`}>
          Maximum file size is 10 megabytes. Choose one file only.
        </span>
      </div>
    </div>
  );
}
