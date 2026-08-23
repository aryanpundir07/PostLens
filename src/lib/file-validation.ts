import type {
  FileValidationError,
  FileValidationResult,
  SupportedFileKind,
} from "@/types";

export const MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024;
export const MAX_FILE_SIZE_LABEL = "10 MB";

interface FileTypeRule {
  kind: SupportedFileKind;
  mimeTypes: readonly string[];
}

const FILE_TYPE_RULES: Readonly<Record<string, FileTypeRule>> = {
  ".jpeg": { kind: "image", mimeTypes: ["image/jpeg"] },
  ".jpg": { kind: "image", mimeTypes: ["image/jpeg"] },
  ".pdf": { kind: "pdf", mimeTypes: ["application/pdf"] },
  ".png": { kind: "image", mimeTypes: ["image/png"] },
  ".webp": { kind: "image", mimeTypes: ["image/webp"] },
};

const SUPPORTED_MIME_TYPES = [
  ...new Set(Object.values(FILE_TYPE_RULES).flatMap((rule) => rule.mimeTypes)),
];

export const ACCEPTED_FILE_INPUT = [
  ...Object.keys(FILE_TYPE_RULES),
  ...SUPPORTED_MIME_TYPES,
].join(",");

const SUPPORTED_FORMATS_MESSAGE = "Choose a PDF, PNG, JPG, JPEG, or WEBP file.";

function invalid(error: FileValidationError): FileValidationResult {
  return { error, valid: false };
}

function getExtension(fileName: string) {
  const finalDotIndex = fileName.lastIndexOf(".");

  if (finalDotIndex <= 0 || finalDotIndex === fileName.length - 1) {
    return "";
  }

  return fileName.slice(finalDotIndex).toLowerCase();
}

function formatMegabytes(sizeInBytes: number) {
  return (sizeInBytes / (1024 * 1024)).toFixed(1);
}

export function validateFile(file: File): FileValidationResult {
  if (file.size === 0) {
    return invalid({
      code: "empty-file",
      title: "The file is empty",
      message:
        "This file contains no data. Choose a non-empty PDF or image and try again.",
    });
  }

  if (file.size > MAX_FILE_SIZE_BYTES) {
    return invalid({
      code: "file-too-large",
      title: "The file is too large",
      message: `This file is ${formatMegabytes(file.size)} MB. The maximum is ${MAX_FILE_SIZE_LABEL}; compress it or choose a smaller file.`,
    });
  }

  const extension = getExtension(file.name);
  const rule = FILE_TYPE_RULES[extension];

  if (!rule) {
    return invalid({
      code: "unsupported-type",
      title: "Unsupported file format",
      message: SUPPORTED_FORMATS_MESSAGE,
    });
  }

  const mimeType = file.type.trim().toLowerCase();

  if (mimeType && !rule.mimeTypes.includes(mimeType)) {
    return invalid({
      code: "type-mismatch",
      title: "The file type does not match",
      message: `The file extension and reported type do not agree. Export the file again in a supported format, then retry. ${SUPPORTED_FORMATS_MESSAGE}`,
    });
  }

  return {
    data: { extension, file, kind: rule.kind },
    valid: true,
  };
}

export function validateFileSelection(
  files: readonly File[],
): FileValidationResult | null {
  if (files.length === 0) {
    return null;
  }

  if (files.length > 1) {
    return invalid({
      code: "multiple-files",
      title: "Choose one file",
      message:
        "PostLens processes one file at a time. Choose a single PDF or image and try again.",
    });
  }

  return validateFile(files[0]);
}
