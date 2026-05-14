import { COINS, FIATS } from "../constants";
import type { Coin } from "../constants";
import { fmt } from "../format";

interface SwapTabProps {
  fromCoin: Coin["id"];
  setFromCoin: (v: Coin["id"]) => void;
  toFiat: string;
  setToFiat: (v: string) => void;
  fromAmount: string;
  setFromAmount: (v: string) => void;
  rate: number;
  toAmount: number;
  swapDone: boolean;
  onSwap: () => void;
}

export default function SwapTab({
  fromCoin, setFromCoin,
  toFiat, setToFiat,
  fromAmount, setFromAmount,
  rate, toAmount,
  swapDone, onSwap,
}: SwapTabProps) {
  const fiat = FIATS.find((f) => f.id === toFiat);
  const coin = COINS.find((c) => c.id === fromCoin);

  return (
    <div className="tab-content">
      <div className="field">
        <label className="label">You send</label>
        <div className="amount-row">
          <input
            type="number"
            min="0"
            step="any"
            value={fromAmount}
            onChange={(e) => setFromAmount(e.target.value)}
          />
          <select
            className="select-style"
            value={toFiat}
            onChange={(e) => setToFiat(e.target.value)}
          >
            {FIATS.map((f) => (
              <option key={f.id} value={f.id}>{f.id}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="divider">
        <div className="divider-line" />
        <span className="divider-text">for</span>
        <div className="divider-line" />
      </div>

      <div className="field">
        <label className="label">You receive</label>
        <div className="amount-row">
          <span className="receive-amount">
            {fmt(toAmount, coin?.decimals ?? 6)}
          </span>
          <select
            className="select-style"
            value={fromCoin}
            onChange={(e) => setFromCoin(e.target.value as Coin["id"])}
          >
            {COINS.map((c) => (
              <option key={c.id} value={c.id}>{c.id}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="tab-middle">
        {[
          ["Rate", `1 ${fromCoin} = ${fmt(rate, fiat?.decimals ?? 2)} ${toFiat}`, false],
          ["Fee", "0.25 %", true],
          ["Total you receive", `≈ ${fmt(toAmount * 0.9975, coin?.decimals ?? 8)} ${coin?.symbol}`, false],
        ].map(([k, v, isGreen]) => (
          <div key={k as string} className="rate-info">
            <span>{k}</span>
            <span className={`rate-info-value${isGreen ? " green" : ""}`}>{v}</span>
          </div>
        ))}
      </div>

      <button
        onClick={onSwap}
        className={`swap-btn${swapDone ? " done" : ""}`}
      >
        {swapDone ? "✓ Transaction sent!" : `Buy ${fromCoin} with ${toFiat}`}
      </button>
    </div>
  );
}
