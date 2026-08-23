import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { ContentAnalysis } from "@/components/ContentAnalysis";
import { analyzeContent } from "@/lib/content-analyzer";

describe("ContentAnalysis", () => {
  it("labels the score as heuristic and exposes its breakdown accessibly", () => {
    const result = analyzeContent(
      "Would clearer content help your team? Try PostLens today and share your result. #ContentTips ✨ https://example.com",
    );

    render(<ContentAnalysis result={result} />);

    expect(
      screen.getByRole("heading", { name: "Heuristic engagement score" }),
    ).toBeInTheDocument();
    expect(
      screen.getByLabelText(
        `Heuristic engagement score: ${result.score} out of 100`,
      ),
    ).toBeInTheDocument();
    expect(screen.getAllByRole("progressbar")).toHaveLength(5);
    expect(
      screen.getByRole("heading", { name: "What already works" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: "Suggested improvements" }),
    ).toBeInTheDocument();
  });
});
