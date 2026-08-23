import { afterEach, describe, expect, it, vi } from "vitest";

import { createTextFileName, downloadTextFile } from "@/lib/download";

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
});

describe("createTextFileName", () => {
  it("replaces the source extension with a descriptive TXT name", () => {
    expect(createTextFileName("campaign-post.pdf")).toBe(
      "campaign-post-extracted.txt",
    );
  });

  it("sanitizes unsafe filename characters", () => {
    expect(createTextFileName("launch / notes?.png")).toBe(
      "launch-notes-extracted.txt",
    );
  });

  it("uses a safe fallback when no usable name remains", () => {
    expect(createTextFileName("...pdf")).toBe("postlens-extracted.txt");
  });

  it("downloads text through a temporary object URL and releases it", () => {
    vi.useFakeTimers();
    const createObjectUrl = vi.fn((blob: Blob) => {
      void blob;
      return "blob:postlens-test";
    });
    const revokeObjectUrl = vi.fn();
    Object.defineProperties(URL, {
      createObjectURL: { configurable: true, value: createObjectUrl },
      revokeObjectURL: { configurable: true, value: revokeObjectUrl },
    });
    const click = vi
      .spyOn(HTMLAnchorElement.prototype, "click")
      .mockImplementation(() => undefined);

    downloadTextFile("PostLens result", "postlens-result.txt");

    expect(createObjectUrl).toHaveBeenCalledOnce();
    expect(createObjectUrl.mock.calls[0]?.[0]).toBeInstanceOf(Blob);
    expect(click).toHaveBeenCalledOnce();
    expect(
      document.querySelector('a[download="postlens-result.txt"]'),
    ).toBeNull();

    vi.runAllTimers();
    expect(revokeObjectUrl).toHaveBeenCalledWith("blob:postlens-test");
  });
});
