import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { ProcessingStatus } from "@/components/ProcessingStatus";

describe("ProcessingStatus", () => {
  it("announces processing updates and exposes normalized progress", () => {
    render(
      <ProcessingStatus
        message="Recognizing text…"
        progress={140}
        status="processing"
      />,
    );

    const status = screen.getByRole("status");
    expect(status).toHaveAttribute("aria-live", "polite");
    expect(status).toHaveAttribute("aria-atomic", "true");
    expect(screen.getByRole("progressbar")).toHaveAttribute(
      "aria-valuenow",
      "100",
    );
    expect(screen.getByText("100%")).toBeInTheDocument();
  });
});
