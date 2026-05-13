import { describe, it, expect } from "vitest";
import request from "supertest";
import bolt11 from "bolt11";
import app from "./index.js";

// Canonical "1 cup coffee" test vector from the BOLT11 spec.
// https://github.com/lightning/bolts/blob/master/11-payment-encoding.md
// amount: 250000 sat, description: "1 cup coffee", network: mainnet
const FIXTURE_INVOICE =
  "lnbc2500u1pvjluezsp5zyg3zyg3zyg3zyg3zyg3zyg3zyg3zyg3zyg3zyg3zyg3zyg3zygspp5qqqsyqcyq5rqwzqfqqqsyqcyq5rqwzqfqqqsyqcyq5rqwzqfqypqdq5xysxxatsyp3k7enxv4jsxqzpu9qrsgquk0rl77nj30yxdy8j9vdx85fkpmdla2087ne0xh8nhedh8w27kyke0lp53ut353s06fv3qfegext0eh0ymjpf39tuven09sam30g4vgpfna3rh";

describe("POST /invoice", () => {
  it("generates a syntactically valid BOLT11 invoice", async () => {
    const res = await request(app)
      .post("/invoice")
      .send({ amount: 5000, description: "coffee" });

    expect(res.status).toBe(200);
    expect(res.body.invoice).toMatch(/^lnbc/);

    // Round-trip: the generated invoice must be decodable
    const decoded = bolt11.decode(res.body.invoice);
    expect(decoded.satoshis).toBe(5000);
    expect(decoded.tags.find((t) => t.tagName === "description")?.data).toBe("coffee");
  });

  it("returns 400 when amount is missing", async () => {
    const res = await request(app).post("/invoice").send({});
    expect(res.status).toBe(400);
  });

  it("returns 400 for non-positive amount", async () => {
    const res = await request(app).post("/invoice").send({ amount: 0 });
    expect(res.status).toBe(400);
  });
});

describe("POST /decode", () => {
  it("decodes a valid BOLT11 invoice", async () => {
    const res = await request(app)
      .post("/decode")
      .send({ invoice: FIXTURE_INVOICE });

    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({
      satoshis: 250000,
      description: "1 cup coffee",
      network: "mainnet",
    });
    expect(res.body.paymentHash).toBe(
      "0001020304050607080900010203040506070809000102030405060708090102"
    );
  });

  it("returns 400 when invoice field is missing", async () => {
    const res = await request(app).post("/decode").send({});
    expect(res.status).toBe(400);
  });

  it("returns 422 for an invalid invoice string", async () => {
    const res = await request(app)
      .post("/decode")
      .send({ invoice: "not-an-invoice" });
    expect(res.status).toBe(422);
  });
});

describe("GET /status/:paymentHash", () => {
  it("returns paid status after the simulated delay", async () => {
    const start = Date.now();
    const res = await request(app).get("/status/abc123");
    const elapsed = Date.now() - start;

    expect(res.status).toBe(200);
    expect(res.body).toEqual({ status: "paid" });
    // First request for this hash should wait ~3 s
    expect(elapsed).toBeGreaterThanOrEqual(2900);
  }, 5000);

  it("returns immediately on subsequent calls for the same hash", async () => {
    // Reuse the hash above — firstSeen is already set so wait should be ~0
    const start = Date.now();
    await request(app).get("/status/abc123");
    const elapsed = Date.now() - start;

    expect(elapsed).toBeLessThan(500);
  });
});
