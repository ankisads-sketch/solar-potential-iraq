const DEFAULT_DEGRADATION = 0.5;
const DEFAULT_DISCOUNT_RATE = 5;
const YEARS = 25;

const roundCurrency = (value) => Number(value.toFixed(2));

export function buildMonthlyBreakdown({
  acMonthlyKwh,
  electricityRateUSD,
  generatorSavingsUSD,
  degradationPct = DEFAULT_DEGRADATION,
  years = YEARS,
}) {
  const monthlyGeneratorShare = generatorSavingsUSD / 12;
  const breakdown = [];
  let cumulativeUSD = 0;

  for (let year = 1; year <= years; year += 1) {
    const degradationMultiplier = (1 - degradationPct / 100) ** (year - 1);

    for (let month = 1; month <= 12; month += 1) {
      const monthIndex = month - 1;
      const solarSavings = (acMonthlyKwh[monthIndex] || 0) * electricityRateUSD * degradationMultiplier;
      const generatorSavings = monthlyGeneratorShare * degradationMultiplier;
      const savingsUSD = roundCurrency(solarSavings + generatorSavings);
      cumulativeUSD = roundCurrency(cumulativeUSD + savingsUSD);

      breakdown.push({
        year,
        month,
        savingsUSD,
        cumulativeUSD,
      });
    }
  }

  return breakdown;
}

export function buildYearlyProjection({
  annualSavingsUSD,
  systemCostUSD,
  degradationPct = DEFAULT_DEGRADATION,
  years = YEARS,
}) {
  const projection = [];
  let cumulativeSavingsUSD = 0;
  let paybackYear = null;

  for (let year = 1; year <= years; year += 1) {
    const degradedSavings = annualSavingsUSD * (1 - degradationPct / 100) ** (year - 1);
    cumulativeSavingsUSD = roundCurrency(cumulativeSavingsUSD + degradedSavings);

    if (paybackYear === null && cumulativeSavingsUSD >= systemCostUSD) {
      paybackYear = year;
    }

    projection.push({
      year,
      annualSavingsUSD: roundCurrency(degradedSavings),
      cumulativeSavingsUSD,
      systemCostUSD: roundCurrency(systemCostUSD),
      paybackReached: paybackYear === year,
    });
  }

  return { projection, paybackYear };
}

export function calcROI({
  acAnnualKwh,
  acMonthlyKwh = [],
  systemCostUSD,
  electricityRateUSD,
  generatorSavingsUSD,
  degradationPct = DEFAULT_DEGRADATION,
  discountRate = DEFAULT_DISCOUNT_RATE,
}) {
  const annualGridSavingsUSD = acAnnualKwh * electricityRateUSD;
  const annualSavingsUSD = annualGridSavingsUSD + generatorSavingsUSD;
  const paybackYears = annualSavingsUSD > 0 ? systemCostUSD / annualSavingsUSD : null;

  let npv25 = -systemCostUSD;
  let lifetime25Savings = 0;

  for (let year = 1; year <= YEARS; year += 1) {
    const degradedSavings = annualSavingsUSD * (1 - degradationPct / 100) ** (year - 1);
    lifetime25Savings += degradedSavings;
    npv25 += degradedSavings / (1 + discountRate / 100) ** year;
  }

  const monthlyBreakdown = buildMonthlyBreakdown({
    acMonthlyKwh,
    electricityRateUSD,
    generatorSavingsUSD,
    degradationPct,
    years: YEARS,
  });

  const { projection, paybackYear } = buildYearlyProjection({
    annualSavingsUSD,
    systemCostUSD,
    degradationPct,
    years: YEARS,
  });

  return {
    systemCostUSD: roundCurrency(systemCostUSD),
    annualSavingsUSD: roundCurrency(annualSavingsUSD),
    annualGridSavingsUSD: roundCurrency(annualGridSavingsUSD),
    annualGeneratorSavingsUSD: roundCurrency(generatorSavingsUSD),
    monthlyAverageSavingsUSD: roundCurrency(annualSavingsUSD / 12),
    paybackYears: paybackYears === null ? null : roundCurrency(paybackYears),
    paybackYear,
    lifetime25SavingsUSD: roundCurrency(lifetime25Savings),
    npv25USD: roundCurrency(npv25),
    monthlyBreakdown,
    yearlyProjection: projection,
  };
}
