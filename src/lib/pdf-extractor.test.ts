import { describe, expect, it } from "vitest";

import { reconstructPageText } from "@/lib/pdf-extractor";

function fragment(
  text: string,
  x: number,
  y: number,
  options: Partial<{
    hasEOL: boolean;
    height: number;
    width: number;
  }> = {},
) {
  return {
    hasEOL: options.hasEOL ?? false,
    height: options.height ?? 10,
    text,
    width: options.width ?? text.length * 5,
    x,
    y,
  };
}

describe("reconstructPageText", () => {
  it("keeps adjacent character fragments together", () => {
    expect(
      reconstructPageText([
        fragment("H", 10, 100, { width: 5 }),
        fragment("i", 15, 100, { width: 2 }),
      ]),
    ).toBe("Hi");
  });

  it("adds a space when positioned words have a visible gap", () => {
    expect(
      reconstructPageText([
        fragment("Hello", 10, 100, { width: 25 }),
        fragment("world", 40, 100, { width: 25 }),
      ]),
    ).toBe("Hello world");
  });

  it("does not add a space before punctuation", () => {
    expect(
      reconstructPageText([
        fragment("Hello", 10, 100, { width: 25 }),
        fragment(",", 40, 100, { width: 2 }),
        fragment("world", 48, 100, { width: 25 }),
      ]),
    ).toBe("Hello, world");
  });

  it("uses coordinate changes and explicit EOL markers for line breaks", () => {
    expect(
      reconstructPageText([
        fragment("First line", 10, 100),
        fragment("Second line", 10, 88, { hasEOL: true }),
        fragment("Third line", 10, 76),
      ]),
    ).toBe("First line\nSecond line\nThird line");
  });

  it("preserves a larger vertical gap as a paragraph break", () => {
    expect(
      reconstructPageText([
        fragment("First paragraph", 10, 100),
        fragment("Second paragraph", 10, 72),
      ]),
    ).toBe("First paragraph\n\nSecond paragraph");
  });

  it("returns an empty string when a page has no text fragments", () => {
    expect(reconstructPageText([])).toBe("");
  });
});
