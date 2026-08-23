import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { FileDropzone } from "@/components/FileDropzone";

describe("FileDropzone", () => {
  it("provides a concise accessible name and format guidance", () => {
    const { container } = render(<FileDropzone onFilesSelected={vi.fn()} />);

    const dropzone = screen.getByRole("button", {
      name: "Choose a PDF or image file",
    });
    const input =
      container.querySelector<HTMLInputElement>('input[type="file"]');
    expect(dropzone).toHaveAccessibleDescription(
      expect.stringContaining("Maximum file size is 10 megabytes"),
    );
    expect(input).not.toBeNull();
    if (!input) throw new Error("Expected a file input");
    expect(input.getAttribute("accept")?.split(",")).toEqual(
      expect.arrayContaining([
        ".pdf",
        ".png",
        ".jpg",
        ".jpeg",
        ".webp",
        "application/pdf",
        "image/png",
        "image/jpeg",
        "image/webp",
      ]),
    );
  });

  it("restores focus when the reset workflow mounts a new dropzone", () => {
    render(<FileDropzone focusOnMount onFilesSelected={vi.fn()} />);

    expect(
      screen.getByRole("button", { name: "Choose a PDF or image file" }),
    ).toHaveFocus();
  });

  it.each(["Enter", " "])("opens the file picker with the %s key", (key) => {
    const { container } = render(<FileDropzone onFilesSelected={vi.fn()} />);
    const input = container.querySelector('input[type="file"]');
    const click = vi.spyOn(input as HTMLInputElement, "click");

    fireEvent.keyDown(
      screen.getByRole("button", { name: "Choose a PDF or image file" }),
      { key },
    );

    expect(click).toHaveBeenCalledOnce();
  });
});
