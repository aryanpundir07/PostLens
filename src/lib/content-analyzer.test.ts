import { describe, expect, it } from "vitest";

import { analyzeContent } from "@/lib/content-analyzer";

describe("analyzeContent", () => {
  it("returns a perfect bounded score when every heuristic category is strong", () => {
    const result = analyzeContent(
      "Want clearer social posts? PostLens turns documents into editable text and practical feedback in your browser. Try it today, share your result, and tell us what improved. Find the details at https://example.com #ContentTips #SocialMedia ✨",
    );

    expect(result.score).toBe(100);
    expect(result.breakdown).toHaveLength(5);
    expect(result.breakdown.every((item) => item.maximumScore === 20)).toBe(
      true,
    );
    expect(result.metrics).toMatchObject({
      emojiCount: 1,
      hasCallToAction: true,
      hasLink: true,
      hasQuestion: true,
      hashtagCount: 2,
      lengthAssessment: "focused",
    });
  });

  it("returns a safe zero score and useful guidance for empty text", () => {
    const result = analyzeContent("   \n\t ");

    expect(result.score).toBe(0);
    expect(result.metrics.wordCount).toBe(0);
    expect(result.metrics.sentenceCount).toBe(0);
    expect(result.suggestions.length).toBeGreaterThanOrEqual(3);
    expect(result.suggestions.length).toBeLessThanOrEqual(6);
  });

  it("identifies a short post and generates suggestions from missing cues", () => {
    const result = analyzeContent("A small product update is now available.");

    expect(result.metrics.lengthAssessment).toBe("too-short");
    expect(result.metrics.hasCallToAction).toBe(false);
    expect(result.metrics.hasQuestion).toBe(false);
    expect(result.suggestions).toEqual(
      expect.arrayContaining([
        expect.stringContaining("concrete benefit"),
        expect.stringContaining("call to action"),
        expect.stringContaining("relevant question"),
      ]),
    );
  });

  it("detects overly long, complex copy", () => {
    const longSentence = Array.from(
      { length: 220 },
      (_, index) => `word${index}`,
    ).join(" ");
    const result = analyzeContent(`${longSentence}.`);

    expect(result.metrics.lengthAssessment).toBe("too-long");
    expect(result.metrics.clarity).toBe("complex");
    expect(result.metrics.averageSentenceLength).toBe(220);
    expect(result.suggestions).toEqual(
      expect.arrayContaining([
        expect.stringContaining("Trim repeated ideas"),
        expect.stringContaining("220 words per sentence"),
      ]),
    );
  });

  it("counts Unicode hashtags and emojis without counting modifiers separately", () => {
    const result = analyzeContent(
      "Join the conversation today. What would you improve? #विचार #café 👍🏽 🚀",
    );

    expect(result.metrics.hashtagCount).toBe(2);
    expect(result.metrics.emojiCount).toBe(2);
    expect(result.metrics.hasCallToAction).toBe(true);
    expect(result.metrics.hasQuestion).toBe(true);
  });

  it("flags excessive hashtags and emojis with specific counts", () => {
    const result = analyzeContent(
      "Read our latest update and tell us what you think. #one #two #three #four #five #six 😀 🚀 🎉 🔥",
    );

    expect(result.metrics.hashtagCount).toBe(6);
    expect(result.metrics.emojiCount).toBe(4);
    expect(result.suggestions).toEqual(
      expect.arrayContaining([
        "Reduce the 6 hashtags to a smaller, more relevant set.",
        "Reduce the 4 emojis so they support rather than compete with the message.",
      ]),
    );
  });

  it("keeps scores within the documented 0–100 range", () => {
    const samples = [
      "",
      "Hello",
      "Comment and share? #one 😊 https://example.com",
      "#one #two #three #four #five #six #seven #eight #nine #ten #eleven",
    ];

    for (const sample of samples) {
      const { score } = analyzeContent(sample);
      expect(score).toBeGreaterThanOrEqual(0);
      expect(score).toBeLessThanOrEqual(100);
    }
  });
});
