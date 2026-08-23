export type SupportedFileKind = "image" | "pdf";

export type FileValidationErrorCode =
  | "empty-file"
  | "file-too-large"
  | "multiple-files"
  | "type-mismatch"
  | "unsupported-type";

export interface FileValidationError {
  code: FileValidationErrorCode;
  message: string;
  title: string;
}

export interface ValidatedFile {
  extension: string;
  file: File;
  kind: SupportedFileKind;
}

export type FileValidationResult =
  | { data: ValidatedFile; valid: true }
  | { error: FileValidationError; valid: false };

export type PdfExtractionErrorCode =
  | "corrupted-pdf"
  | "empty-pdf"
  | "no-extractable-text"
  | "password-protected"
  | "unexpected-pdf-error";

export interface PdfExtractionProgress {
  currentPage: number;
  percentage: number;
  stage: "extracting" | "loading";
  totalPages: number;
}

export interface PdfExtractionResult {
  blankPageCount: number;
  pageCount: number;
  text: string;
}

export type OcrErrorCode = "no-readable-text" | "ocr-cancelled" | "ocr-failed";

export type OcrProgressStage =
  "complete" | "loading-engine" | "loading-language" | "recognizing";

export interface OcrProgress {
  message: string;
  percentage: number;
  stage: OcrProgressStage;
}

export interface OcrResult {
  confidence: number;
  text: string;
}

export type ContentClarity = "balanced" | "clear" | "complex" | "fragmented";
export type ContentLengthAssessment = "focused" | "too-long" | "too-short";

export interface ContentAnalysisMetrics {
  averageSentenceLength: number;
  clarity: ContentClarity;
  emojiCount: number;
  hasCallToAction: boolean;
  hasLink: boolean;
  hasQuestion: boolean;
  hashtagCount: number;
  lengthAssessment: ContentLengthAssessment;
  sentenceCount: number;
  wordCount: number;
}

export interface AnalysisScoreItem {
  explanation: string;
  label: string;
  maximumScore: 20;
  score: number;
}

export interface ContentAnalysisResult {
  breakdown: AnalysisScoreItem[];
  metrics: ContentAnalysisMetrics;
  score: number;
  strengths: string[];
  suggestions: string[];
}
