import { useState } from "react";

import { apiClient } from "../utils/api";

const DEFAULT_STATE = {
  data: null,
  isLoading: false,
  error: null,
};

export function useSolarCalculation() {
  const [state, setState] = useState(DEFAULT_STATE);
  const [lastPayload, setLastPayload] = useState(null);

  const calculate = async (payload) => {
    setLastPayload(payload);
    setState((current) => ({
      ...current,
      isLoading: true,
      error: null,
    }));

    try {
      const response = await apiClient.post("/api/calculate", payload);

      setState({
        data: response.data,
        isLoading: false,
        error: null,
      });

      return response.data;
    } catch (error) {
      const normalizedError = error.response?.data || {
        code: "NETWORK_ERROR",
        error: "Unable to reach the solar calculation service.",
      };

      setState({
        data: null,
        isLoading: false,
        error: normalizedError,
      });

      throw normalizedError;
    }
  };

  const resetError = () => {
    setState((current) => ({ ...current, error: null }));
  };

  const retry = async () => {
    if (!lastPayload) {
      return null;
    }

    return calculate(lastPayload);
  };

  return {
    ...state,
    calculate,
    resetError,
    retry,
  };
}
