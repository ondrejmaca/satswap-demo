import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import DecoderPage from "./DecoderPage";
import { decodeInvoice, fetchPaymentStatus } from "../api";

vi.mock("../api", () => ({
  decodeInvoice: vi.fn(),
  fetchPaymentStatus: vi.fn(),
}));

const validDecoded = {
  satoshis: 1000,
  description: "Test invoice",
  paymentHash: "a".repeat(64),
  timestamp: 1700000000,
  expiry: 3600,
  network: "mainnet",
};

describe("DecoderPage", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("displays decoded invoice details", async () => {
    vi.mocked(decodeInvoice).mockResolvedValue(validDecoded);
    const user = userEvent.setup();
    render(<DecoderPage />);

    await user.type(screen.getByPlaceholderText(/lnbc/), "lnbc10u1pj");
    await user.click(screen.getByRole("button", { name: "Decode" }));

    expect(await screen.findByText("Test invoice")).toBeInTheDocument();
    expect(screen.getByText(/1,000 sats/)).toBeInTheDocument();
    expect(screen.getByText("mainnet")).toBeInTheDocument();
  });

  it("shows error message for invalid invoice", async () => {
    vi.mocked(decodeInvoice).mockRejectedValue(new Error("invalid"));
    const user = userEvent.setup();
    render(<DecoderPage />);

    await user.type(screen.getByPlaceholderText(/lnbc/), "garbage");
    await user.click(screen.getByRole("button", { name: "Decode" }));

    expect(await screen.findByText(/Invalid invoice/)).toBeInTheDocument();
  });

  it("shows paid status after clicking track payment", async () => {
    vi.mocked(decodeInvoice).mockResolvedValue(validDecoded);
    vi.mocked(fetchPaymentStatus).mockResolvedValue({ status: "paid" });
    const user = userEvent.setup();
    render(<DecoderPage />);

    await user.type(screen.getByPlaceholderText(/lnbc/), "lnbc10u1pj");
    await user.click(screen.getByRole("button", { name: "Decode" }));
    await user.click(await screen.findByRole("button", { name: /Track payment/ }));

    expect(await screen.findByText(/Payment received/)).toBeInTheDocument();
  });
});
