import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { ExtractionResult } from "@/components/ExtractionResult";

describe("ExtractionResult", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("shows live statistics and PDF page count", () => {
    const handleChange = vi.fn();

    render(
      <ExtractionResult
        fileName="campaign.pdf"
        onAnalyze={vi.fn()}
        onClear={vi.fn()}
        onTextChange={handleChange}
        pageCount={2}
        sourceSummary="2 pages processed"
        text="Hello world"
      />,
    );

    expect(screen.getByText("11")).toBeInTheDocument();
    expect(screen.getAllByText("2", { selector: "dd" })).toHaveLength(2);
    expect(screen.getByText("1 min")).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText("Extracted text"), {
      target: { value: "One two three" },
    });
    expect(handleChange).toHaveBeenCalledWith("One two three");
  });

  it("copies the current text", async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: { writeText },
    });

    render(
      <ExtractionResult
        fileName="campaign.png"
        onAnalyze={vi.fn()}
        onClear={vi.fn()}
        onTextChange={vi.fn()}
        sourceSummary="English OCR"
        text="Copy this text"
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: "Copy text" }));

    await waitFor(() =>
      expect(writeText).toHaveBeenCalledWith("Copy this text"),
    );
    expect(
      screen.getByText("Text copied to your clipboard."),
    ).toBeInTheDocument();
  });

  it("clears the result using Process another file", () => {
    const handleClear = vi.fn();

    render(
      <ExtractionResult
        fileName="campaign.png"
        onAnalyze={vi.fn()}
        onClear={handleClear}
        onTextChange={vi.fn()}
        sourceSummary="English OCR"
        text="Ready"
      />,
    );

    fireEvent.click(
      screen.getByRole("button", { name: "Process another file" }),
    );
    expect(handleClear).toHaveBeenCalledOnce();
  });

  it("disables copy and download when the edited text is empty", () => {
    render(
      <ExtractionResult
        fileName="campaign.png"
        onAnalyze={vi.fn()}
        onClear={vi.fn()}
        onTextChange={vi.fn()}
        sourceSummary="English OCR"
        text="   "
      />,
    );

    expect(screen.getByRole("button", { name: "Copy text" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Download TXT" })).toBeDisabled();
    expect(
      screen.getByRole("button", { name: "Analyse engagement" }),
    ).toBeDisabled();
  });

  it("starts engagement analysis for non-empty text", () => {
    const handleAnalyze = vi.fn();

    render(
      <ExtractionResult
        fileName="campaign.png"
        onAnalyze={handleAnalyze}
        onClear={vi.fn()}
        onTextChange={vi.fn()}
        sourceSummary="English OCR"
        text="A social post ready to review."
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: "Analyse engagement" }));
    expect(handleAnalyze).toHaveBeenCalledOnce();
  });
});
