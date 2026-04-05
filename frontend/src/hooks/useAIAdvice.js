import { useEffect, useRef, useState } from "react";

import { apiClient } from "../utils/api";

const INITIAL_STATE = {
  verdict: null,
  verdictReason: "",
  confidenceData: null,
  verdictLoading: false,
  verdictError: null,
  advice: "",
  isStreaming: false,
  error: null,
  hasRequested: false,
  conversationId: null,
  messages: [],
  currentMessage: null,
  suggestedFollowUps: [],
};

export function useAIAdvice(result) {
  const [state, setState] = useState(INITIAL_STATE);
  const activeRequestRef = useRef(0);

  useEffect(() => {
    activeRequestRef.current += 1;
    setState(INITIAL_STATE);
  }, [result]);

  const requestBriefVerdict = async (requestId) => {
    setState((current) => ({
      ...current,
      verdictLoading: true,
      verdictError: null,
    }));

    try {
      const response = await apiClient.post("/api/ai/brief-verdict", { result });

      if (activeRequestRef.current !== requestId) {
        return;
      }

      setState((current) => ({
        ...current,
        verdict: response.data.verdict || null,
        verdictReason: response.data.reason || "",
        confidenceData: response.data.confidence || null,
        verdictLoading: false,
        verdictError: null,
      }));
    } catch (error) {
      if (activeRequestRef.current !== requestId) {
        return;
      }

      const status = error.response?.status;
      const message =
        status === 429
          ? "عدد الطلبات كبير حاليا، حاول بعد قليل."
          : error.code === "ECONNABORTED"
            ? "انتهت مهلة الاتصال، حاول مرة أخرى."
            : error.response?.data?.error || "تعذر توليد التوصية المختصرة حاليا.";

      setState((current) => ({
        ...current,
        verdict: null,
        verdictReason: "",
        confidenceData: null,
        verdictLoading: false,
        verdictError: message,
      }));
    }
  };

  const requestDetailedAnalysis = async ({ requestId, userQuestion = "", baseState, resetConversation = false }) => {
    const timestamp = Date.now();
    const userMessage = userQuestion
      ? {
          role: "user",
          content: userQuestion,
          timestamp,
        }
      : null;

    setState((current) => {
      const nextMessages = resetConversation
        ? userMessage
          ? [userMessage]
          : []
        : userMessage
          ? [...current.messages, userMessage]
          : current.messages;

      return {
        ...current,
        advice: resetConversation ? "" : current.advice,
        error: null,
        isStreaming: true,
        currentMessage: {
          role: "assistant",
          content: "",
          timestamp: Date.now(),
        },
        messages: nextMessages,
        suggestedFollowUps: resetConversation ? [] : current.suggestedFollowUps,
      };
    });

    try {
      const payload = {
        result,
        initialAnalysis: baseState?.advice || "",
        userQuestion,
        conversationContext: resetConversation ? [] : baseState?.messages || [],
      };

      if (!resetConversation && baseState?.conversationId) {
        payload.conversationId = baseState.conversationId;
      }

      const response = await apiClient.post("/api/ai/analysis", payload);

      if (activeRequestRef.current !== requestId) {
        return;
      }

      setState((current) => {
        const assistantMessage = {
          role: "assistant",
          content: response.data.response,
          timestamp: Date.now(),
        };

        const nextMessages = resetConversation
          ? [assistantMessage]
          : [...current.messages, assistantMessage];

        return {
          ...current,
          advice: resetConversation ? response.data.response : current.advice || response.data.response,
          isStreaming: false,
          error: null,
          conversationId: response.data.conversationId,
          messages: nextMessages,
          currentMessage: null,
          suggestedFollowUps: response.data.suggestedFollowUps || [],
        };
      });
    } catch (error) {
      if (activeRequestRef.current !== requestId) {
        return;
      }

      const status = error.response?.status;
      const message =
        status === 429
          ? "طلبات الذكاء الاصطناعي كثيرة حاليا، انتظر قليلا ثم حاول مجددا."
          : error.code === "ECONNABORTED"
            ? "انتهت مهلة الاتصال، حاول مرة أخرى."
            : error.response?.data?.error || "تعذر إكمال الاستشارة حاليا.";

      setState((current) => ({
        ...current,
        isStreaming: false,
        error: message,
        currentMessage: null,
      }));
    }
  };

  const requestAdvice = async () => {
    if (!result) {
      return;
    }

    activeRequestRef.current += 1;
    const requestId = activeRequestRef.current;

    setState({
      ...INITIAL_STATE,
      hasRequested: true,
      verdictLoading: true,
      isStreaming: true,
      currentMessage: {
        role: "assistant",
        content: "",
        timestamp: Date.now(),
      },
    });

    await Promise.allSettled([
      requestBriefVerdict(requestId),
      requestDetailedAnalysis({
        requestId,
        baseState: {
          advice: "",
          conversationId: null,
          messages: [],
        },
        resetConversation: true,
      }),
    ]);
  };

  const askFollowUp = async (userQuestion) => {
    if (!result || !userQuestion.trim() || state.isStreaming) {
      return;
    }

    activeRequestRef.current += 1;
    const requestId = activeRequestRef.current;
    const snapshot = {
      advice: state.advice,
      conversationId: state.conversationId,
      messages: state.messages,
    };

    await requestDetailedAnalysis({
      requestId,
      userQuestion: userQuestion.trim(),
      baseState: snapshot,
      resetConversation: false,
    });
  };

  const clearConversation = async () => {
    if (!result) {
      return;
    }

    await requestAdvice();
  };

  return {
    ...state,
    requestAdvice,
    retry: requestAdvice,
    askFollowUp,
    clearConversation,
  };
}
