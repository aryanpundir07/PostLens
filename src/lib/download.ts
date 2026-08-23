export function createTextFileName(originalFileName: string) {
  const nameWithoutExtension = originalFileName.replace(/\.[^.]+$/u, "");
  const safeBaseName = nameWithoutExtension
    .normalize("NFKD")
    .replace(/[^\p{L}\p{N}_-]+/gu, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);

  return `${safeBaseName || "postlens"}-extracted.txt`;
}

export function downloadTextFile(text: string, fileName: string) {
  if (typeof document === "undefined") {
    throw new Error("Text downloads are only available in the browser.");
  }

  const blob = new Blob([text], { type: "text/plain;charset=utf-8" });
  const objectUrl = URL.createObjectURL(blob);
  const anchor = document.createElement("a");

  anchor.download = fileName;
  anchor.href = objectUrl;
  anchor.hidden = true;
  document.body.append(anchor);

  try {
    anchor.click();
  } finally {
    anchor.remove();
    window.setTimeout(() => URL.revokeObjectURL(objectUrl), 0);
  }
}
