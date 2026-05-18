# SatSwap Demo

A demo web application showcasing a crypto exchange UI and Lightning Network tools, built with React and Node.js.

**Live demo:** [satswap.duckdns.org](https://satswap.duckdns.org/)

![SatSwap screenshot](docs/screenshot.png)

## Features

- **Live prices** — BTC, ETH, SOL in EUR, CZK, USD via CoinGecko, auto-refreshed every 5 minutes
- **Price chart** — 7-day price history with hourly granularity (Recharts)
- **Swap UI** — full buy-crypto-with-fiat flow (frontend mockup — no real transactions)
- **Lightning invoice generator** — produces cryptographically valid `BOLT11` invoices signed with `secp256k1` (not backed by a real Lightning node)
- **Invoice decoder** — paste any `BOLT11` invoice to decode amount, description, expiry, network

## Running with Docker

```bash
# Development — hot reload on http://localhost:5175
docker compose -f docker-compose.dev.yml up --build

# Production — static build on http://localhost
docker compose up --build
```

## Local development (without Docker)

```bash
npm install                              # root — installs concurrently
npm install --prefix api                 # backend deps
npm install --prefix frontend            # frontend deps
npm run dev                              # starts api :4000 + frontend :5173 together
```

No API keys required — live prices come from the public CoinGecko API.

## Deployment

The live demo runs on:

- **Compute** — Oracle Cloud Always Free VM
- **TLS** — Caddy auto-manages HTTPS via Let's Encrypt
- **DNS** — DuckDNS free subdomain
- **Uptime** — monitored by UptimeRobot every 5 minutes; the regular pings also act as keepalive against Oracle's idle-instance reclaim policy

## Tests

Backend and frontend each have their own Vitest suite. No end-to-end tests
(no real-browser automation) — the levels covered are:

- **Unit** — pure functions in isolation
- **Component** — React components rendered with React Testing Library, API calls mocked
- **Integration (API-level)** — Express routing + handlers + bolt11 exercised together via supertest, without spinning up a real HTTP server

```bash
cd api && npm test          # backend — API endpoints
cd frontend && npm test     # frontend — utilities and components
```

**Backend** (`api/index.test.js`) — supertest hits the Express app directly:

- `POST /invoice` — generates a syntactically valid `BOLT11` invoice (round-trip decoded to verify amount + description); rejects missing or non-positive amounts
- `POST /decode` — decodes the canonical "1 cup coffee" test vector from the [BOLT11 spec](https://github.com/lightning/bolts/blob/master/11-payment-encoding.md); rejects malformed input
- `GET /status/:hash` — long-poll resolves to `paid` after the simulated delay; subsequent calls for the same hash return immediately

**Frontend** (`*.test.ts(x)`) — Vitest + React Testing Library with jsdom:

- `fmt()` formatter — decimal precision, rounding, NaN handling
- `SwapTab` — renders rate/fee rows, triggers `onSwap` on click, shows confirmation state
- `LightningTab` — generates invoice (mocked API), shows error on failure
- `DecoderPage` — displays decoded fields, error message for invalid input, payment status tracking

## How BOLT11 invoice generation works

Real Lightning invoices require a node to generate the payment preimage and sign the invoice with its private key. This demo generates syntactically valid `BOLT11` invoices using the same cryptographic primitives (`secp256k1`) without a real node behind them:

1. A `secp256k1` keypair is generated at backend startup
2. A random 32-byte `payment_hash` is created for each invoice
3. Amount, description, and expiry are encoded per the `BOLT11` spec
4. The invoice is signed with the demo key — identical to what a real node does

The result is a fully decodable invoice, indistinguishable from a real one to any BOLT11 parser — only the lack of an actual node behind it means it can't be paid.

You can verify the round-trip directly in the GUI: generate an invoice on the Exchange page (Lightning tab), copy it, switch to the Invoice Decoder, and paste it — the decoded amount, description, expiry, and network should match the inputs.

## Tech stack

| Layer | Tools |
|---|---|
| Frontend | React, TypeScript, Vite, Recharts, plain CSS |
| Backend | Node.js, Express, bolt11 |
| Testing | Vitest, React Testing Library, supertest |
| APIs | CoinGecko (public, no key required) |
| Infrastructure | Oracle Cloud, Docker, Caddy (auto HTTPS via Let's Encrypt) |
