export const aiConfidenceScoreDemoStates = {
  low: {
    score: 30,
    label: "Low Trust",
    factors: [
      { name: "Financial Viability", score: 28, description: "العائد المالي الحالي ضعيف مقارنة بالكلفة." },
      { name: "Technical Feasibility", score: 42, description: "التنفيذ ممكن لكنه يحتاج حذرا أكبر." },
      { name: "Environmental Conditions", score: 35, description: "الظروف البيئية ليست مثالية بالكامل." },
      { name: "Risk Assessment", score: 22, description: "المخاطر والقيود الحالية مؤثرة في القرار." },
    ],
  },
  medium: {
    score: 60,
    label: "Moderate",
    factors: [
      { name: "Financial Viability", score: 64, description: "العائد المالي جيد لكنه ليس حاسما تماما." },
      { name: "Technical Feasibility", score: 58, description: "التركيب يبدو قابلا للتنفيذ بشروط معقولة." },
      { name: "Environmental Conditions", score: 67, description: "الموقع يقدم ظروفا شمسية داعمة بشكل جيد." },
      { name: "Risk Assessment", score: 50, description: "هناك بعض المخاطر التي تستحق المراجعة قبل القرار." },
    ],
  },
  high: {
    score: 85,
    label: "Very High",
    factors: [
      { name: "Financial Viability", score: 90, description: "العائد المالي قوي جدا قياسا إلى الكلفة." },
      { name: "Technical Feasibility", score: 82, description: "الموقع والمتطلبات الفنية يبدوان مناسبين." },
      { name: "Environmental Conditions", score: 88, description: "الظروف الشمسية في الموقع داعمة بقوة." },
      { name: "Risk Assessment", score: 78, description: "المخاطر موجودة لكنها لا تبدو مانعة حاليا." },
    ],
  },
};
