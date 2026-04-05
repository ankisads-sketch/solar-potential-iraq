import { createHash, randomUUID } from "node:crypto";

import { GoogleGenAI } from "@google/genai";

import { env } from "../config/env.js";
import { HttpError } from "../utils/httpError.js";

let googleAiClient;

const briefVerdictCache = new Map();
const conversationStore = new Map();
const DEFAULT_CONFIDENCE_FACTORS = [
  {
    name: "Financial Viability",
    defaultDescription: "يعكس هذا العامل قوة العائد المالي وفترة الاسترداد والتوفير المتوقع.",
    fallbackOffset: 4,
  },
  {
    name: "Technical Feasibility",
    defaultDescription: "يعكس هذا العامل سهولة التنفيذ العملي ومتطلبات التركيب للموقع المقترح.",
    fallbackOffset: 0,
  },
  {
    name: "Environmental Conditions",
    defaultDescription: "يعكس هذا العامل جودة الإشعاع الشمسي وملاءمة الظروف البيئية للموقع.",
    fallbackOffset: 3,
  },
  {
    name: "Risk Assessment",
    defaultDescription: "يعكس هذا العامل المخاطر أو القيود التي قد تؤثر في القرار النهائي.",
    fallbackOffset: -6,
  },
];

function getGoogleAiClient() {
  if (!env.googleAiApiKey) {
    throw new HttpError(500, "GOOGLE_AI_API_KEY_MISSING", "Google AI Studio API key is not configured.");
  }

  if (!googleAiClient) {
    googleAiClient = new GoogleGenAI({
      apiKey: env.googleAiApiKey,
    });
  }

  return googleAiClient;
}

function safeJsonParse(rawText) {
  if (!rawText) {
    throw new Error("Empty AI response");
  }

  const fencedMatch = rawText.match(/```json\s*([\s\S]*?)```/i);
  const jsonCandidate = fencedMatch?.[1] || rawText.slice(rawText.indexOf("{"), rawText.lastIndexOf("}") + 1);

  return JSON.parse(jsonCandidate);
}

function normalizeSuggestedFollowUps(value) {
  if (!Array.isArray(value)) {
    return [];
  }

  return value
    .map((item) => `${item || ""}`.trim())
    .filter(Boolean)
    .slice(0, 3);
}

function clampScore(value) {
  return Math.max(0, Math.min(100, Number.parseInt(value, 10) || 0));
}

function buildResultSnapshot(result) {
  return {
    location: result.location?.display,
    annualEnergyKwh: result.solar?.ac_annual_kwh,
    annualSavingsUSD: result.roi?.annualSavingsUSD,
    monthlySavingsUSD: result.roi?.monthlyAverageSavingsUSD,
    paybackYears: result.roi?.paybackYears,
    paybackYear: result.roi?.paybackYear,
    lifetime25SavingsUSD: result.roi?.lifetime25SavingsUSD,
    annualGeneratorSavingsUSD: result.roi?.annualGeneratorSavingsUSD,
    annualGridSavingsUSD: result.roi?.annualGridSavingsUSD,
    systemCostUSD: result.roi?.systemCostUSD,
  };
}

export function normalizeConfidenceData(rawConfidence, verdict, reason) {
  const baseScore =
    typeof rawConfidence === "number"
      ? clampScore(rawConfidence)
      : clampScore(rawConfidence?.score);

  const sourceFactors = Array.isArray(rawConfidence?.factors) ? rawConfidence.factors : [];

  const factors = DEFAULT_CONFIDENCE_FACTORS.map((fallbackFactor, index) => {
    const sourceFactor =
      sourceFactors[index] || sourceFactors.find((item) => item?.name === fallbackFactor.name) || {};
    const fallbackScore = clampScore(baseScore + fallbackFactor.fallbackOffset);
    const description = `${sourceFactor.description || ""}`.trim()
      || `${fallbackFactor.defaultDescription} ${reason || ""}`.trim();

    return {
      name: `${sourceFactor.name || fallbackFactor.name}`.trim(),
      score: sourceFactor.score === undefined ? fallbackScore : clampScore(sourceFactor.score),
      description: description.slice(0, 140),
    };
  });

  const adjustedScore = baseScore || clampScore(
    Math.round(factors.reduce((sum, factor) => sum + factor.score, 0) / factors.length),
  );

  return {
    score: adjustedScore,
    factors,
    label:
      adjustedScore >= 85
        ? "Very High"
        : adjustedScore >= 70
          ? "High Trust"
          : adjustedScore >= 50
            ? "Moderate"
            : adjustedScore >= 30
              ? "Low Trust"
              : "Very Low",
    verdict,
  };
}

