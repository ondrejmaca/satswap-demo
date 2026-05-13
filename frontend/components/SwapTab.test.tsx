import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import SwapTab from "./SwapTab";

const defaultProps = {
  fromCoin: "BTC" as const,
  setFromCoin: vi.fn(),
  toFiat: "USD",
  setToFiat: vi.fn(),
  fromAmount: "100",
  setFromAmount: vi.fn(),
  rate: 50000,
  toAmount: 0.002,
  swapDone: false,
  onSwap: vi.fn(),
};

describe("SwapTab", () => {
  it("displays the rate and fee rows", () => {
    render(<SwapTab {...defaultProps} />);
    expect(screen.getByText(/1 BTC = 50,000.00 USD/)).toBeInTheDocument();
    expect(screen.getByText("0.25 %")).toBeInTheDocument();
  });

  it("shows confirmation when swapDone is true", () => {
    render(<SwapTab {...defaultProps} swapDone={true} />);
    expect(screen.getByText("✓ Transaction sent!")).toBeInTheDocument();
  });

  it("calls onSwap when the buy button is clicked", async () => {
    const onSwap = vi.fn();
    const user = userEvent.setup();
    render(<SwapTab {...defaultProps} onSwap={onSwap} />);
    await user.click(screen.getByRole("button", { name: /Buy BTC with USD/ }));
    expect(onSwap).toHaveBeenCalledOnce();
  });
});
