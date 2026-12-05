import type { Metadata } from "next";
import { AppShell, EvidenceLink, paths } from "@/components/shared";
import { SettlementExplorer } from "@/components/settlement-explorer";
import type { Hash } from "viem";
import checkpoint from "@/evidence/xlayer-mainnet-settlement.json";
import { chain, vaultAddress } from "@/web/chain";
import deployment from "@/evidence/xlayer-deployment-verified.json";

export const metadata: Metadata = { title: "Live Settlements", description: "Confirmed payments, refunds and revenue settlements on X Layer." };

export default function LiveSettlements() {
  const live = chain.id === deployment.chainId && vaultAddress === deployment.contracts.vault.address;
  const receipts: Record<string, { vault:Hash[]; asset:{ label:string; hash:Hash; block:string }[] }> = {};
  const transactions: Record<string, { status?:string; hash?:string; block?:string }> = checkpoint.transactions;
  for (const [label, tx] of Object.entries(transactions)) {
    if (tx.status !== "success" || !tx.hash || !tx.block || label.startsWith("Deploy ") || label.endsWith(" gas")) continue;
    const extra = /^Settlement (\d+): (.+)$/.exec(label);
    const id = extra?.[1] ?? "02";
    const record = receipts[id] ??= { vault:[], asset:[] };
    if (label === "Claim demonstration rUSD" || label === "Approve payment" || extra?.[2] === "approval") {
      record.asset.push({ label:extra ? "Approve rUSD payment" : label, hash:tx.hash as Hash, block:tx.block });
    } else record.vault.push(tx.hash as Hash);
  }
  return <AppShell screen="settlements" title="Live Settlements" introduction="Follow payments, refunds and participant withdrawals from the confirmed records of Revora’s X Layer vault.">
    {live && <section className="evidence-plate" aria-labelledby="live-vault-heading">
      <div><p className="evidence-kicker">X Layer mainnet · chain 196</p><h2 id="live-vault-heading">Source-verified vault</h2>
        <p>rUSD is an unbacked demonstration asset. These genuine mainnet transactions verify the protocol. They represent no customer revenue.</p></div>
      <div className="evidence-provenance">
        <EvidenceLink kind="address" value={deployment.contracts.vault.address} label="Vault source in explorer" />
        <EvidenceLink kind="tx" value={deployment.contracts.vault.transaction} label="Vault deployment receipt" />
        <EvidenceLink kind="tx" value={deployment.contracts.asset.transaction} label="rUSD deployment receipt" />
      </div>
    </section>}
    {live ? <SettlementExplorer receipts={receipts} /> : <p className="notice">This page reads the verified mainnet deployment. <a href={paths.inspect}>Open the configured environment’s explorer</a>.</p>}
    <p className="evidence-bottom"><a href={paths.proof}>Inspect the processor and circuit</a> <span aria-hidden="true">·</span> <a href={paths.attacks}>Reproduce the security checks</a></p>
  </AppShell>;
}
