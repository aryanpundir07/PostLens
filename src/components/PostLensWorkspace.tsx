"use client";

import { FileSearch, ScanText, ShieldCheck, X } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";

import { ErrorAlert } from "@/components/ErrorAlert";
import { ContentAnalysis } from "@/components/ContentAnalysis";
import { ExtractionResult } from "@/components/ExtractionResult";
import { FileDropzone } from "@/components/FileDropzone";
import { ProcessingStatus } from "@/components/ProcessingStatus";
import { SelectedFile } from "@/components/SelectedFile";
import { validateFileSelection } from "@/lib/file-validation";
import { analyzeContent } from "@/lib/content-analyzer";
import { extractImageText, ImageOcrError } from "@/lib/image-ocr";
import { extractPdfText, PdfExtractionError } from "@/lib/pdf-extractor";
import type {
  FileValidationError,
  ContentAnalysisResult,
  OcrProgress,
  OcrResult,
  PdfExtractionProgress,
  PdfExtractionResult,
  ValidatedFile,
} from "@/types";

export function PostLensWorkspace() {
  const [selectedFile, setSelectedFile] = useState<ValidatedFile | null>(null);
  const [validationError, setValidationError] =
    useState<FileValidationError | null>(null);
  const [extractionError, setExtractionError] =
    useState<PdfExtractionError | null>(null);
  const [extractionProgress, setExtractionProgress] =
    useState<PdfExtractionProgress | null>(null);
  const [extractionResult, setExtractionResult] =
    useState<PdfExtractionResult | null>(null);
  const [ocrError, setOcrError] = useState<ImageOcrError | null>(null);
  const [ocrProgress, setOcrProgress] = useState<OcrProgress | null>(null);
  const [ocrResult, setOcrResult] = useState<OcrResult | null>(null);
  const [extractedText, setExtractedText] = useState<string | null>(null);
  const [analysisResult, setAnalysisResult] =
    useState<ContentAnalysisResult | null>(null);
  const [ocrWasCancelled, setOcrWasCancelled] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [shouldFocusDropzone, setShouldFocusDropzone] = useState(false);
  const ocrAbortController = useRef<AbortController | null>(null);

  useEffect(() => {
    return () => ocrAbortController.current?.abort();
  }, []);

  const handleFilesSelected = useCallback((files: File[]) => {
    setShouldFocusDropzone(false);
    const result = validateFileSelection(files);

    if (!result) {
      return;
    }

    if (!result.valid) {
      setSelectedFile(null);
      setValidationError(result.error);
      setExtractionError(null);
      setExtractionResult(null);
      setExtractedText(null);
      setAnalysisResult(null);
      setOcrError(null);
      setOcrResult(null);
      return;
    }

    setValidationError(null);
    setExtractionError(null);
    setExtractionProgress(null);
    setExtractionResult(null);
    setExtractedText(null);
    setAnalysisResult(null);
    setOcrError(null);
    setOcrProgress(null);
    setOcrResult(null);
    setOcrWasCancelled(false);
    setSelectedFile(result.data);
  }, []);

  const handleRemove = useCallback(() => {
    setSelectedFile(null);
    setValidationError(null);
    setExtractionError(null);
    setExtractionProgress(null);
    setExtractionResult(null);
    setExtractedText(null);
    setAnalysisResult(null);
    setOcrError(null);
    setOcrProgress(null);
    setOcrResult(null);
    setOcrWasCancelled(false);
    setShouldFocusDropzone(true);
  }, []);

  const handlePdfExtraction = useCallback(async () => {
    if (!selectedFile || selectedFile.kind !== "pdf" || isProcessing) {
      return;
    }

    setExtractionError(null);
    setExtractionResult(null);
    setExtractedText(null);
    setAnalysisResult(null);
    setIsProcessing(true);

    try {
      const result = await extractPdfText(
        selectedFile.file,
        setExtractionProgress,
      );
      setExtractionResult(result);
      setExtractedText(result.text);
    } catch (error) {
      setExtractionError(
        error instanceof PdfExtractionError
          ? error
          : new PdfExtractionError(
              "unexpected-pdf-error",
              "PostLens could not process this PDF. Confirm that it opens normally in a PDF reader, then try again.",
            ),
      );
    } finally {
      setIsProcessing(false);
      setExtractionProgress(null);
    }
  }, [isProcessing, selectedFile]);

  const handleImageOcr = useCallback(async () => {
    if (!selectedFile || selectedFile.kind !== "image" || isProcessing) {
      return;
    }

    const controller = new AbortController();
    ocrAbortController.current = controller;
    setOcrError(null);
    setOcrResult(null);
    setExtractedText(null);
    setAnalysisResult(null);
    setOcrWasCancelled(false);
    setIsProcessing(true);

    try {
      const result = await extractImageText(
        selectedFile.file,
        setOcrProgress,
        controller.signal,
      );
      setOcrResult(result);
      setExtractedText(result.text);
    } catch (error) {
      const ocrFailure =
        error instanceof ImageOcrError
          ? error
          : new ImageOcrError(
              "ocr-failed",
              "PostLens could not read this image. Try a sharper image with clear, high-contrast text.",
            );

      if (ocrFailure.code === "ocr-cancelled") {
        setOcrWasCancelled(true);
      } else {
        setOcrError(ocrFailure);
      }
    } finally {
      ocrAbortController.current = null;
      setIsProcessing(false);
      setOcrProgress(null);
    }
  }, [isProcessing, selectedFile]);

  const handleCancelOcr = useCallback(() => {
    ocrAbortController.current?.abort();
  }, []);

  const handleTextChange = useCallback((text: string) => {
    setExtractedText(text);
    setAnalysisResult(null);
  }, []);

  const handleAnalyze = useCallback(() => {
    if (extractedText?.trim()) {
      setAnalysisResult(analyzeContent(extractedText));
    }
  }, [extractedText]);

  const currentStep = analysisResult
    ? 4
    : extractedText !== null
      ? 3
      : selectedFile
        ? 2
        : 1;
  const stepDetails = [
    {
      description: "Select one document to begin extracting its text.",
      title: "Upload your content",
    },
    {
      description: "Run local PDF extraction or English image OCR.",
      title: "Extract the text",
    },
    {
      description: "Edit the result, check its statistics, or export it.",
      title: "Review extracted text",
    },
    {
      description: "Review the heuristic score and practical suggestions.",
      title: "Analyse engagement",
    },
  ] as const;
  const currentStepDetails = stepDetails[currentStep - 1];

  return (
    <section
      aria-busy={isProcessing}
      aria-labelledby="workspace-title"
      className="rounded-[1.75rem] border border-white/10 bg-slate-900/85 p-3 shadow-2xl shadow-cyan-950/25 backdrop-blur sm:p-4"
    >
      <div className="rounded-2xl border border-white/5 bg-slate-950/60 p-5 sm:p-7">
        <div className="mb-6 flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-semibold tracking-[0.18em] text-cyan-300 uppercase">
              Step {currentStep} of 4
            </p>
            <h2
              className="mt-2 text-xl font-semibold sm:text-2xl"
              id="workspace-title"
            >
              {currentStepDetails.title}
            </h2>
            <p className="mt-2 text-sm leading-6 text-slate-400">
              {currentStepDetails.description}
            </p>
          </div>
          <span className="shrink-0 rounded-full border border-emerald-300/20 bg-emerald-300/10 px-2.5 py-1 text-[0.7rem] font-semibold text-emerald-300">
            Local
          </span>
        </div>

        {validationError ? (
          <ErrorAlert
            message={validationError.message}
            onDismiss={() => setValidationError(null)}
            title={validationError.title}
          />
        ) : null}

        {extractionError ? (
          <ErrorAlert
            message={extractionError.message}
            onDismiss={() => setExtractionError(null)}
            title={
              extractionError.code === "no-extractable-text"
                ? "No extractable text found"
                : "PDF extraction failed"
            }
          />
        ) : null}

        {ocrError ? (
          <ErrorAlert
            message={ocrError.message}
            onDismiss={() => setOcrError(null)}
            title={
              ocrError.code === "no-readable-text"
                ? "No readable text found"
                : "Image OCR failed"
            }
          />
        ) : null}

        {selectedFile ? (
          <div className="space-y-4">
            <SelectedFile
              disabled={isProcessing}
              file={selectedFile.file}
              kind={selectedFile.kind}
              onRemove={handleRemove}
            />
            {isProcessing ? (
              <div className="space-y-3">
                <ProcessingStatus
                  message={
                    selectedFile.kind === "image"
                      ? (ocrProgress?.message ?? "Loading OCR engine…")
                      : extractionProgress?.stage === "extracting"
                        ? extractionProgress.currentPage === 0
                          ? `Preparing ${extractionProgress.totalPages} ${extractionProgress.totalPages === 1 ? "page" : "pages"}…`
                          : `Extracting page ${extractionProgress.currentPage} of ${extractionProgress.totalPages}…`
                        : "Loading the PDF engine…"
                  }
                  progress={
                    selectedFile.kind === "image"
                      ? (ocrProgress?.percentage ?? 0)
                      : (extractionProgress?.percentage ?? 0)
                  }
                  status="processing"
                />
                {selectedFile.kind === "image" ? (
                  <button
                    className="flex w-full items-center justify-center gap-2 rounded-xl border border-white/10 px-4 py-2.5 text-sm font-semibold text-slate-300 transition hover:border-red-300/30 hover:bg-red-300/10 hover:text-red-100 focus-visible:ring-2 focus-visible:ring-cyan-300"
                    onClick={handleCancelOcr}
                    type="button"
                  >
                    <X aria-hidden="true" className="size-4" />
                    Cancel OCR
                  </button>
                ) : null}
              </div>
            ) : extractionResult && extractedText !== null ? (
              <>
                <ProcessingStatus
                  message={`Extraction complete · ${extractionResult.pageCount} ${extractionResult.pageCount === 1 ? "page" : "pages"} processed.`}
                  status="success"
                />
                <ExtractionResult
                  fileName={selectedFile.file.name}
                  onAnalyze={handleAnalyze}
                  onClear={handleRemove}
                  onTextChange={handleTextChange}
                  pageCount={extractionResult.pageCount}
                  sourceSummary={`${extractionResult.pageCount} ${extractionResult.pageCount === 1 ? "page" : "pages"} processed${extractionResult.blankPageCount > 0 ? ` · ${extractionResult.blankPageCount} blank ${extractionResult.blankPageCount === 1 ? "page" : "pages"}` : ""}`}
                  text={extractedText}
                />
                {analysisResult ? (
                  <ContentAnalysis result={analysisResult} />
                ) : null}
              </>
            ) : ocrResult && extractedText !== null ? (
              <>
                <ProcessingStatus
                  message="OCR complete · English text recognized."
                  status="success"
                />
                <ExtractionResult
                  fileName={selectedFile.file.name}
                  onAnalyze={handleAnalyze}
                  onClear={handleRemove}
                  onTextChange={handleTextChange}
                  sourceSummary={`English OCR · ${ocrResult.confidence}% recognition confidence`}
                  text={extractedText}
                />
                {analysisResult ? (
                  <ContentAnalysis result={analysisResult} />
                ) : null}
              </>
            ) : selectedFile.kind === "pdf" ? (
              <div className="space-y-4">
                <ProcessingStatus
                  message="PDF selected and ready for text extraction."
                  status="success"
                />
                <button
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-cyan-300 px-4 py-3 text-sm font-semibold text-slate-950 transition hover:bg-cyan-200 focus-visible:ring-2 focus-visible:ring-cyan-100 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-950 disabled:cursor-not-allowed disabled:opacity-60"
                  onClick={handlePdfExtraction}
                  type="button"
                >
                  <FileSearch aria-hidden="true" className="size-4" />
                  {extractionError
                    ? "Try extraction again"
                    : "Extract PDF text"}
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                <ProcessingStatus
                  message={
                    ocrWasCancelled
                      ? "OCR cancelled. The image is ready to try again."
                      : "Image selected and ready for English OCR."
                  }
                  status={ocrWasCancelled ? "info" : "success"}
                />
                <button
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-cyan-300 px-4 py-3 text-sm font-semibold text-slate-950 transition hover:bg-cyan-200 focus-visible:ring-2 focus-visible:ring-cyan-100 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-950"
                  onClick={handleImageOcr}
                  type="button"
                >
                  <ScanText aria-hidden="true" className="size-4" />
                  {ocrError ? "Try OCR again" : "Recognize image text"}
                </button>
              </div>
            )}
          </div>
        ) : (
          <FileDropzone
            focusOnMount={shouldFocusDropzone}
            onFilesSelected={handleFilesSelected}
          />
        )}

        <div className="mt-5 grid grid-cols-2 gap-3 border-t border-white/10 pt-5 text-xs leading-5 text-slate-400">
          <div>
            <span className="block font-semibold text-slate-200">Formats</span>
            PDF, PNG, JPG, JPEG, WEBP
          </div>
          <div className="text-right">
            <span className="block font-semibold text-slate-200">
              Maximum size
            </span>
            10 MB · One file at a time
          </div>
        </div>
        <p className="mt-4 flex items-start gap-2 text-xs leading-5 text-slate-400">
          <ShieldCheck
            aria-hidden="true"
            className="mt-0.5 size-4 shrink-0 text-emerald-300"
          />
          Your file is processed locally in this browser. PostLens does not
          upload, permanently store, or log its contents.
        </p>
      </div>
    </section>
  );
}
