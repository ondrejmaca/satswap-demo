import express from "express";
import cors from "cors";
import bolt11 from "bolt11";
import { randomBytes } from "crypto";

const app = express();
app.use(cors());
app.use(express.json());

// Random 32 bytes — used as a secp256k1 private key by bolt11.sign() below
const DEMO_PRIVATE_KEY = randomBytes(32);

// Tracks when each payment hash was first seen — drives simulated status
const firstSeen = new Map();

app.post("/decode", (req, res) => {
  const { invoice } = req.body ?? {};
  if (!invoice) return res.status(400).json({ error: "invoice required" });

  try {
    const decoded = bolt11.decode(invoice);
    const tag = (name) => decoded.tags.find((t) => t.tagName === name)?.data;

    res.json({
      satoshis: decoded.satoshis ?? 0,
      description: tag("description") ?? "",
      paymentHash: tag("payment_hash") ?? "",
      timestamp: decoded.timestamp,
      expiry: tag("expire_time") ?? 3600,
      network: decoded.prefix?.startsWith("lnbc") ? "mainnet" : "testnet",
    });
  } catch {
    res.status(422).json({ error: "Invalid invoice" });
  }
});

app.post("/invoice", (req, res) => {
  const amount = parseInt(req.body?.amount);
  if (!amount || amount <= 0) return res.status(400).json({ error: "amount required" });

  try {
    const paymentHash = randomBytes(32).toString("hex");
    const encoded = bolt11.encode({
      coinType: "bitcoin",
      satoshis: amount,
      timestamp: Math.floor(Date.now() / 1000),
      tags: [
        { tagName: "payment_hash", data: paymentHash },
        { tagName: "description", data: req.body?.description },
        { tagName: "expire_time", data: 3600 },
      ],
    });
    const signed = bolt11.sign(encoded, DEMO_PRIVATE_KEY);
    res.json({ invoice: signed.paymentRequest });
  } catch (err) {
    console.error("Invoice generation failed:", err);
    res.status(500).json({ error: "Failed to generate invoice" });
  }
});

app.get("/status/:paymentHash", (req, res) => {
  const { paymentHash } = req.params;

  if (!firstSeen.has(paymentHash)) {
    firstSeen.set(paymentHash, Date.now());
  }

  // Long-poll: hold the connection and resolve once (simulating payment after ~3 s).
  const wait = Math.max(0, 3000 - (Date.now() - firstSeen.get(paymentHash)));
  const timer = setTimeout(() => res.json({ status: "paid" }), wait);
  // If the client disconnects (AbortController, page close), cancel the timer
  // so we don't attempt to write to a closed response.
  req.on("close", () => clearTimeout(timer));
});

if (process.env.NODE_ENV !== "test") {
  const PORT = process.env.PORT ?? 4000;
  app.listen(PORT, () => console.log(`api listening on :${PORT}`));
}

export default app;
