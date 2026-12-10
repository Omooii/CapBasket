import assert from 'node:assert';
import { allocate, allocateBps, decide } from '../public/guard.js';

const toks = (n) =>
  Array.from({ length: n }, (_, i) => ({
    symbol: `T${i}c`,
    name: `Token ${i}`,
    contract_address: '0x0',
    total_supply: 1,
  }));

// Original guard behaviour
assert.equal(allocate({ tokens: toks(10), budget: 1000, cap: 25, count: 5 }).decision, 'APPROVED');
assert.equal(
  allocate({ tokens: toks(10), budget: 1000, cap: 25, count: 5, style: 'concentrated' }).decision,
  'BLOCKED',
);
assert.equal(allocate({ tokens: toks(10), budget: 1000, cap: 25, count: 4 }).decision, 'APPROVED');
assert.equal(allocate({ tokens: toks(10), budget: 1000, cap: 25, count: 3 }).decision, 'BLOCKED');

// bps always sum to exactly 10000 (contract require(total == 10000))
for (const style of ['balanced', 'concentrated']) {
  for (let n = 2; n <= 20; n++) {
    assert.equal(allocateBps(n, style).reduce((a, b) => a + b, 0), 10000, `${style} n=${n}`);
  }
}
assert.deepEqual(allocateBps(3, 'balanced'), [3333, 3333, 3334]);

// Fallback smaller than requested count: resize, still 100%
const resized = allocate({ tokens: toks(6), budget: 1000, cap: 25, count: 10 });
assert.equal(resized.effectiveCount, 6);
assert.equal(resized.legBps.reduce((a, b) => a + b, 0), 10000);
assert.equal(resized.legs.reduce((a, l) => a + Math.round(l.usd * 100), 0), 100000);

// Invalid inputs throw instead of producing Infinity/NaN weights
assert.throws(() => allocateBps(1, 'concentrated'), RangeError);
assert.throws(() => allocate({ tokens: toks(6), budget: 1000, cap: 25, count: 1 }), RangeError);
assert.throws(() => allocate({ tokens: toks(6), budget: 0, cap: 25, count: 5 }), RangeError);
assert.throws(() => allocate({ tokens: toks(6), budget: 1000, cap: 0, count: 5 }), RangeError);
assert.throws(() => allocate({ tokens: toks(1), budget: 1000, cap: 25, count: 5 }), RangeError);

assert.equal(decide([2000, 2000, 2000, 2000, 2000], 2500), 'APPROVED');
assert.equal(decide([7000, 750, 750, 750, 750], 2500), 'BLOCKED');

console.log('guard tests passed (shared public/guard.js)');

// Manual ticker/weight mode
import { allocateManual } from '../public/guard.js';
const manual = allocateManual({ tokens: toks(4), weights: [25, 25, 25, 25], budget: 1000, cap: 25 });
assert.equal(manual.decision, 'APPROVED');
assert.equal(allocateManual({ tokens: toks(4), weights: [40, 20, 20, 20], budget: 1000, cap: 25 }).decision, 'BLOCKED');
assert.throws(() => allocateManual({ tokens: toks(4), weights: [25, 25, 25, 20], budget: 1000, cap: 25 }), RangeError);
assert.throws(() => allocateManual({ tokens: [toks(2)[0], toks(2)[0]], weights: [50, 50], budget: 1000, cap: 60 }), RangeError);
assert.throws(() => allocateManual({ tokens: toks(2), weights: [0, 100], budget: 1000, cap: 100 }), RangeError);
console.log('manual picker tests passed');
