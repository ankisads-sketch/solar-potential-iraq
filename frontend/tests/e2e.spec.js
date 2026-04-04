import { expect, test } from "@playwright/test";

test("Baghdad flow shows payback and AI advice", async ({ page }) => {
  await page.route("**/api/calculate", async (route) => {
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({
        location: {
          lat: 33.34,
          lon: 44.39,
          display: "Baghdad, Iraq",
        },
        solar: {
          ac_annual_kwh: 8540,
          ac_monthly: [480, 560, 730, 810, 900, 920, 910, 880, 790, 680, 510, 380],
          solrad_annual: 5.8,
        },
        roi: {
          systemCostUSD: 4500,
          annualSavingsUSD: 2312,
          monthlyAverageSavingsUSD: 192.67,
          paybackYears: 1.95,
          paybackYear: 2,
          lifetime25SavingsUSD: 50200,
          npv25USD: 30100,
          monthlyBreakdown: Array.from({ length: 300 }, (_, index) => ({
            year: Math.floor(index / 12) + 1,
            month: (index % 12) + 1,
            savingsUSD: 190,
            cumulativeUSD: 190 * (index + 1),
          })),
          yearlyProjection: Array.from({ length: 25 }, (_, index) => ({
            year: index + 1,
            cumulativeSavingsUSD: 2312 * (index + 1),
            systemCostUSD: 4500,
          })),
        },
      }),
    });
  });

  await page.route("**/api/advise", async (route) => {
    await route.fulfill({
      status: 200,
      contentType: "text/event-stream",
      body: 'event: chunk\ndata: {"text":"With a 1.95 year payback and strong generator displacement savings, solar looks compelling for this Baghdad home."}\n\nevent: done\ndata: {"ok":true}\n\n',
    });
  });

  await page.goto("/");
  await page.getByRole("button", { name: /calculate solar potential/i }).click();

  await expect(page.getByText(/payback period/i)).toBeVisible();
  await expect(page.getByText(/1.9|2.0/)).toBeVisible();
  await expect(page.getByText(/generator displacement savings/i)).toHaveCount(1);
});
