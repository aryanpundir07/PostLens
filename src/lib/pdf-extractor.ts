import type { PDFDocumentLoadingTask } from "pdfjs-dist";
import type { TextItem } from "pdfjs-dist/types/src/display/api";

import type {
  PdfExtractionErrorCode,
  PdfExtractionProgress,
  PdfExtractionResult,
} from "@/types";

interface PdfTextFragment {
  hasEOL: boolean;
  height: number;
  text: string;
  width: number;
  x: number;
  y: number;
}

interface ReconstructedLine {
  height: number;
  text: string;
  y: number;
}

type PdfJsModule = typeof import("pdfjs-dist");

let pdfJsModulePromise: Promise<PdfJsModule> | null = null;

export class PdfExtractionError extends Error {
  readonly code: PdfExtractionErrorCode;

  constructor(code: PdfExtractionErrorCode, message: string) {
    super(message);
    this.name = "PdfExtractionError";
    this.code = code;
  }
}

async function loadPdfJs() {
  if (typeof window === "undefined") {
    throw new PdfExtractionError(
      "unexpected-pdf-error",
      "PDF extraction is only available in the browser. Refresh the page and try again.",
    );
  }

  pdfJsModulePromise ??= import("pdfjs-dist/webpack.mjs");

  return pdfJsModulePromise;
}

function cleanInlineText(text: string) {
  return text.replace(/\s+/g, " ").trim();
}

function startsWithPunctuation(text: string) {
  return /^[,.;:!?%\])}]/u.test(text);
}

export function reconstructPageText(fragments: readonly PdfTextFragment[]) {
  const lines: ReconstructedLine[] = [];
  let currentHeight = 0;
  let currentText = "";
  let currentY: number | null = null;
  let previousEndX: number | null = null;

  const flushLine = () => {
    const text = cleanInlineText(currentText);

    if (text && currentY !== null) {
      lines.push({ height: currentHeight || 1, text, y: currentY });
    }

    currentHeight = 0;
    currentText = "";
    currentY = null;
    previousEndX = null;
  };

  for (const fragment of fragments) {
    const fragmentHeight = Math.max(fragment.height, 1);
    const isNewLine =
      currentY !== null &&
      Math.abs(fragment.y - currentY) > Math.max(2, fragmentHeight * 0.35);

    if (isNewLine) {
      flushLine();
    }

    currentY ??= fragment.y;
    currentHeight = Math.max(currentHeight, fragmentHeight);

    const text = cleanInlineText(fragment.text);

    if (text) {
      const horizontalGap =
        previousEndX === null ? 0 : fragment.x - previousEndX;
      const needsSpace =
        currentText.length > 0 &&
        !currentText.endsWith(" ") &&
        !startsWithPunctuation(text) &&
        horizontalGap > Math.max(1.5, fragmentHeight * 0.18);

      currentText += `${needsSpace ? " " : ""}${text}`;
      previousEndX = fragment.x + fragment.width;
    }

    if (fragment.hasEOL) {
      flushLine();
    }
  }

  flushLine();

  return lines
    .map((line, index) => {
      if (index === 0) {
        return line.text;
      }

      const previousLine = lines[index - 1];
      const verticalGap = Math.abs(previousLine.y - line.y);
      const paragraphThreshold =
        Math.max(previousLine.height, line.height) * 1.65;

      return `${verticalGap > paragraphThreshold ? "\n\n" : "\n"}${line.text}`;
    })
    .join("")
    .trim();
}

function toTextFragments(items: readonly (TextItem | object)[]) {
  return items.flatMap<PdfTextFragment>((item) => {
    if (!("str" in item)) {
      return [];
    }

    const textItem = item as TextItem;

    return [
      {
        hasEOL: textItem.hasEOL,
        height: textItem.height,
        text: textItem.str,
        width: textItem.width,
        x: Number(textItem.transform[4] ?? 0),
        y: Number(textItem.transform[5] ?? 0),
      },
    ];
  });
}

function mapPdfError(error: unknown) {
  if (error instanceof PdfExtractionError) {
    return error;
  }

  const errorName =
    typeof error === "object" && error !== null && "name" in error
      ? String(error.name)
      : "";

  if (errorName === "PasswordException") {
    return new PdfExtractionError(
      "password-protected",
      "This PDF is password protected. Remove the password protection, then upload it again.",
    );
  }

  if (errorName === "InvalidPDFException" || errorName === "FormatError") {
    return new PdfExtractionError(
      "corrupted-pdf",
      "This PDF is corrupted or has an invalid structure. Re-export or repair the document, then try again.",
    );
  }

  return new PdfExtractionError(
    "unexpected-pdf-error",
    "PostLens could not process this PDF. Confirm that it opens normally in a PDF reader, then try again.",
  );
}

function buildDocumentText(pageTexts: readonly string[]) {
  return pageTexts
    .map((pageText, index) => {
      const pageHeading = `--- Page ${index + 1} ---`;
      return pageText ? `${pageHeading}\n\n${pageText}` : pageHeading;
    })
    .join("\n\n")
    .trim();
}

export async function extractPdfText(
  file: File,
  onProgress?: (progress: PdfExtractionProgress) => void,
): Promise<PdfExtractionResult> {
  let loadingTask: PDFDocumentLoadingTask | null = null;

  try {
    onProgress?.({
      currentPage: 0,
      percentage: 0,
      stage: "loading",
      totalPages: 0,
    });

    const pdfJs = await loadPdfJs();
    const data = new Uint8Array(await file.arrayBuffer());
    loadingTask = pdfJs.getDocument({ data });

    const document = await loadingTask.promise;
    const pageCount = document.numPages;

    if (pageCount === 0) {
      throw new PdfExtractionError(
        "empty-pdf",
        "This PDF does not contain any pages. Export the source document again and retry.",
      );
    }

    onProgress?.({
      currentPage: 0,
      percentage: 0,
      stage: "extracting",
      totalPages: pageCount,
    });

    const pageTexts: string[] = [];

    for (let pageNumber = 1; pageNumber <= pageCount; pageNumber += 1) {
      const page = await document.getPage(pageNumber);

      try {
        const textContent = await page.getTextContent();
        const pageText = reconstructPageText(
          toTextFragments(textContent.items),
        );
        pageTexts.push(pageText);
      } finally {
        page.cleanup();
      }

      onProgress?.({
        currentPage: pageNumber,
        percentage: Math.round((pageNumber / pageCount) * 100),
        stage: "extracting",
        totalPages: pageCount,
      });
    }

    const blankPageCount = pageTexts.filter((pageText) => !pageText).length;
    const hasExtractableText = pageTexts.some((pageText) =>
      /[\p{L}\p{N}]/u.test(pageText),
    );

    if (!hasExtractableText) {
      throw new PdfExtractionError(
        "no-extractable-text",
        "No selectable text was found. This PDF may be scanned; upload a scanned page as an image for OCR instead.",
      );
    }

    return {
      blankPageCount,
      pageCount,
      text: buildDocumentText(pageTexts),
    };
  } catch (error) {
    throw mapPdfError(error);
  } finally {
    await loadingTask?.destroy().catch(() => undefined);
  }
}
