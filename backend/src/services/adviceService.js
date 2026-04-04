import Anthropic from "@anthropic-ai/sdk";

import { env } from "../config/env.js";
import { HttpError } from "../utils/httpError.js";

let anthropicClient;

function getAnthropicClient() {
  if (!env.anthropicApiKey) {
    throw new HttpError(500, "ANTHROPIC_API_KEY_MISSING", "Anthropic API key is not configured.");
  }

  if (!anthropicClient) {
    anthropicClient = new Anthropic({
      apiKey: env.anthropicApiKey,
    });
  }

  return anthropicClient;
}

export async function streamAdvice({ result, onText, onDone }) {
  const client = getAnthropicClient();

  const systemPrompt =
    "You are a solar energy advisor for Iraqi homeowners. Be direct, practical, and optimistic. Always mention generator cost displacement as a key factor. Cite the exact payback period from the provided data. Keep the response under 200 words. Use only the numbers provided in the JSON and do not invent new figures.";

  try {
    const stream = await client.messages.stream({
      model: env.anthropicModel,
      system: systemPrompt,
      max_tokens: 350,
      messages: [
        {
          role: "user",
          content: `Here is the calculated solar assessment JSON. Use it exactly as provided:\n${JSON.stringify(
            result,
            null,
            2,
          )}`,
        },
      ],
    });

    for await (const event of stream) {
      if (event.type === "content_block_delta" && event.delta?.type === "text_delta") {
        onText(event.delta.text);
      }
    }

    onDone();
  } catch (error) {
    throw new HttpError(503, "AI_ADVICE_ERROR", "AI advice is unavailable right now.");
  }
}

