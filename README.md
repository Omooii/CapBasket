# CapBasket — No Cap, No Basket

**An agent builds your tokenized-stock basket on Base — and blocks it if any single stock breaks your concentration cap.**

Built for **Base Stocks Maxxing** (Agentic Stock Finance track).

Demo: [X post](https://x.com/Boone_tatang/status/2130884674214130103) · [YouTube](https://youtu.be/mSFPVj7nVJU)

## The strong action
1. You set a budget, a max-per-stock cap (e.g. 25%), and basket size.
2. The agent loads the **live Coinbase Tokenized Stocks (B20) registry** (100 issued tokens at build time) and allocates.
3. **APPROVED** only if every leg respects your cap — with a SHA-256 receipt.
4. Try the concentrated style (70% in one stock): **⛔ BLOCKED. No basket issued.**

## Run it
Open `public/index.html` in any browser (no build, no key, no wallet).
Guard tests: `node test/guard.test.mjs` → 6/6 passed.

## Onchain guard
`contracts/CapBasketGuard.sol` enforces the identical rule on Base:
`recordPlan(receiptHash, capBps, legBps)` reverts if any leg exceeds the cap or legs don't sum to 100%. Paper-plan registry only — holds no funds, moves no securities. Not yet deployed (no mainnet spend without owner approval).

## Honest scope
- Paper planning only: no trading, no custody, no financial advice.
- Registry data is live from `api.coinbase.com/v1/tokenized-stocks`; allocations are illustrative equal-weight, not recommendations.
- Tokenized stocks are securities; availability depends on jurisdiction and issuer policy. Projects enabling trading for US users are ineligible per campaign rules — CapBasket enables no trading at all.
- AI-assisted build and self-audit; not an independent audit.

## Licence
MIT
