import assert from "node:assert/strict";
import test from "node:test";
import { allocate, MAX_PAYMENT, reconcile, withdrawalFlags } from "../src/accounting.mjs";

const shares = [7000n, 1500n, 1000n, 500n];
const canonical = { payment: 100n, cap: 40n, refunds: 0n, withdrawn: [0n, 0n, 0n, 0n], shares, protectionOpen: true };

test("100-unit sale stays protected after all safe withdrawals and two refunds", () => {
  const funded = reconcile(canonical);
  assert.deepEqual(funded.original, [70n, 15n, 10n, 5n]);
  assert.deepEqual(funded.available, [42n, 9n, 6n, 3n]);
  assert.deepEqual(funded.reserved, [28n, 6n, 4n, 2n]);
  assert.equal(funded.obligation, 40n);
  assert.equal(withdrawalFlags(43n, funded.available[0], funded.vault, funded.obligation), 2);
  assert.equal(withdrawalFlags(42n, funded.available[0], funded.vault, funded.obligation), 3);
  const partial = reconcile({ ...canonical, refunds: 20n });
  assert.deepEqual(partial.adjusted, [56n, 12n, 8n, 4n]);
  assert.deepEqual(partial.available, funded.available);
  assert.equal(partial.obligation, 20n);
  const allSafeWithdrawn = { ...canonical, withdrawn: funded.available };
  assert.equal(reconcile(allSafeWithdrawn).vault, 40n);
  assert.equal(reconcile({ ...allSafeWithdrawn, refunds: 20n }).vault, 20n);
  const complete = reconcile({ ...allSafeWithdrawn, refunds: 40n });
  assert.equal(complete.vault, 0n);
  assert.equal(complete.obligation, 0n);
});

test("a fully refundable order keeps all funds protected and permits full refund", () => {
  const full = { ...canonical, cap: 100n };
  const state = reconcile(full);
  assert.deepEqual(state.available, [0n, 0n, 0n, 0n]);
  assert.equal(withdrawalFlags(1n, 0n, state.vault, state.obligation), 0);
  assert.equal(reconcile({ ...full, refunds: 100n }).vault, 0n);
});

test("a resolved policy at expiry releases the unused reserve", () => {
  const state = reconcile({
    ...canonical, protectionOpen: false, refunds: 20n, withdrawn: [42n, 9n, 6n, 3n],
  });
  assert.deepEqual(state.available, [14n, 3n, 2n, 1n]);
  assert.equal(state.vault, 20n);
  assert.equal(state.obligation, 0n);
});

test("allocation conserves funds and is a monotonic priority sequence for diverse splits", () => {
  let seed = 0x127dd8;
  function next(bound) {
    seed = (1664525 * seed + 1013904223) >>> 0;
    return seed % bound;
  }
  for (let trial = 0; trial < 800; trial++) {
    const cuts = [...new Set([0, 10_000, 1 + next(9999), 1 + next(9999), 1 + next(9999)])].sort((a, b) => a - b);
    const split = cuts.slice(1).map((cut, i) => BigInt(cut - cuts[i]));
    const priority = split.map(() => 0n);
    for (let amount = 1n; amount <= 45n; amount++) {
      let best = 0;
      for (let i = 1; i < split.length; i++) {
        if (split[i] * (priority[best] + 1n) > split[best] * (priority[i] + 1n)) best = i;
      }
      priority[best]++;
      assert.deepEqual(allocate(amount, split), priority);
    }

    const amount = (BigInt(next(2 ** 32)) << 32n) | BigInt(next(2 ** 32));
    const before = allocate(amount, split);
    const after = allocate(amount + 1n, split);
    assert.equal(before.reduce((total, value) => total + value, 0n), amount);
    assert.ok(before.every((value, i) => value <= after[i]));
  }
  assert.equal(allocate(MAX_PAYMENT, shares).reduce((a, b) => a + b, 0n), MAX_PAYMENT);
});

test("invalid allocations, refunded caps and unsafe histories are rejected", () => {
  assert.throws(() => allocate(0n, [9999n]), RangeError);
  assert.throws(() => allocate(MAX_PAYMENT + 1n, shares), RangeError);
  assert.throws(() => reconcile({ ...canonical, refunds: 41n }), RangeError);
  assert.throws(() => reconcile({ ...canonical, withdrawn: [43n, 0n, 0n, 0n] }), RangeError);
});
