import { COINS, FIATS } from "../constants";
import type { Coin } from "../constants";
import { fmt } from "../format";
import type { Prices } from "../api";

interface PriceCardProps {
  prices: Prices;
  fromCoin: Coin["id"];
  setFromCoin: (v: Coin["id"]) => void;
  toFiat: string;
  loading: boolean;
  onRefresh: () => void;
  lastUpdated: Date | null;
}

export default function PriceCard({
  prices, fromCoin, setFromCoin, toFiat, loading, onRefresh, lastUpdated,
}: PriceCardProps) {
  const fiat = FIATS.find((f) => f.id === toFiat);
  const updatedLabel = lastUpdated
    ? lastUpdated.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" })
    : null;

  return (
    <div className="card">
      <span className="label">Live Rates</span>
      <div className="prices-grid">
        {COINS.map((c) => (
          <div
            key={c.id}
            className="price-pill"
            style={{ borderColor: fromCoin === c.id ? c.color : undefined }}
            onClick={() => setFromCoin(c.id)}
          >
            <div className="price-pill-name">{c.name}</div>
            <div className="price-pill-symbol">
              <img src={c.icon} alt={c.id} className="coin-icon" />
            </div>
            <div className="price-pill-price">{fmt(prices[c.id]?.[toFiat], fiat?.decimals ?? 0)} {fiat?.symbol}</div>
          </div>
        ))}
      </div>

      <div className="price-card-footer">
        <button
          onClick={onRefresh}
          disabled={loading}
          className={`refresh-btn${loading ? " loading" : ""}`}
        >
          {loading ? <><span>⟳</span><span>Loading…</span></> : <><span>↻</span><span>Refresh</span></>}
        </button>
        {updatedLabel && (
          <span className="price-updated">Updated {updatedLabel}</span>
        )}
      </div>
    </div>
  );
}
