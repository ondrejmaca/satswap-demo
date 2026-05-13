import type { Coin } from "./constants";

const COINGECKO_IDS: Record<Coin["id"], string> = {
  BTC: "bitcoin",
  ETH: "ethereum",
  SOL: "solana",
};
const COINGECKO_BASE = "https://api.coingecko.com/api/v3";

export type Prices = Record<string, Record<string, number>>;

export interface PricePoint {
  timestamp: number;
  price: number;
}

export interface DecodedInvoice {
  satoshis: number;
  description: string;
  paymentHash: string;
  timestamp: number;
  expiry: number;
  network: string;
}

export interface PaymentStatus {
  status: "pending" | "paid";
}

export async function fetchPrices(): Promise<Prices> {
  const ids = Object.values(COINGECKO_IDS).join(",");
  const res = await fetch(
    `${COINGECKO_BASE}/simple/price?ids=${ids}&vs_currencies=eur,czk,usd`
  );

  if (!res.ok) throw new Error("CoinGecko error");
  const data = await res.json();

  return {
    BTC: { EUR: data.bitcoin.eur, CZK: data.bitcoin.czk, USD: data.bitcoin.usd },
    ETH: { EUR: data.ethereum.eur, CZK: data.ethereum.czk, USD: data.ethereum.usd },
    SOL: { EUR: data.solana.eur, CZK: data.solana.czk, USD: data.solana.usd },
  };
}

export async function fetchPriceHistory(
  coinId: Coin["id"],
  currency = "eur",
  days = 7
): Promise<PricePoint[]> {
  const id = COINGECKO_IDS[coinId];
  const res = await fetch(
    `${COINGECKO_BASE}/coins/${id}/market_chart?vs_currency=${currency}&days=${days}`
  );

  if (!res.ok) throw new Error("CoinGecko error");
  const data = await res.json();

  return data.prices.map(([timestamp, price]: [number, number]) => ({
    timestamp,
    price: Math.round(price),
  }));
}

export async function decodeInvoice(invoice: string): Promise<DecodedInvoice> {
  const res = await fetch("/api/decode", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ invoice }),
  });

  if (!res.ok) throw new Error("Invalid invoice");
  return res.json();
}

export async function fetchPaymentStatus(
  paymentHash: string,
  signal?: AbortSignal
): Promise<PaymentStatus> {
  const res = await fetch(`/api/status/${paymentHash}`, { signal });
  return res.json();
}

export async function generateInvoice(
  amount: number,
  description: string
): Promise<{ invoice: string }> {
  const res = await fetch("/api/invoice", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ amount, description }),
  });

  if (!res.ok) throw new Error("Failed to generate invoice");
  return res.json();
}
