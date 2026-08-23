import { describe, expect, it } from "vitest";

import { cleanOcrText, mapTesseractProgress } from "@/lib/image-ocr";

describe("cleanOcrText", () => {
  it("normalizes line endings and removes trailing whitespace", () => {
    expect(cleanOcrText("  Keep indent  \r\nSecond line\t\r\n")).toBe(
      "Keep indent\nSecond line",
    );
  });

  it("reduces excessive blank lines without joining content", () => {
    expect(cleanOcrText("First\n\n\n\nSecond")).toBe("First\n\nSecond");
  });

  it("preserves intentional spacing inside a line", () => {
    expect(cleanOcrText("Offer:  buy one, get one")).toBe(
      "Offer:  buy one, get one",
    );
  });

  it("returns an empty string for whitespace-only OCR output", () => {
    expect(cleanOcrText(" \n\t\n ")).toBe("");
  });
});

describe("mapTesseractProgress", () => {
  it("maps engine initialization into the opening progress range", () => {
    expect(mapTesseractProgress("initializing tesseract", 0.5)).toEqual({
      message: "Initializing OCR engine…",
      percentage: 15,
      stage: "loading-engine",
    });
  });

  it("maps language loading to a user-facing English stage", () => {
    expect(mapTesseractProgress("loading language traineddata", 1)).toEqual({
      message: "Loading English language data…",
      percentage: 35,
      stage: "loading-language",
    });
  });

  it("maps recognition progress without reaching 100 prematurely", () => {
    expect(mapTesseractProgress("recognizing text", 1)).toEqual({
      message: "Recognizing text…",
      percentage: 99,
      stage: "recognizing",
    });
  });

  it("clamps invalid progress values", () => {
    expect(mapTesseractProgress("recognizing text", 4).percentage).toBe(99);
    expect(mapTesseractProgress("loading tesseract core", -1).percentage).toBe(
      0,
    );
  });
});
