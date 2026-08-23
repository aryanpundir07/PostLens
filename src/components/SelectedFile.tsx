import { FileImage, FileText, Trash2 } from "lucide-react";

import type { SupportedFileKind } from "@/types";

interface SelectedFileProps {
  disabled?: boolean;
  file: File;
  kind: SupportedFileKind;
  onRemove: () => void;
}

function formatFileSize(sizeInBytes: number) {
  if (sizeInBytes < 1024) {
    return `${sizeInBytes} B`;
  }

  if (sizeInBytes < 1024 * 1024) {
    return `${(sizeInBytes / 1024).toFixed(1)} KB`;
  }

  return `${(sizeInBytes / (1024 * 1024)).toFixed(1)} MB`;
}

function getFileTypeLabel(file: File, kind: SupportedFileKind) {
  if (kind === "pdf") {
    return "PDF document";
  }

  if (file.type.startsWith("image/")) {
    return file.type.replace("image/", "").toUpperCase() + " image";
  }

  const extension = file.name.split(".").pop();

  return extension ? `${extension.toUpperCase()} image` : "Image";
}

export function SelectedFile({
  disabled = false,
  file,
  kind,
  onRemove,
}: SelectedFileProps) {
  const isPdf = kind === "pdf";
  const FileIcon = isPdf ? FileText : FileImage;

  return (
    <div className="rounded-2xl border border-cyan-300/20 bg-cyan-300/[0.06] p-4 sm:p-5">
      <div className="flex items-center gap-4">
        <span className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-slate-950 text-cyan-300">
          <FileIcon aria-hidden="true" className="size-6" />
        </span>
        <div className="min-w-0 flex-1">
          <p
            className="truncate text-sm font-semibold text-slate-100"
            title={file.name}
          >
            {file.name}
          </p>
          <p className="mt-1 text-xs text-slate-400">
            {getFileTypeLabel(file, kind)} · {formatFileSize(file.size)}
          </p>
        </div>
        <button
          aria-label={`Remove ${file.name}`}
          className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-white/10 text-slate-400 transition outline-none hover:border-red-300/30 hover:bg-red-300/10 hover:text-red-200 focus-visible:ring-2 focus-visible:ring-cyan-300 disabled:cursor-not-allowed disabled:opacity-50"
          disabled={disabled}
          onClick={onRemove}
          type="button"
        >
          <Trash2 aria-hidden="true" className="size-4" />
        </button>
      </div>
    </div>
  );
}
