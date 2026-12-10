// Shared CapBasket guard rules — used by public/index.html, root index.html,
// and test/guard.test.mjs. Mirrors contracts/CapBasketGuard.sol:
// every leg <= cap, legs sum to exactly 10000 bps.

export const TOTAL_BPS = 10000;

export function allocateBps(count, style = 'balanced') {
  if (!Number.isInteger(count) || count < 2 || count > 20) {
    throw new RangeError(`count must be an integer between 2 and 20, got ${count}`);
  }
  if (style !== 'balanced' && style !== 'concentrated') {
    throw new RangeError(`unknown style: ${style}`);
  }
  let bps;
  if (style === 'concentrated') {
    const rest = Math.floor(3000 / (count - 1));
    bps = Array.from({ length: count }, (_, i) => (i === 0 ? 7000 : rest));
  } else {
    const each = Math.floor(TOTAL_BPS / count);
    bps = Array.from({ length: count }, () => each);
  }
  // Rounding correction on the last leg so the total is exactly 10000 bps
  // (e.g. 3 balanced legs -> 3333 + 3333 + 3334, never 9999).
  bps[count - 1] += TOTAL_BPS - bps.reduce((a, b) => a + b, 0);
  return bps;
}

export function decide(legBps, capBps) {
  return legBps.some((b) => b > capBps) ? 'BLOCKED' : 'APPROVED';
}

// tokens: [{symbol, name, contract_address}]; cap is a percent (25 = 25%).
// If fewer tokens are available than requested, the basket uses what is
// available (minimum 2) and weights still sum to exactly 100%.
export function allocate({ tokens, budget, cap, count, style = 'balanced' }) {
  if (!Array.isArray(tokens) || tokens.length < 2) {
    throw new RangeError('need at least 2 tokens to build a basket');
  }
  if (!Number.isFinite(budget) || budget <= 0) {
    throw new RangeError(`budget must be a positive number, got ${budget}`);
  }
  const capBps = Math.round(cap * 100);
  if (!Number.isFinite(cap) || capBps <= 0 || capBps > TOTAL_BPS) {
    throw new RangeError(`cap must be > 0 and <= 100 (%), got ${cap}`);
  }
  if (!Number.isInteger(count) || count < 2 || count > 20) {
    throw new RangeError(`count must be an integer between 2 and 20, got ${count}`);
  }
  const picks = tokens.slice(0, Math.min(count, tokens.length));
  const legBps = allocateBps(picks.length, style);
  const budgetCents = Math.round(budget * 100);
  const legCents = legBps.map((b) => Math.floor((budgetCents * b) / TOTAL_BPS));
  legCents[legCents.length - 1] += budgetCents - legCents.reduce((a, b) => a + b, 0);
  const legs = picks.map((t, i) => ({
    symbol: t.symbol,
    name: t.name,
    contract: t.contract_address,
    bps: legBps[i],
    pct: legBps[i] / 100,
    usd: legCents[i] / 100,
  }));
  const violations = legs.filter((l) => l.bps > capBps);
  return {
    legs,
    legBps,
    capBps,
    requestedCount: count,
    effectiveCount: picks.length,
    violations,
    decision: decide(legBps, capBps),
  };
}

// Manual mode: user picks tickers and weights (%). Weights must sum to
// exactly 100% (10000 bps); duplicates and non-positive weights are rejected.
export function allocateManual({ tokens, weights, budget, cap }) {
  if (!Array.isArray(tokens) || tokens.length < 2 || tokens.length > 20) {
    throw new RangeError('pick between 2 and 20 tickers');
  }
  if (!Array.isArray(weights) || weights.length !== tokens.length) {
    throw new RangeError('one weight per picked ticker is required');
  }
  const symbols = tokens.map((t) => t.symbol);
  if (new Set(symbols).size !== symbols.length) {
    throw new RangeError('duplicate ticker picked — choose each stock once');
  }
  if (!Number.isFinite(budget) || budget <= 0) {
    throw new RangeError(`budget must be a positive number, got ${budget}`);
  }
  const capBps = Math.round(cap * 100);
  if (!Number.isFinite(cap) || capBps <= 0 || capBps > TOTAL_BPS) {
    throw new RangeError(`cap must be > 0 and <= 100 (%), got ${cap}`);
  }
  const legBps = weights.map((w) => {
    if (!Number.isFinite(w) || w <= 0) throw new RangeError(`each weight must be > 0%, got ${w}`);
    return Math.round(w * 100);
  });
  const totalBps = legBps.reduce((a, b) => a + b, 0);
  if (totalBps !== TOTAL_BPS) {
    throw new RangeError(`manual weights must sum to 100% (now ${(totalBps / 100).toFixed(2)}%)`);
  }
  const budgetCents = Math.round(budget * 100);
  const legCents = legBps.map((b) => Math.floor((budgetCents * b) / TOTAL_BPS));
  legCents[legCents.length - 1] += budgetCents - legCents.reduce((a, b) => a + b, 0);
  const legs = tokens.map((t, i) => ({
    symbol: t.symbol, name: t.name, contract: t.contract_address,
    bps: legBps[i], pct: legBps[i] / 100, usd: legCents[i] / 100,
  }));
  return {
    legs, legBps, capBps,
    requestedCount: tokens.length, effectiveCount: tokens.length,
    violations: legs.filter((l) => l.bps > capBps),
    decision: decide(legBps, capBps),
  };
}
