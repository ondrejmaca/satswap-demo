import { useState, useEffect } from "react";
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";
import { fetchPriceHistory } from "../api";
import type { PricePoint } from "../api";
import { COINS } from "../constants";
import type { Coin } from "../constants";

// Module-level cache: survives coin/currency switching without refetching.
const historyCache = new Map<string, { data: PricePoint[]; timestamp: number }>();
const pendingRequests = new Map<string, Promise<void>>(); // Deduplication: skip if same key already in flight.
const TTL = 60 * 60 * 1000; // CoinGecko 7-day data updates once a day, 60 min is plenty.

interface PriceChartProps {
  fromCoin: Coin["id"];
  toFiat: string;
}

export default function PriceChart({ fromCoin, toFiat }: PriceChartProps) {
  const [data, setData] = useState<PricePoint[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);

  const coin = COINS.find((c) => c.id === fromCoin);
  const currency = toFiat.toLowerCase();

  useEffect(() => {
    const key = `${fromCoin}-${currency}`;
    const cached = historyCache.get(key);

    if (cached && Date.now() - cached.timestamp < TTL) {
      setData(cached.data);
      return;
    }

    if (pendingRequests.has(key)) return;

    setLoading(true);
    setError(false);

    const promise = fetchPriceHistory(fromCoin, currency)
      .then((d) => {
        historyCache.set(key, { data: d, timestamp: Date.now() });
        setData(d);
      })
      .catch(() => {
        // On rate-limit or error, show stale data if available rather than an error screen.
        if (cached) setData(cached.data);
        else setError(true);
      })
      .finally(() => {
        setLoading(false);
        pendingRequests.delete(key);
      });

    pendingRequests.set(key, promise);
  }, [fromCoin, currency]);

  const currencySymbol = ({ eur: "€", czk: "Kč", usd: "$" } as Record<string, string>)[currency] ?? currency.toUpperCase();

  return (
    <div className="card chart-card">
      <span className="label">{coin?.name} · 7 days · {toFiat}</span>

      {loading && <div className="chart-placeholder">Loading…</div>}
      {error && <div className="chart-placeholder">Data unavailable</div>}

      {!loading && !error && data.length > 0 && (
        <ResponsiveContainer width="100%" height={160}>
          <AreaChart data={data} margin={{ top: 8, right: 4, left: 0, bottom: 0 }}>
            <defs>
              <linearGradient id={`grad-${fromCoin}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor={coin?.color} stopOpacity={0.25} />
                <stop offset="95%" stopColor={coin?.color} stopOpacity={0} />
              </linearGradient>
            </defs>
            {/*
              CoinGecko returns hourly data — multiple points share the same date string.
              We use timestamp as dataKey (unique) so the curve is hourly-granular.
              X-axis labels are shown once per day via the ticks prop.
            */}
            <XAxis
              dataKey="timestamp"
              type="number"
              scale="time"
              domain={["dataMin", "dataMax"]}
              ticks={data
                .filter((_, i) => i % Math.ceil(data.length / 7) === 0)
                .map((d) => d.timestamp)}
              tickFormatter={(ts: number) =>
                new Date(ts).toLocaleDateString("en-GB", { month: "short", day: "numeric" })
              }
              tick={{ fill: "#55556e", fontSize: 10, dy: 8 }}
              tickLine={false}
              axisLine={false}
            />
            <YAxis
              domain={["auto", "auto"]}
              tick={{ fill: "#55556e", fontSize: 10 }}
              tickLine={false}
              axisLine={false}
              width={58}
              tickFormatter={(v: number) => v.toLocaleString("en-GB")}
            />
            <Tooltip
              contentStyle={{
                background: "#10101e",
                border: "1px solid #1f1f38",
                borderRadius: "0.5rem",
                fontSize: "0.78rem",
              }}
              labelStyle={{ color: "#55556e", marginBottom: "0.25rem" }}
              itemStyle={{ color: coin?.color }}
              labelFormatter={(ts) => new Date(ts as number).toLocaleDateString("en-GB", { day: "numeric", month: "short" })}
              formatter={(v) => [`${(v as number).toLocaleString("en-GB")} ${currencySymbol}`]}
            />
            <Area
              type="monotone"
              dataKey="price"
              stroke={coin?.color}
              strokeWidth={2}
              fill={`url(#grad-${fromCoin})`}
              dot={false}
              activeDot={{ r: 4, fill: coin?.color }}
            />
          </AreaChart>
        </ResponsiveContainer>
      )}
    </div>
  );
}
