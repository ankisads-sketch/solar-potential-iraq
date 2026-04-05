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

export function getAlignmentRating(score) {
  if (score >= 85) {
    return "excellent";
  }

  if (score >= 70) {
    return "very_good";
  }

  if (score >= 55) {
    return "good";
  }

  if (score >= 40) {
    return "fair";
  }

  return "poor";
}

export function getAlignmentCopy(rating) {
  switch (rating) {
    case "excellent":
      return {
        title: "حالة استثمارية ممتازة",
        description: "الأرقام الحالية تشير إلى فرصة قوية جدا من ناحية سرعة الاسترداد والقيمة طويلة الأمد.",
      };
    case "very_good":
      return {
        title: "حالة استثمارية قوية",
        description: "المنظومة تبدو مناسبة جدا للاستثمار مع توازن جيد بين الكلفة والعائد المتوقع.",
      };
    case "good":
      return {
        title: "حالة استثمارية جيدة",
        description: "الجدوى تبدو جيدة، لكن ما زال من المهم مراجعة الكلفة النهائية والتنفيذ الفعلي بعناية.",
      };
    case "fair":
      return {
        title: "حالة استثمارية متوسطة",
        description: "الاستثمار ممكن، لكنه يحتاج إلى انتباه أكبر للكلفة وفترة الاسترداد قبل اتخاذ القرار.",
      };
    default:
      return {
        title: "حالة استثمارية ضعيفة",
        description: "الأرقام الحالية لا تدعم القرار بقوة، وقد تحتاج المنظومة أو الافتراضات إلى إعادة ضبط.",
      };
  }
}

export function calculateAlignmentScore(roi) {
  if (!roi) {
    return {
      score: 0,
      rating: "poor",
      components: {
        payback: 0,
        annualReturn: 0,
        lifetimeValue: 0,
        npv: 0,
      },
    };
  }

  const systemCostUSD = Number(roi.systemCostUSD);
  const annualSavingsUSD = Number(roi.annualSavingsUSD);
  const hasPaybackValue =
    roi.paybackYears !== null &&
    roi.paybackYears !== undefined &&
    roi.paybackYears !== "";
  const paybackYears = hasPaybackValue && Number.isFinite(Number(roi.paybackYears))
    ? Number(roi.paybackYears)
    : null;
  const lifetime25SavingsUSD = Number(roi.lifetime25SavingsUSD);
  const npv25USD = Number(roi.npv25USD);

  const annualReturnRatio = systemCostUSD > 0 ? annualSavingsUSD / systemCostUSD : 0;
  const lifetimeSavingsMultiple = systemCostUSD > 0 ? lifetime25SavingsUSD / systemCostUSD : 0;
  const npvRatio = systemCostUSD > 0 ? npv25USD / systemCostUSD : 0;

  const paybackComponent =
    paybackYears === null ? 0 : (1 - normalizeLinear(paybackYears, 3, 12)) * 35;
  const annualReturnComponent = normalizeLinear(annualReturnRatio, 0.08, 0.35) * 25;
  const lifetimeValueComponent = normalizeLinear(lifetimeSavingsMultiple, 2, 7) * 20;
  const npvComponent = normalizeLinear(npvRatio, 0, 2) * 20;

  const score = Math.round(
    clamp(paybackComponent + annualReturnComponent + lifetimeValueComponent + npvComponent, 0, 100),
  );

  return {
    score,
    rating: getAlignmentRating(score),
    components: {
      payback: Math.round(paybackComponent),
      annualReturn: Math.round(annualReturnComponent),
      lifetimeValue: Math.round(lifetimeValueComponent),
      npv: Math.round(npvComponent),
    },
  };
}
