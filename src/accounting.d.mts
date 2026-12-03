export const BASIS: bigint;
export const MAX_PAYMENT: bigint;
export function allocate(amount: bigint, shares: readonly bigint[]): bigint[];
export function reconcile(input: {
  payment: bigint;
  cap: bigint;
  refunds: bigint;
  withdrawn: readonly bigint[];
  shares: readonly bigint[];
  protectionOpen: boolean;
}): {
  original: bigint[];
  adjusted: bigint[];
  available: bigint[];
  reserved: bigint[];
  obligation: bigint;
  vault: bigint;
};
export function withdrawalFlags(amount: bigint, allowance: bigint, vault: bigint, obligation: bigint): number;
