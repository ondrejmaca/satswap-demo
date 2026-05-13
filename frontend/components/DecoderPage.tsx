import { useState, useEffect } from "react";
import { decodeInvoice, fetchPaymentStatus } from "../api";
import type { DecodedInvoice, PaymentStatus } from "../api";
import { fmt } from "../constants";

export default function DecoderPage() {
  const [invoice, setInvoice] = useState("");
  const [decoded, setDecoded] = useState<DecodedInvoice | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [tracking, setTracking] = useState(false);
  const [status, setStatus] = useState<PaymentStatus | null>(null);

  const handleDecode = async () => {
    setLoading(true);
    setError(null);
    setDecoded(null);
    setStatus(null);
    setTracking(false);
    try {
      setDecoded(await decodeInvoice(invoice.trim()));
    } catch {
      setError("Invalid invoice. Check the lnbc… format.");
    }
    setLoading(false);
  };

  const handleTrack = () => {
    setTracking(true);
    setStatus({ status: "pending" });
  };

  useEffect(() => {
    if (!tracking || !decoded) return;

    const controller = new AbortController();
    fetchPaymentStatus(decoded.paymentHash, controller.signal)
      .then((s) => setStatus(s))
      .catch(() => {});

    // Abort the long-poll when the component unmounts or tracking is reset,
    // so we don't update state on an unmounted component.
    return () => controller.abort();
  }, [tracking, decoded]);

  const expiryDate = decoded
    ? new Date((decoded.timestamp + decoded.expiry) * 1000).toLocaleString("en-GB")
    : null;

  const rows: [string, string][] = decoded
    ? [
        ["Amount", `${fmt(decoded.satoshis, 0)} sats`],
        ["Description", decoded.description || "—"],
        ["Expiry", expiryDate!],
        ["Network", decoded.network],
        ["Payment hash", decoded.paymentHash.slice(0, 24) + "…"],
      ]
    : [];

  return (
    <div className="decoder-page">
      <div className="decoder-page-header">
        <h1 className="decoder-page-title">Invoice Decoder</h1>
        <p className="decoder-page-sub">
          Paste a Lightning invoice (BOLT11) to instantly see its contents.
        </p>
      </div>

      <div className="card decoder-page-card">
        <textarea
          className="invoice-textarea"
          value={invoice}
          onChange={(e) => setInvoice(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && !e.shiftKey && handleDecode()}
          placeholder="lnbc10u1p…"
          rows={4}
          spellCheck={false}
        />

        <button
          onClick={handleDecode}
          disabled={loading || !invoice.trim()}
          className="decode-btn"
        >
          Decode
        </button>

        {error && <div className="decoder-error">{error}</div>}

        {decoded && (
          <div className="decoded-info">
            {rows.map(([k, v]) => (
              <div key={k} className="decoded-row">
                <span className="decoded-key">{k}</span>
                <span className="decoded-value">{v}</span>
              </div>
            ))}

            {!tracking ? (
              <button onClick={handleTrack} className="track-btn">
                Track payment
              </button>
            ) : (
              <div className={`payment-status ${status?.status}`}>
                {status?.status === "paid"
                  ? "✓ Payment received"
                  : "⏳ Waiting for payment…"}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
