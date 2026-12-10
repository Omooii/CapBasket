# CapBasket — No Cap, No Basket

**An agent builds your tokenized-stock basket on Base — and blocks it if any single stock breaks your concentration cap.**

Built for **Base Stocks Maxxing** (Agentic Stock Finance track).

Live demo: https://omooii.github.io/CapBasket/
Demo video: [X post](https://x.com/Boone_tatang/status/2130884674214130103) · [YouTube](https://youtu.be/mSFPVj7nVJU)

## The strong action
1. You set a budget, a max-per-stock cap (e.g. 25%), and basket size.
2. The agent loads the **live Coinbase Tokenized Stocks (B20) registry** (100 issued tokens at build time) and allocates.
3. **APPROVED** only if every leg respects your cap — with a SHA-256 receipt.
4. Try the concentrated style (70% in one stock): **⛔ BLOCKED. No basket issued.**

## Run it
Open the live demo above, or `index.html` / `public/index.html` in any browser
(no build, no key, no wallet). Serve over HTTP for the snapshot fallback
(e.g. `python3 -m http.server`).
Guard tests: `npm test` (shared `public/guard.js`, integer-bps weights that
always sum to exactly 10000). Contract tests: `forge test`
(`test/CapBasketGuard.t.sol`).

## Onchain guard
`contracts/CapBasketGuard.sol` enforces the identical rule on Base:
`recordPlan(receiptHash, capBps, legBps)` reverts if any leg exceeds the cap or legs don't sum to 100%. Paper-plan registry only — holds no funds, moves no securities. Not yet deployed (no mainnet spend without owner approval).

## Honest scope
- Paper planning only: no trading, no custody, no financial advice.
- Registry data is from `api.coinbase.com/v1/tokenized-stocks`; that API sends no CORS header, so browsers fall back to the labelled snapshot in `public/tokens.json` (100 issued B20 tokens, with snapshot timestamp). Allocations are illustrative equal-weight, not recommendations.
- Tokenized stocks are securities; availability depends on jurisdiction and issuer policy. Projects enabling trading for US users are ineligible per campaign rules — CapBasket enables no trading at all.
- AI-assisted build and self-audit; not an independent audit.

## Licence
MIT
