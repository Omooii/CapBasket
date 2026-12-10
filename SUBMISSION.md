# CapBasket — Base Stocks Maxxing submission

- Project: CapBasket — No Cap, No Basket
- Track: Agentic Stock Finance
- Deadline: 13 Dec 2026 06:59 WIB (12 Dec 2026 23:59 UTC)
- Live demo: https://omooii.github.io/CapBasket/
- Demo video: https://x.com/Boone_tatang/status/2130884674214130103 · https://youtu.be/mSFPVj7nVJU
- GitHub: https://github.com/Omooii/CapBasket
- Status: submission form sent 10 Dec 2026 — "Your final submission has been received" (no reference number)

## Description

Agent-guarded tokenized-stock basket planner on Base. Loads the Coinbase
Tokenized Stocks (B20) registry, allocates to a user budget, approves only if
every leg respects the user's concentration cap, otherwise blocks and issues
no basket. SHA-256 receipt; `CapBasketGuard.sol` enforces the same cap rule
onchain (integer bps, legs sum to exactly 10000). Paper planning only — no
trading or custody.

## Notes

- Registry: live Coinbase API when reachable; browsers are CORS-blocked (the
  API sends no `Access-Control-Allow-Origin`), so the app falls back to the
  labelled snapshot in `public/tokens.json` (100 issued B20 tokens).
- Guard logic is shared: `public/guard.js` is used by the UI and
  `test/guard.test.mjs`; `test/CapBasketGuard.t.sol` covers the contract.
- Contract is not deployed; no mainnet spend. The UI shows the exact
  `recordPlan(receiptHash, capBps, legBps)` call it would make.
