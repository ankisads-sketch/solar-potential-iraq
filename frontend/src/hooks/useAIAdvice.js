import { startTransition, useEffect, useState } from "react";

const INITIAL_STATE = {
  advice: "",
  isStreaming: false,
  error: null,
};

export function useAIAdvice(result) {
  const [state, setState] = useState(INITIAL_STATE);
  const [retryIndex, setRetryIndex] = useState(0);

  useEffect(() => {
    if (!result) {
      setState(INITIAL_STATE);
      return undefined;
    }

    const controller = new AbortController();

    setState({
      advice: "",
      isStreaming: true,
      error: null,
    });

    fetch(`${import.meta.env.VITE_API_BASE_URL || "http://localhost:3001"}/api/advise`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ result }),
      signal: controller.signal,
    })
      .then(async (response) => {
        if (!response.ok || !response.body) {
          throw new Error("AI advice is unavailable right now.");
        }

        const reader = response.body.getReader();
        const decoder = new TextDecoder();
        let buffer = "";

        while (true) {
          const { done, value } = await reader.read();
          if (done) {
            break;
          }

          buffer += decoder.decode(value, { stream: true });
          const events = buffer.split("\n\n");
          buffer = events.pop() || "";

          for (const eventBlock of events) {
            const eventName = eventBlock
              .split("\n")
              .find((line) => line.startsWith("event:"))
              ?.replace("event:", "")
              .trim();
            const dataLine = eventBlock.split("\n").find((line) => line.startsWith("data:"));

            if (!dataLine) {
              continue;
            }

            const payload = JSON.parse(dataLine.replace("data:", "").trim());

            if (eventName === "chunk" && payload.text) {
              startTransition(() => {
                setState((current) => ({
                  ...current,
                  advice: `${current.advice}${payload.text}`,
                }));
              });
            }

            if (eventName === "done") {
              setState((current) => ({
                ...current,
                isStreaming: false,
              }));
            }

            if (eventName === "error") {
              throw new Error(payload.message || "AI advice failed.");
            }
          }
        }
      })
      .catch((error) => {
        if (controller.signal.aborted) {
          return;
        }

        setState({
          advice: "",
          isStreaming: false,
          error: error.message || "AI advice failed.",
        });
      });

    return () => controller.abort();
  }, [result, retryIndex]);

  const retry = () => {
    setState(INITIAL_STATE);
    setRetryIndex((current) => current + 1);
  };

  return {
    ...state,
    retry,
  };
}
