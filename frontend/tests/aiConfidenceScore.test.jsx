import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import AIConfidenceScore from "../src/components/AIConfidenceScore";

describe("AIConfidenceScore", () => {
  it("renders the overall score and factor bars", () => {
    render(
      <AIConfidenceScore
        confidenceData={{
          score: 70,
          label: "High Trust",
          factors: [
            { name: "Financial Viability", score: 80, description: "العائد المالي داعم للتوصية." },
            { name: "Technical Feasibility", score: 68, description: "التركيب يبدو قابلا للتنفيذ." },
            { name: "Environmental Conditions", score: 74, description: "الإشعاع الشمسي مناسب للموقع." },
            { name: "Risk Assessment", score: 58, description: "هناك بعض المخاطر المحدودة." },
          ],
        }}
        isLoading={false}
        verdict="yes"
      />,
    );

    expect(screen.getByText("مؤشر الثقة بالتوصية")).toBeInTheDocument();
    expect(screen.getByText("70%")).toBeInTheDocument();
    expect(screen.getByText("Financial Viability")).toBeInTheDocument();
    expect(screen.getByLabelText("Financial Viability: 80 percent")).toBeInTheDocument();
  });

  it("shows an empty state before AI analysis runs", () => {
    render(<AIConfidenceScore confidenceData={null} isLoading={false} verdict={null} />);

    expect(screen.getByText(/شغّل تحليل الذكاء الاصطناعي/)).toBeInTheDocument();
  });
});
