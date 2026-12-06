import type { Hash } from "viem";
import verification from "@/evidence/xlayer-mainnet-verification.json";

export type SettlementReceipts = {
  orderId: string;
  vault: Hash[];
  asset: { label: string; hash: Hash; block: string; timestamp: string }[];
};

// The verifier cross-checks both endpoints before this report is published.
export const verifiedReceipts: Record<string, SettlementReceipts> = Object.fromEntries(
  verification[0].verifiedCases.map(({ id, orderId, receipts }) => [id, {
    orderId,
    vault: receipts.filter((tx) => tx.target === "vault").map(({hash}) => hash as Hash),
    asset: receipts.filter((tx) => tx.target === "asset").map(({ label,hash,block,timestamp }) => ({
      label: label.endsWith(": approval") ? "Approve rUSD payment" : label,
      hash: hash as Hash, block, timestamp,
    })),
  }]),
);