function buildBriefVerdictPrompt(result) {
  return `
أنت مستشار طاقة شمسية للسوق العراقي.
اعتمد فقط على البيانات التالية.
أعد الإجابة بصيغة JSON فقط وبدون أي نص إضافي.

المطلوب:
- verdict: يجب أن تكون واحدة فقط من yes أو no أو maybe
- reason: جملة أو جملتان بالعربية، بإجمالي لا يتجاوز 200 حرف
- confidence:
  - score: رقم صحيح من 0 إلى 100 يعبّر عن موثوقية التوصية نفسها
  - factors: مصفوفة من 4 عناصر بالترتيب التالي تماما:
    1. Financial Viability
    2. Technical Feasibility
    3. Environmental Conditions
    4. Risk Assessment
  - كل عنصر يجب أن يحتوي:
    - name: اسم العامل كما هو تماما
    - score: رقم صحيح من 0 إلى 100
    - description: جملة عربية قصيرة جدا تشرح سبب تأثير هذا العامل

تعليمات إضافية:
- حتى لو كانت التوصية no أو maybe، ما زال يجب إرجاع confidence.score وfactors كاملة.
- اجعل التقييم متسقا مع نفس البيانات قدر الإمكان.
- لا تذكر أي نص خارج JSON.

البيانات:
${JSON.stringify(buildResultSnapshot(result), null, 2)}
`.trim();
}

function buildAnalysisPrompt({ result, initialAnalysis, userQuestion, conversationContext }) {
  const mode = userQuestion ? "follow_up" : "initial";

  return `
أنت مستشار طاقة شمسية خبير بالسوق العراقي، وتكتب بالعربية الفصحى الواضحة.
لا تذكر أي درجة رقمية للتقييم، ولا أي تصنيف مثل poor أو fair أو good أو excellent أو very_good.
اعتمد فقط على البيانات المتاحة، ولا تخترع أرقاما جديدة.
أعد الإجابة بصيغة JSON فقط وبدون أي نص زائد.

المطلوب:
- response: فقرة أو أكثر بالعربية تجيب على المطلوب بشكل عملي
- suggestedFollowUps: ثلاث أسئلة متابعة قصيرة بالعربية ومناسبة للسياق

نوع الطلب: ${mode}
التحليل الأولي السابق:
${initialAnalysis || ""}

سؤال المستخدم:
${userQuestion || ""}

سياق المحادثة:
${JSON.stringify(conversationContext || [], null, 2)}

بيانات الحالة:
${JSON.stringify(buildResultSnapshot(result), null, 2)}
`.trim();
}

async function generateJsonResponse(prompt, temperature = 0.35) {
  const client = getGoogleAiClient();
  const response = await client.models.generateContent({
    model: env.googleAiModel,
    config: {
      temperature,
      maxOutputTokens: 2048,
      topP: 0.9,
    },
    contents: prompt,
  });

  const rawText = response.text?.trim();

  if (!rawText) {
    throw new Error("Empty AI response");
  }

  return safeJsonParse(rawText);
}

function getBriefCacheKey(result) {
  return createHash("sha256").update(JSON.stringify(buildResultSnapshot(result))).digest("hex");
}

export async function getBriefVerdict(result) {
  const cacheKey = getBriefCacheKey(result);
  const cached = briefVerdictCache.get(cacheKey);

  if (cached) {
    return cached;
  }

  try {
    const parsed = await generateJsonResponse(buildBriefVerdictPrompt(result), 0.1);
    const verdict = ["yes", "no", "maybe"].includes(parsed.verdict) ? parsed.verdict : "maybe";
    const reason = `${parsed.reason || ""}`.trim().slice(0, 200);
    const confidence = normalizeConfidenceData(parsed.confidence, verdict, reason);

    const normalized = {
      verdict,
      reason,
      confidence,
      cachedAt: Date.now(),
    };

    briefVerdictCache.set(cacheKey, normalized);

    return normalized;
  } catch (error) {
    throw new HttpError(503, "AI_BRIEF_VERDICT_ERROR", "Brief AI verdict is unavailable right now.");
  }
}

function getConversation(conversationId) {
  if (!conversationId) {
    return null;
  }

  return conversationStore.get(conversationId) || null;
}

function upsertConversation(conversationId, entry) {
  conversationStore.set(conversationId, {
    ...entry,
    updatedAt: Date.now(),
  });
}

export async function getDetailedAnalysis({
  result,
  initialAnalysis = "",
  userQuestion = "",
  conversationContext = [],
  conversationId,
}) {
  const existingConversation = getConversation(conversationId);
  const resolvedConversationId = conversationId || randomUUID();
  const mergedContext = existingConversation?.messages?.length
    ? existingConversation.messages
    : Array.isArray(conversationContext)
      ? conversationContext
      : [];

  try {
    const parsed = await generateJsonResponse(
      buildAnalysisPrompt({
        result,
        initialAnalysis,
        userQuestion,
        conversationContext: mergedContext,
      }),
      0.45,
    );

    const response = `${parsed.response || ""}`.trim();
    const suggestedFollowUps = normalizeSuggestedFollowUps(parsed.suggestedFollowUps);

    if (!response) {
      throw new Error("Empty AI analysis");
    }

    const messages = [...mergedContext];

    if (userQuestion) {
      messages.push({
        role: "user",
        content: userQuestion,
        timestamp: Date.now(),
      });
    }

    messages.push({
      role: "assistant",
      content: response,
      timestamp: Date.now(),
    });

    upsertConversation(resolvedConversationId, {
      resultSnapshot: buildResultSnapshot(result),
      messages,
      initialAnalysis: initialAnalysis || existingConversation?.initialAnalysis || response,
    });

    return {
      conversationId: resolvedConversationId,
      response,
      suggestedFollowUps,
    };
  } catch (error) {
    throw new HttpError(503, "AI_ANALYSIS_ERROR", "AI analysis is unavailable right now.");
  }
}
