const DEFAULT_DEGRADATION = 0.5;
const DEFAULT_DISCOUNT_RATE = 5;
const YEARS = 25;

const roundCurrency = (value) => Number(value.toFixed(2));
const clamp = (value, min, max) => Math.min(Math.max(value, min), max);

function normalizeLinear(value, min, max) {
  if (!Number.isFinite(value)) {
    return 0;
  }

  if (max <= min) {
    return value >= max ? 1 : 0;
  }

  return clamp((value - min) / (max - min), 0, 1);
}

function buildInvestmentScore({
  systemCostUSD,
  annualSavingsUSD,
  paybackYears,
  lifetime25Savings,
  npv25,
}) {
  const annualReturnRatio = systemCostUSD > 0 ? annualSavingsUSD / systemCostUSD : 0;
  const lifetimeSavingsMultiple = systemCostUSD > 0 ? lifetime25Savings / systemCostUSD : 0;
  const npvRatio = systemCostUSD > 0 ? npv25 / systemCostUSD : 0;

  const paybackComponent =
    paybackYears === null ? 0 : (1 - normalizeLinear(paybackYears, 3, 12)) * 35;
  const annualReturnComponent = normalizeLinear(annualReturnRatio, 0.08, 0.35) * 25;
  const lifetimeValueComponent = normalizeLinear(lifetimeSavingsMultiple, 2, 7) * 20;
  const npvComponent = normalizeLinear(npvRatio, 0, 2) * 20;

  const score = Math.round(
    clamp(paybackComponent + annualReturnComponent + lifetimeValueComponent + npvComponent, 0, 100),
  );

  let rating = "poor";
  let verdict = "Investment case is weak";

  if (score >= 85) {
    rating = "excellent";
    verdict = "Excellent investment case";
  } else if (score >= 70) {
    rating = "very_good";
    verdict = "Very good investment case";
  } else if (score >= 55) {
    rating = "good";
    verdict = "Good investment case with some caveats";
  } else if (score >= 40) {
    rating = "fair";
    verdict = "Borderline investment case";
  }

  const strengths = [];
  const cautions = [];

  if (paybackYears !== null && paybackYears <= 5) {
    strengths.push("fast payback");
  } else if (paybackYears === null || paybackYears > 10) {
    cautions.push("slow cost recovery");
  }

  if (annualReturnRatio >= 0.25) {
    strengths.push("strong first-year return");
  } else if (annualReturnRatio < 0.12) {
    cautions.push("limited first-year savings versus cost");
  }

  if (npv25 > 0) {
    strengths.push("positive 25-year net value");
  } else {
    cautions.push("negative 25-year net value");
  }

  if (lifetimeSavingsMultiple >= 5) {
    strengths.push("high long-term savings multiple");
  } else if (lifetimeSavingsMultiple < 2.5) {
    cautions.push("modest long-term savings multiple");
  }

  return {
    score,
    rating,
    verdict,
    components: {
      payback: Math.round(paybackComponent),
      annualReturn: Math.round(annualReturnComponent),
      lifetimeValue: Math.round(lifetimeValueComponent),
      npv: Math.round(npvComponent),
    },
    strengths,
    cautions,
  };
}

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

  const investmentScore = buildInvestmentScore({
    systemCostUSD,
    annualSavingsUSD,
    paybackYears,
    lifetime25Savings,
    npv25,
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
    investmentScore,
    monthlyBreakdown,
    yearlyProjection: projection,
  };
}
