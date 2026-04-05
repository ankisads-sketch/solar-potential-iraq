import { useMemo, useState } from "react";

import ErrorBanner from "./components/ErrorBanner";
import InputForm from "./components/InputForm";
import LoadingSpinner from "./components/LoadingSpinner";
import ResultDashboard from "./components/ResultDashboard";
import { useAIAdvice } from "./hooks/useAIAdvice";
import { useSolarCalculation } from "./hooks/useSolarCalculation";

export default function App() {
  const [currency, setCurrency] = useState("USD");
  const { data, isLoading, error, calculate, resetError, retry } = useSolarCalculation();
  const aiEnabled = import.meta.env.VITE_ENABLE_AI === "true";
  const aiState = useAIAdvice(aiEnabled ? data : null);

  const validationErrors = useMemo(() => error?.details || [], [error]);

  const handleSubmit = async (form) => {
    resetError();
    try {
      await calculate(form);
    } catch {
      // Request errors are surfaced in hook state for the UI.
    }
  };

  const handlePrint = () => {
    const title = data ? `Solar Potential Report - ${data.location.display} - ${new Date().toLocaleDateString()}` : "Solar Potential Report";
    document.title = title;
    window.print();
  };

  return (
    <main dir="rtl" className="min-h-screen px-4 py-6 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl space-y-6">
        <InputForm
          onSubmit={handleSubmit}
          isLoading={isLoading}
          errors={validationErrors}
          currency={currency}
          setCurrency={setCurrency}
        />

        <ErrorBanner error={error} onRetry={error ? retry : null} />

        {isLoading ? <LoadingSpinner /> : null}

        <ResultDashboard
          result={data}
          currency={currency}
          aiState={aiState}
          onRequestAI={aiState.requestAdvice}
          onRetryAI={aiState.retry}
          onAskAI={aiState.askFollowUp}
          onClearAI={aiState.clearConversation}
          onPrint={handlePrint}
          aiEnabled={aiEnabled}
        />
      </div>
    </main>
  );
}
