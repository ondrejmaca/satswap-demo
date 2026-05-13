import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import LightningTab from "./LightningTab";
import { generateInvoice } from "../api";

vi.mock("../api", () => ({
  generateInvoice: vi.fn(),
}));

describe("LightningTab", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("displays the generated invoice after clicking generate", async () => {
    vi.mocked(generateInvoice).mockResolvedValue({ invoice: "lnbc100u1pjz0fake" });
    const user = userEvent.setup();
    render(<LightningTab btcPrice={50000} toFiat="USD" />);

    await user.click(screen.getByRole("button", { name: /Generate Invoice/ }));
    expect(await screen.findByText("lnbc100u1pjz0fake")).toBeInTheDocument();
  });

  it("shows error message when generation fails", async () => {
    vi.mocked(generateInvoice).mockRejectedValue(new Error("nope"));
    const user = userEvent.setup();
    render(<LightningTab btcPrice={50000} toFiat="USD" />);

    await user.click(screen.getByRole("button", { name: /Generate Invoice/ }));
    expect(await screen.findByText(/Failed to generate invoice/)).toBeInTheDocument();
  });
});
