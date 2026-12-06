import type { Metadata } from "next";
import { AppShell, EvidenceLink, paths } from "@/components/shared";
import { SettlementExplorer } from "@/components/settlement-explorer";
import { verifiedReceipts } from "@/web/settlement-receipts";
import { chain, vaultAddress } from "@/web/chain";
import deployment from "@/evidence/xlayer-deployment-verified.json";

export const metadata: Metadata = { title: "Live Settlements", description: "Confirmed payments, refunds and revenue settlements on X Layer." };

export default function LiveSettlements() {
  const live = chain.id === deployment.chainId && vaultAddress === deployment.contracts.vault.address;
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
    {live ? <SettlementExplorer receipts={verifiedReceipts} /> : <p className="notice">This page reads the verified mainnet deployment. <a href={paths.inspect}>Open the configured environment’s explorer</a>.</p>}
    <p className="evidence-bottom"><a href={paths.proof}>Inspect the processor and circuit</a> <span aria-hidden="true">·</span> <a href={paths.attacks}>Reproduce the security checks</a></p>
  </AppShell>;
}
