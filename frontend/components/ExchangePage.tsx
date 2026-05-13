import { useState, useEffect } from "react";
import { fetchPrices } from "../api";
import type { Prices } from "../api";
import type { Coin } from "../constants";
import SwapTab from "./SwapTab";
import LightningTab from "./LightningTab";
import PriceCard from "./PriceCard";
import PriceChart from "./PriceChart";

export default function ExchangePage() {
  const [fromCoin, setFromCoin] = useState<Coin["id"]>("BTC");
  const [toFiat, setToFiat] = useState("USD");
  const [fromAmount, setFromAmount] = useState("100");
  const [prices, setPrices] = useState<Prices>({});
  const [loadingPrices, setLoadingPrices] = useState(false);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);
  const [tab, setTab] = useState<"swap" | "lightning">("swap");
  const [swapDone, setSwapDone] = useState(false);

  const rate = prices[fromCoin]?.[toFiat] ?? 0;
  const toAmount = rate > 0 ? (parseFloat(fromAmount) || 0) / rate : 0;

  const loadPrices = async () => {
    setLoadingPrices(true);
    try {
      const updated = await fetchPrices();
      if (updated) setPrices(updated);
    } catch {
      /* keep previous prices */
    }
    setLastUpdated(new Date());
    setLoadingPrices(false);
  };

  useEffect(() => {
    loadPrices();
    const interval = setInterval(loadPrices, 5 * 60 * 1000);
    return () => clearInterval(interval);
  }, []);

  const handleSwap = () => {
    setSwapDone(true);
    setTimeout(() => setSwapDone(false), 2800);
  };

  return (
    <>
    <div className="exchange-page-header">
      <h1 className="exchange-page-title">Exchange</h1>
      <p className="exchange-page-sub">Buy crypto with fiat or generate a Lightning invoice.</p>
    </div>
    <div className="main-grid">
      <div className="card exchange-card">
        <div className="tabs">
          <button
            className={`tab-btn${tab === "swap" ? " active" : ""}`}
            onClick={() => setTab("swap")}
          >
            <span className="tab-icon-swap">⇄</span> Swap
          </button>
          <button
            className={`tab-btn${tab === "lightning" ? " active" : ""}`}
            onClick={() => setTab("lightning")}
          >
            <span>⚡</span> Lightning
          </button>
        </div>

        {tab === "swap" ? (
          <SwapTab
            fromCoin={fromCoin}
            setFromCoin={setFromCoin}
            toFiat={toFiat}
            setToFiat={setToFiat}
            fromAmount={fromAmount}
            setFromAmount={setFromAmount}
            rate={rate}
            toAmount={toAmount}
            swapDone={swapDone}
            onSwap={handleSwap}
          />
        ) : (
          <LightningTab btcPrice={prices.BTC?.[toFiat] ?? 0} toFiat={toFiat} />
        )}
      </div>

      <div className="right-column">
        <PriceCard
          prices={prices}
          fromCoin={fromCoin}
          setFromCoin={setFromCoin}
          toFiat={toFiat}
          loading={loadingPrices}
          onRefresh={loadPrices}
          lastUpdated={lastUpdated}
        />
        <PriceChart fromCoin={fromCoin} toFiat={toFiat} />
      </div>
    </div>
    </>
  );
}
