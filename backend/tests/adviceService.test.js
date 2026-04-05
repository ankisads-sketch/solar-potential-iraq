import { describe, expect, it } from "vitest";

import { normalizeConfidenceData } from "../src/services/adviceService.js";

describe("normalizeConfidenceData", () => {
  it("keeps structured confidence factors when present", () => {
    const normalized = normalizeConfidenceData(
      {
        score: 72,
        factors: [
          { name: "Financial Viability", score: 80, description: "العائد المالي داعم." },
          { name: "Technical Feasibility", score: 68, description: "التركيب قابل للتنفيذ." },
          { name: "Environmental Conditions", score: 75, description: "الموقع مناسب شمسيا." },
          { name: "Risk Assessment", score: 60, description: "هناك بعض المخاطر المحدودة." },
        ],
      },
      "yes",
      "المنظومة مناسبة.",
    );

    expect(normalized.score).toBe(72);
    expect(normalized.factors).toHaveLength(4);
    expect(normalized.factors[0].name).toBe("Financial Viability");
  });

  it("builds fallback factors from an overall score", () => {
    const normalized = normalizeConfidenceData(70, "maybe", "القرار يحتاج مراجعة.");

    expect(normalized.score).toBe(70);
    expect(normalized.factors).toHaveLength(4);
    expect(normalized.factors[0].description).toContain("القرار");
  });
});
