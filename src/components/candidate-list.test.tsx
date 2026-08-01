import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { CandidateList } from "@/components/candidate-list";

describe("CandidateList empty state", () => {
  it("announces when no candidates match filters", () => {
    render(<CandidateList candidates={[]} />);
    expect(screen.getByRole("status")).toHaveTextContent(
      "No candidates match filters",
    );
  });
});
