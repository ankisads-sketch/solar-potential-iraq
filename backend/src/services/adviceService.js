import { GoogleGenAI } from "@google/genai";

import { env } from "../config/env.js";
import { HttpError } from "../utils/httpError.js";

let googleAiClient;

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

function buildAdvicePrompt(result) {
  return `
أنت مستشار طاقة شمسية خبير بالسوق العراقي، وتكتب بالعربية الفصحى الواضحة بنبرة إنسانية ومقنعة.
أريد رداً يبدو ذكياً ومفيداً فعلاً، لا آلياً ولا جافاً.
يمكنك أن تكون مرناً في الأسلوب، لكن يجب أن تبقى منضبطاً بالأرقام المعطاة فقط دون اختراع أي رقم جديد.

المطلوب في الرد (يجب أن يكون تفصيلياً وشاملاً):
1. ابدأ بحكم واضح وقوي: هل تركيب المنظومة مناسب أم غير مناسب أم مناسب بشروط.
2. اشرح السبب المالي الحقيقي بلغة مفهومة وتفصيل عميق لصاحب المنزل.
3. اذكر فترة الاسترداد بوضوح وشرح ما يعنيه هذا عملياً.
4. حلل تأثير كلفة المولدة (إن وجدت) بتفصيل على القرار.
5. اشرح بالتفصيل ماذا سيكسب صاحب المنزل على المدى القريب والطويل وما معنى ذلك عملياً.
6. اختم برأي احترافي مدعوم بالأرقام.

إرشادات الأسلوب:
- اكتب بالعربية فقط.
- لا تستخدم markdown أو نقاط تعداد.
- اكتب رداً طويلاً وتفصيلياً قدر الإمكان، بحد أدنى 3-4 فقرات.
- استخدم فقرات قصيرة ومفصولة جيداً.
- يجب أن يشعر القارئ أن هذا تحليل شخصي عميق لحالته، لا قالب جامد.
- إذا كانت الأرقام جيدة، قل ذلك بوضوح وبثقة مع شرح السبب بالتفصيل.
- إذا كانت الأرقام ضعيفة، قل ذلك بصراحة وبأسلوب مهني مع بدائل.

هذه هي البيانات التي يجب الاعتماد عليها فقط:
${JSON.stringify(
    {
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
    },
    null,
    2,
  )}
`.trim();
}

export async function streamAdvice({ result, onComplete, onDone }) {
  const client = getGoogleAiClient();
  const prompt = buildAdvicePrompt(result);

  try {
    const response = await client.models.generateContent({
      model: env.googleAiModel,
      config: {
        temperature: 0.55,
        maxOutputTokens: 4096,
        topP: 0.95,
      },
      contents: prompt,
    });

    const finalText = response.text?.trim();

    if (!finalText) {
      throw new Error("Empty AI response");
    }

    console.log("\n[AI ADVICE] Prompt location:", result.location?.display || "unknown");
    console.log("[AI ADVICE] Response length:", finalText.length);
    console.log("[AI ADVICE] Full response:\n" + finalText + "\n");

    onComplete(finalText);

    onDone();
  } catch (error) {
    throw new HttpError(503, "AI_ADVICE_ERROR", "AI advice is unavailable right now.");
  }
}
