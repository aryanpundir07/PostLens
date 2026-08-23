import type Tesseract from "tesseract.js";

import type { OcrErrorCode, OcrProgress, OcrResult } from "@/types";

export class ImageOcrError extends Error {
  readonly code: OcrErrorCode;

  constructor(code: OcrErrorCode, message: string) {
    super(message);
    this.name = "ImageOcrError";
    this.code = code;
  }
}

export function cleanOcrText(text: string) {
  return text
    .replace(/\r\n?/g, "\n")
    .replaceAll("\u00a0", " ")
    .split("\n")
    .map((line) => line.replace(/[ \t]+$/g, ""))
    .join("\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

export function mapTesseractProgress(
  status: string,
  progress: number,
): OcrProgress {
  const normalizedProgress = Math.min(1, Math.max(0, progress));
  const normalizedStatus = status.toLowerCase();

  if (normalizedStatus.includes("recognizing text")) {
    return {
      message: "Recognizing text…",
      percentage: Math.min(99, Math.round(45 + normalizedProgress * 54)),
      stage: "recognizing",
    };
  }

  if (normalizedStatus.includes("loading language")) {
    return {
      message: "Loading English language data…",
      percentage: Math.round(20 + normalizedProgress * 15),
      stage: "loading-language",
    };
  }

  if (normalizedStatus.includes("initializing api")) {
    return {
      message: "Preparing text recognition…",
      percentage: Math.round(35 + normalizedProgress * 10),
      stage: "loading-engine",
    };
  }

  if (normalizedStatus.includes("initializing tesseract")) {
    return {
      message: "Initializing OCR engine…",
      percentage: Math.round(10 + normalizedProgress * 10),
      stage: "loading-engine",
    };
  }

  return {
    message: "Loading OCR engine…",
    percentage: Math.round(normalizedProgress * 10),
    stage: "loading-engine",
  };
}

function cancelledError() {
  return new ImageOcrError(
    "ocr-cancelled",
    "OCR was cancelled. You can start recognition again when you’re ready.",
  );
}

function mapOcrError(error: unknown, signal?: AbortSignal) {
  if (signal?.aborted) {
    return cancelledError();
  }

  if (error instanceof ImageOcrError) {
    return error;
  }

  return new ImageOcrError(
    "ocr-failed",
    "PostLens could not read this image. Try a sharper image with clear, high-contrast text.",
  );
}

export async function extractImageText(
  file: File,
  onProgress?: (progress: OcrProgress) => void,
  signal?: AbortSignal,
): Promise<OcrResult> {
  let worker: Tesseract.Worker | null = null;
  let lastPercentage = 0;

  const reportProgress = (progress: OcrProgress) => {
    const monotonicProgress = {
      ...progress,
      percentage: Math.max(lastPercentage, progress.percentage),
    };
    lastPercentage = monotonicProgress.percentage;
    onProgress?.(monotonicProgress);
  };

  try {
    if (typeof window === "undefined") {
      throw new ImageOcrError(
        "ocr-failed",
        "Image OCR is only available in the browser. Refresh the page and try again.",
      );
    }

    if (signal?.aborted) {
      throw cancelledError();
    }

    reportProgress({
      message: "Loading OCR engine…",
      percentage: 0,
      stage: "loading-engine",
    });

    const { createWorker } = await import("tesseract.js");
    worker = await createWorker("eng", undefined, {
      logger: (message) => {
        reportProgress(mapTesseractProgress(message.status, message.progress));
      },
    });

    if (signal?.aborted) {
      throw cancelledError();
    }

    reportProgress({
      message: "Recognizing text…",
      percentage: 45,
      stage: "recognizing",
    });

    let abortHandler: (() => void) | undefined;
    const abortPromise = new Promise<never>((_, reject) => {
      abortHandler = () => reject(cancelledError());
      signal?.addEventListener("abort", abortHandler, { once: true });
    });

    const recognition = await Promise.race([
      worker.recognize(file),
      abortPromise,
    ]).finally(() => {
      if (abortHandler) {
        signal?.removeEventListener("abort", abortHandler);
      }
    });

    const text = cleanOcrText(recognition.data.text);

    if (!/[\p{L}\p{N}]/u.test(text)) {
      throw new ImageOcrError(
        "no-readable-text",
        "No readable text was found. Try a sharper image with larger, high-contrast text and minimal background clutter.",
      );
    }

    reportProgress({
      message: "OCR complete.",
      percentage: 100,
      stage: "complete",
    });

    return {
      confidence: Math.round(
        Math.min(100, Math.max(0, recognition.data.confidence)),
      ),
      text,
    };
  } catch (error) {
    throw mapOcrError(error, signal);
  } finally {
    await worker?.terminate().catch(() => undefined);
  }
}
