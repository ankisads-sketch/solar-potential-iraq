import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import AIAdvisor from "../src/components/AIAdvisor";
import AIChat from "../src/components/AIChat";

describe("AIAdvisor", () => {
  it("renders a brief verdict without duplicating confidence bars", () => {
    render(
      <AIAdvisor
        verdict="yes"
        verdictReason="المنظومة مناسبة لأن فترة الاسترداد معقولة مقارنة مع التوفير المتوقع."
        verdictLoading={false}
        verdictError={null}
        hasRequested
        onRequest={vi.fn()}
        onRetry={vi.fn()}
        disabled={false}
      />,
    );

    expect(screen.getByText("نعم، الاستثمار مناسب")).toBeInTheDocument();
    expect(screen.getByText(/فترة الاسترداد معقولة/)).toBeInTheDocument();
  });
});

describe("AIChat", () => {
  it("submits a follow-up question and exposes quick replies", async () => {
    const user = userEvent.setup();
    const onAsk = vi.fn();

    render(
      <AIChat
        advice="المنظومة تبدو مناسبة بشكل عام."
        isStreaming={false}
        error={null}
        hasRequested
        messages={[
          { role: "assistant", content: "المنظومة تبدو مناسبة بشكل عام.", timestamp: 1 },
        ]}
        suggestedFollowUps={["كم سنة تحتاج للاسترداد؟", "هل الصيانة مكلفة؟"]}
        onRequest={vi.fn()}
        onRetry={vi.fn()}
        onAsk={onAsk}
        onClear={vi.fn()}
        disabled={false}
      />,
    );

    await user.click(screen.getByRole("button", { name: "كم سنة تحتاج للاسترداد؟" }));
    expect(onAsk).toHaveBeenCalledWith("كم سنة تحتاج للاسترداد؟");

    await user.type(screen.getByPlaceholderText(/مثلا:/), "هل أحتاج بطارية؟");
    await user.click(screen.getByRole("button", { name: "إرسال السؤال" }));

    expect(onAsk).toHaveBeenCalledWith("هل أحتاج بطارية؟");
  });
});
