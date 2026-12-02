export const BASIS = 10_000n;
export const MAX_PAYMENT = (1n << 64n) - 1n;

/**
 * Allocate the first amount units of the same highest-averages sequence.
 * Ties go to the participant with the lower committed index.
 */
export function allocate(amount, shares) {
  if (
    typeof amount !== "bigint" || amount < 0n || amount > MAX_PAYMENT ||
    shares.length < 1 || shares.length > 4 ||
    shares.some((share) => typeof share !== "bigint" || share <= 0n || share > BASIS) ||
    shares.reduce((total, share) => total + share, 0n) !== BASIS
  ) {
    throw new RangeError("Invalid amount or allocation");
  }

  const amounts = shares.map((share) => amount * share / BASIS);
  let remaining = amount - amounts.reduce((total, value) => total + value, 0n);
  while (remaining > 0n) {
    let winner = 0;
    for (let i = 1; i < shares.length; i++) {
      if (shares[i] * (amounts[winner] + 1n) > shares[winner] * (amounts[i] + 1n)) {
        winner = i;
      }
    }
    amounts[winner]++;
    remaining--;
  }
  return amounts;
}

/** Calculate current balances from cumulative history for a single funded order. */
export function reconcile({ payment, cap, refunds, withdrawn, shares, protectionOpen }) {
  if (
    [payment, cap, refunds].some((value) => typeof value !== "bigint") ||
    payment <= 0n || cap < 0n || cap > payment || refunds < 0n || refunds > cap ||
    withdrawn.length !== shares.length ||
    withdrawn.some((value) => typeof value !== "bigint" || value < 0n)
  ) {
    throw new RangeError("Invalid settlement history");
  }

  const original = allocate(payment, shares);
  const adjusted = allocate(payment - refunds, shares);
  const limit = protectionOpen ? allocate(payment - cap, shares) : adjusted;
  const available = limit.map((amount, i) => {
    if (withdrawn[i] > amount) throw new RangeError("Withdrawal exceeds entitlement");
    return amount - withdrawn[i];
  });
  const reserved = adjusted.map((amount, i) => amount - limit[i]);
  const obligation = protectionOpen ? cap - refunds : 0n;
  const vault = payment - refunds - withdrawn.reduce((total, value) => total + value, 0n);
  return { original, adjusted, available, reserved, obligation, vault };
}

export function withdrawalFlags(amount, allowance, vault, obligation) {
  if ([amount, allowance, vault, obligation].some((value) => typeof value !== "bigint" || value < 0n)) {
    throw new RangeError("Invalid withdrawal inputs");
  }
  const withinEntitlement = amount > 0n && amount <= allowance;
  const reserveCovered = amount <= vault && vault - amount >= obligation;
  return Number(withinEntitlement) | (Number(reserveCovered) << 1);
}
