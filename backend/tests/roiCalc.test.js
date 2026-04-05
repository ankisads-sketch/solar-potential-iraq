import { describe, expect, it } from "vitest";

import { calcROI } from "../src/utils/roiCalc.js";

const baghdadMonthly = [480, 560, 730, 810, 900, 920, 910, 880, 790, 680, 510, 380];

describe("calcROI", () => {
  it("returns strong Baghdad payback when generator savings are included", () => {
    const result = calcROI({
      acAnnualKwh: 8540,
      acMonthlyKwh: baghdadMonthly,
      systemCostUSD: 4500,
      electricityRateUSD: 0.06,
      generatorSavingsUSD: 1440,
    });

    expect(result.paybackYears).toBeLessThanOrEqual(4);
    expect(result.annualSavingsUSD).toBeCloseTo(1952.4, 1);
    expect(result.investmentScore.score).toBeGreaterThanOrEqual(80);
    expect(result.investmentScore.rating).toBe("excellent");
    expect(result.monthlyBreakdown).toHaveLength(300);
    expect(result.yearlyProjection).toHaveLength(25);
  });

  it("produces null payback when annual savings are zero", () => {
    const result = calcROI({
      acAnnualKwh: 0,
      acMonthlyKwh: new Array(12).fill(0),
      systemCostUSD: 4500,
      electricityRateUSD: 0,
      generatorSavingsUSD: 0,
    });

    expect(result.paybackYears).toBeNull();
    expect(result.paybackYear).toBeNull();
    expect(result.investmentScore.score).toBe(0);
    expect(result.investmentScore.rating).toBe("poor");
  });

  it("applies degradation and discounting to long-term outputs", () => {
    const result = calcROI({
      acAnnualKwh: 9000,
      acMonthlyKwh: new Array(12).fill(750),
      systemCostUSD: 6000,
      electricityRateUSD: 0.08,
      generatorSavingsUSD: 1800,
      degradationPct: 1,
      discountRate: 7,
    });

    expect(result.lifetime25SavingsUSD).toBeGreaterThan(result.annualSavingsUSD * 20);
    expect(result.npv25USD).toBeGreaterThan(0);
    expect(result.investmentScore.components.npv).toBeGreaterThan(0);
  });

  it("reflects monthly savings progression", () => {
    const result = calcROI({
      acAnnualKwh: 7200,
      acMonthlyKwh: [400, 450, 500, 600, 700, 750, 800, 780, 650, 550, 500, 520],
      systemCostUSD: 5000,
      electricityRateUSD: 0.05,
      generatorSavingsUSD: 1200,
    });

    expect(result.monthlyBreakdown[0].month).toBe(1);
    expect(result.monthlyBreakdown[0].cumulativeUSD).toBeGreaterThan(0);
    expect(result.monthlyBreakdown.at(-1).cumulativeUSD).toBeGreaterThan(result.annualSavingsUSD * 20);
  });

  it("keeps yearly projection consistent with system cost references", () => {
    const result = calcROI({
      acAnnualKwh: 8000,
      acMonthlyKwh: new Array(12).fill(666.66),
      systemCostUSD: 4200,
      electricityRateUSD: 0.07,
      generatorSavingsUSD: 1600,
    });

    expect(result.yearlyProjection[0].systemCostUSD).toBe(4200);
    expect(result.paybackYear).toBeGreaterThanOrEqual(1);
  });

  it("penalizes weak economics even when some production exists", () => {
    const result = calcROI({
      acAnnualKwh: 4500,
      acMonthlyKwh: new Array(12).fill(375),
      systemCostUSD: 12000,
      electricityRateUSD: 0.03,
      generatorSavingsUSD: 240,
    });

    expect(result.paybackYears).toBeGreaterThan(20);
    expect(result.npv25USD).toBeLessThan(0);
    expect(result.investmentScore.score).toBeLessThan(35);
    expect(result.investmentScore.cautions.length).toBeGreaterThan(0);
  });
});

