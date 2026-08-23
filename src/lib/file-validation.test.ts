import { describe, expect, it } from "vitest";

import {
  MAX_FILE_SIZE_BYTES,
  validateFile,
  validateFileSelection,
} from "@/lib/file-validation";

function createFile(name: string, type: string, size = 1): File {
  return new File([new Uint8Array(size)], name, { type });
}

describe("validateFile", () => {
  it("accepts a PDF with matching MIME type and extension", () => {
    const result = validateFile(createFile("campaign.pdf", "application/pdf"));

    expect(result).toMatchObject({
      data: { extension: ".pdf", kind: "pdf" },
      valid: true,
    });
  });

  it.each([
    ["post.png", "image/png", ".png"],
    ["post.jpg", "image/jpeg", ".jpg"],
    ["post.jpeg", "image/jpeg", ".jpeg"],
    ["post.webp", "image/webp", ".webp"],
  ])("accepts supported image %s", (name, type, extension) => {
    const result = validateFile(createFile(name, type));

    expect(result).toMatchObject({
      data: { extension, kind: "image" },
      valid: true,
    });
  });

  it("handles uppercase extensions", () => {
    expect(
      validateFile(createFile("POST.PDF", "application/pdf")),
    ).toMatchObject({
      data: { extension: ".pdf", kind: "pdf" },
      valid: true,
    });
  });

  it("accepts a supported extension when the browser provides no MIME type", () => {
    expect(validateFile(createFile("scan.webp", ""))).toMatchObject({
      data: { kind: "image" },
      valid: true,
    });
  });

  it("allows a file exactly at the configured size limit", () => {
    expect(
      validateFile(
        createFile("maximum.pdf", "application/pdf", MAX_FILE_SIZE_BYTES),
      ),
    ).toMatchObject({ valid: true });
  });

  it("rejects an empty file with actionable feedback", () => {
    const result = validateFile(createFile("empty.pdf", "application/pdf", 0));

    expect(result).toMatchObject({
      error: { code: "empty-file", title: "The file is empty" },
      valid: false,
    });
  });

  it("rejects a file over the configured size limit", () => {
    const result = validateFile(
      createFile("large.png", "image/png", MAX_FILE_SIZE_BYTES + 1),
    );

    expect(result).toMatchObject({
      error: { code: "file-too-large", title: "The file is too large" },
      valid: false,
    });

    if (!result.valid) {
      expect(result.error.message).toContain("10 MB");
      expect(result.error.message).toContain("compress");
    }
  });

  it("rejects unsupported extensions even when the MIME type is supported", () => {
    expect(
      validateFile(createFile("post.txt", "application/pdf")),
    ).toMatchObject({
      error: { code: "unsupported-type" },
      valid: false,
    });
  });

  it("rejects a supported extension with a mismatched MIME type", () => {
    expect(validateFile(createFile("post.pdf", "image/png"))).toMatchObject({
      error: { code: "type-mismatch" },
      valid: false,
    });
  });

  it("rejects a filename without an extension", () => {
    expect(validateFile(createFile("post", "image/png"))).toMatchObject({
      error: { code: "unsupported-type" },
      valid: false,
    });
  });
});

describe("validateFileSelection", () => {
  it("returns null when the picker is cancelled", () => {
    expect(validateFileSelection([])).toBeNull();
  });

  it("rejects multiple files", () => {
    const result = validateFileSelection([
      createFile("first.pdf", "application/pdf"),
      createFile("second.png", "image/png"),
    ]);

    expect(result).toMatchObject({
      error: { code: "multiple-files", title: "Choose one file" },
      valid: false,
    });
  });
});
