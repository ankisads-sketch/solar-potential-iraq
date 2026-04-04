import { describe, expect, it } from "vitest";

import { formatCurrency, formatNumber, getMonthName } from "../src/utils/formatters";

describe("formatters", () => {
  it("formats usd currency", () => {
    expect(formatCurrency(4500, "USD")).toContain("$");
  });

  it("formats iqd currency", () => {
    expect(formatCurrency(1, "IQD")).toMatch(/١٬٣١٠|1,310/);
  });

  it("formats numbers with decimals", () => {
    expect(formatNumber(2.34, 1)).toBe("2.3");
  });

  it("returns short month names", () => {
    expect(getMonthName(1)).toBe("Jan");
  });
});
