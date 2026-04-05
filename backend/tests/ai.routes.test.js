import request from "supertest";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { createApp } from "../src/app.js";
import * as adviceService from "../src/services/adviceService.js";

const app = createApp();

describe("AI routes", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it("returns a brief verdict payload with confidence factors", async () => {
    vi.spyOn(adviceService, "getBriefVerdict").mockResolvedValue({
      verdict: "yes",
      reason: "المنظومة تبدو مناسبة بسبب سرعة الاسترداد وانخفاض الاعتماد على المولدة.",
      confidence: {
        score: 88,
        factors: [
          { name: "Financial Viability", score: 90, description: "العائد المالي قوي مقارنة بالكلفة." },
          { name: "Technical Feasibility", score: 80, description: "تنفيذ المنظومة يبدو عمليا." },
          { name: "Environmental Conditions", score: 86, description: "الإشعاع الشمسي جيد للموقع." },
          { name: "Risk Assessment", score: 75, description: "المخاطر موجودة لكنها ليست عالية." },
        ],
      },
    });

    const response = await request(app).post("/api/ai/brief-verdict").send({
      result: {
        location: { display: "Baghdad, Iraq" },
        solar: { ac_annual_kwh: 8540 },
        roi: { annualSavingsUSD: 1952.4 },
      },
    });

    expect(response.status).toBe(200);
    expect(response.body.verdict).toBe("yes");
    expect(response.body.confidence.score).toBe(88);
    expect(response.body.confidence.factors).toHaveLength(4);
  });

  it("returns detailed analysis with conversation metadata", async () => {
    vi.spyOn(adviceService, "getDetailedAnalysis").mockResolvedValue({
      conversationId: "conv-1",
      response: "المنظومة مناسبة لأن التوفير السنوي جيد مقارنة مع الكلفة.",
      suggestedFollowUps: ["كم سنة تعيش البطاريات؟", "ماذا لو ارتفعت الكلفة؟", "هل أحتاج صيانة دورية؟"],
    });

    const response = await request(app).post("/api/ai/analysis").send({
      result: {
        location: { display: "Baghdad, Iraq" },
        solar: { ac_annual_kwh: 8540 },
        roi: { annualSavingsUSD: 1952.4 },
      },
      conversationContext: [],
    });

    expect(response.status).toBe(200);
    expect(response.body.conversationId).toBe("conv-1");
    expect(response.body.suggestedFollowUps).toHaveLength(3);
  });
});
