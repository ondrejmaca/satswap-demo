export const COINS = [
  { id: "BTC", name: "Bitcoin", symbol: "₿", icon: "/icons/btc.svg", color: "#f7931a", decimals: 8 },
  { id: "ETH", name: "Ethereum", symbol: "Ξ", icon: "/icons/eth.svg", color: "#627eea", decimals: 6 },
  { id: "SOL", name: "Solana", symbol: "◎", icon: "/icons/sol.svg", color: "#9945ff", decimals: 4 },
] as const;

export const FIATS = [
  { id: "EUR", name: "Euro", symbol: "€", decimals: 2 },
  { id: "CZK", name: "Czech Koruna", symbol: "Kč", decimals: 0 },
  { id: "USD", name: "Dollar", symbol: "$", decimals: 2 },
] as const;

export type Coin = typeof COINS[number];
export type Fiat = typeof FIATS[number];

export const fmt = (n: number, dec = 2): string =>
  isNaN(n)
    ? "—"
    : new Intl.NumberFormat("en-GB", {
        minimumFractionDigits: dec,
        maximumFractionDigits: dec,
      }).format(n);
