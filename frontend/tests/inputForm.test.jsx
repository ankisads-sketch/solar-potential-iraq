import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import InputForm from "../src/components/InputForm";

describe("InputForm", () => {
  it("submits Baghdad defaults", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();

    render(
      <InputForm
        onSubmit={onSubmit}
        isLoading={false}
        errors={[]}
        currency="USD"
        setCurrency={vi.fn()}
      />,
    );

    await user.click(screen.getByRole("button", { name: /calculate solar potential/i }));

    expect(onSubmit).toHaveBeenCalledTimes(1);
    expect(onSubmit.mock.calls[0][0].address).toBe("Baghdad, Iraq");
  });
});
