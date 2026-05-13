import { useState } from "react";
import { generateInvoice } from "../api";
import { fmt } from "../constants";

interface LightningTabProps {
  btcPrice: number;
  toFiat: string;
}

export default function LightningTab({ btcPrice, toFiat }: LightningTabProps) {
  const [lnAmount, setLnAmount] = useState("10000");
  const [description, setDescription] = useState("");
  const [invoice, setInvoice] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const fiatValue = ((parseInt(lnAmount) || 0) / 1e8) * btcPrice;

  const handleGenerate = async () => {
    setLoading(true);
    setError(null);
    setInvoice(null);
    setCopied(false);
    try {
      const data = await generateInvoice(parseInt(lnAmount), description);
      setInvoice(data.invoice);
    } catch {
      setError("Failed to generate invoice. Is the backend running?");
    }
    setLoading(false);
  };

  const handleCopy = () => {
    if (!invoice) return;
    navigator.clipboard.writeText(invoice);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="tab-content">
      <div className="field">
        <label className="label">Amount (sats)</label>
        <div className="amount-row">
          <input
            type="number"
            value={lnAmount}
            onChange={(e) => { setLnAmount(e.target.value); setInvoice(null); }}
          />
          <span className="select-style ln-sats-badge">sats</span>
        </div>
      </div>

      <div className="divider">
        <div className="divider-line" />
        <span className="divider-text">≈ {fmt(fiatValue, 2)} {toFiat}</span>
        <div className="divider-line" />
      </div>

      <div className="field">
        <label className="label">Description</label>
        <div className="amount-row">
          <input
            type="text"
            placeholder="e.g. Coffee payment"
            value={description}
            onChange={(e) => { setDescription(e.target.value); setInvoice(null); }}
          />
        </div>
      </div>

      <div className="tab-middle">
        {invoice && (
          <>
            <div className="ln-invoice-box">{invoice}</div>
            <div className="ln-invoice-actions">
              <span className="ln-demo-notice">⚠ Demo invoice — not payable</span>
              <button className={`ln-copy-btn${copied ? " copied" : ""}`} onClick={handleCopy}>
                {copied ? "✓ Copied" : "Copy"}
              </button>
            </div>
          </>
        )}
        {error && <div className="ln-error">{error}</div>}
      </div>

      <button
        onClick={handleGenerate}
        disabled={loading}
        className={`ln-btn${invoice ? " done" : ""}`}
      >
        {loading ? "Generating…" : invoice ? "✓ Invoice generated" : "⚡ Generate Invoice"}
      </button>
    </div>
  );
}
