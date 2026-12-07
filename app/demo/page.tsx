import type { Metadata } from "next";
import { AppShell } from "@/components/shared";
import { SettlementReplay } from "@/components/settlement-replay";
import "./replay.css";

export const metadata: Metadata = {
  title: "Interactive Demo",
  description: "Replay verified Revora settlements and see how a refund remains funded after a payout.",
};

export default function DemoPage() {
  return <AppShell screen="demo" title="Interactive Demo" introduction="Step through verified X Layer mainnet receipts. This read-only replay uses unbacked demonstration rUSD and works without a wallet.">
    <SettlementReplay />
  </AppShell>;
}
