import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import AlignmentScore from "../src/components/AlignmentScore";
import { calculateAlignmentScore } from "../src/utils/alignmentScore";

describe("calculateAlignmentScore", () => {
  it("returns an excellent score for strong economics", () => {
    const result = calculateAlignmentScore({
      systemCostUSD: 4500,
      annualSavingsUSD: 1952.4,
      paybackYears: 2.3,
      lifetime25SavingsUSD: 43100,
      npv25USD: 18200,
    });

    expect(result.score).toBeGreaterThanOrEqual(85);
    expect(result.rating).toBe("excellent");
  });

  it("returns a poor score for weak economics", () => {
    const result = calculateAlignmentScore({
      systemCostUSD: 12000,
      annualSavingsUSD: 375,
      paybackYears: 32,
      lifetime25SavingsUSD: 8200,
      npv25USD: -4900,
    });

    expect(result.score).toBeLessThan(40);
    expect(result.rating).toBe("poor");
  });

  it("handles missing or invalid data safely", () => {
    const result = calculateAlignmentScore({
      systemCostUSD: 0,
      annualSavingsUSD: null,
      paybackYears: null,
      lifetime25SavingsUSD: undefined,
      npv25USD: NaN,
    });

    expect(result.score).toBe(0);
    expect(result.rating).toBe("poor");
  });
});

describe("AlignmentScore", () => {
  it("renders a segmented score bar and summary copy", () => {
    render(
      <AlignmentScore
        roi={{
          systemCostUSD: 5000,
          annualSavingsUSD: 1400,
          paybackYears: 3.6,
          lifetime25SavingsUSD: 28000,
          npv25USD: 9600,
        }}
        currency="USD"
      />,
    );

    expect(screen.getByText("درجة توافق الاستثمار")).toBeInTheDocument();
    expect(screen.getByText(/\/100/)).toBeInTheDocument();
    expect(screen.getByRole("progressbar", { name: "مستوى توافق الاستثمار" })).toBeInTheDocument();
    expect(screen.getAllByTestId("alignment-segment")).toHaveLength(10);
  });
});
