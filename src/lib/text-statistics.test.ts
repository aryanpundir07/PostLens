import { describe, expect, it } from "vitest";

import { getTextStatistics } from "@/lib/text-statistics";

describe("getTextStatistics", () => {
  it("returns zero values for empty text", () => {
    expect(getTextStatistics("")).toEqual({
      characterCount: 0,
      estimatedReadingMinutes: 0,
      wordCount: 0,
    });
  });

  it("counts words, spaces, and punctuation predictably", () => {
    expect(getTextStatistics("Hello, social world!")).toEqual({
      characterCount: 20,
      estimatedReadingMinutes: 1,
      wordCount: 3,
    });
  });

  it("treats contractions and hyphenated terms as single words", () => {
    expect(getTextStatistics("Don't over-complicate it.").wordCount).toBe(3);
  });

  it("counts a Unicode emoji as one character", () => {
    expect(getTextStatistics("Hi 👋").characterCount).toBe(4);
  });

  it("rounds reading time up using 200 words per minute", () => {
    const text = Array.from({ length: 201 }, () => "word").join(" ");

    expect(getTextStatistics(text).estimatedReadingMinutes).toBe(2);
  });
});
