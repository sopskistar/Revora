"use client";

import { useEffect, useState } from "react";
import type { SettlementReceipts } from "@/web/settlement-receipts";
import { EventHistory, Ledger } from "@/components/inspector";
import { EvidenceLink, Notice, money, orderLink, paths } from "@/components/shared";
import { chain, client, loadOrder, statuses, time, vaultAddress, type OrderData } from "@/web/chain";
import { vaultAbi } from "@/web/abi";
import { describeError } from "@/web/wallet";
import definitions from "@/src/settlement-scenarios.json";
import { settlementReference } from "@/src/settlement-references.mjs";
import deployment from "@/evidence/xlayer-deployment-verified.json";

type RecordData = { definition:typeof definitions[number]; data:OrderData };
type ReceiptIndex = Record<string, SettlementReceipts>;

export function SettlementExplorer({ receipts }: { receipts: ReceiptIndex }) {
  const [rows, setRows] = useState<RecordData[]>();
  const [revision, setRevision] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  useEffect(() => {
    let active = true;
    async function read() {
      if (!vaultAddress || await client.getChainId() !== deployment.chainId) throw new Error("The RPC did not return the verified X Layer network.");
      const address = vaultAddress;
      const indexed = await Promise.all(definitions.map(async (definition) => ({
        definition,
        id: await client.readContract({ address, abi:vaultAbi, functionName:"orderForReference", args:[deployment.deployer as `0x${string}`, settlementReference(definition.id)] }),
      })));
      const records = await Promise.all(indexed.filter(({ id }) => id > 0n).map(async ({ definition, id }) => ({
        definition, data: await loadOrder(id),
      })));
      if (active) setRows(records);
    }
    void read().catch((cause) => { if (active) setError(describeError(cause)); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [revision]);

  useEffect(() => {
    if (!rows?.length || revision !== 0) return;
    const fragment = window.location.hash.slice(1);
    if (/^settlement-0[1-5]$/.test(fragment)) document.getElementById(fragment)?.scrollIntoView();
  }, [rows, revision]);

  return <section className="stack" aria-labelledby="settlement-explorer-heading">
    <div className="panel-head"><h2 id="settlement-explorer-heading">Settlement Explorer</h2>
      <button className="button secondary" disabled={loading} onClick={() => { setLoading(true); setError(""); setRevision((value) => value+1); }}>Refresh settlements</button>
    </div>
    {loading && <p role="status">Reading confirmed X Layer agreements…</p>}
    {error && <Notice tone="error">Could not refresh settlement records. {rows ? "Showing the previous read. " : ""}{error}</Notice>}
    {rows?.length === 0 && <p>No protocol-verification agreements have been confirmed on this vault.</p>}
    {rows?.map(({ definition, data }) => <Settlement key={`${data.id}:${revision}`} definition={definition} data={data} receipts={receipts[definition.id]} />)}
  </section>;
}

function Settlement({ definition, data, receipts }: RecordData & { receipts?: ReceiptIndex[string] }) {
  const [open, setOpen] = useState(false);
  const { order, balances } = data;
  const funded = order.status >= 2;
  return <article className="panel stack settlement-record" id={`settlement-${definition.id}`}>
    <header className="panel-head"><div><p className="meta">Settlement {definition.id} · On-chain agreement #{data.id.toString()} · {chain.name}</p>
      <h2>{definition.title}</h2></div><span className="state">{statuses[order.status]}</span></header>
    <p>{definition.description}</p>
    <dl className="summary-grid">
      <div><dt>{funded ? "Original payment" : "Committed amount"}</dt><dd>{money(order.terms.payment,data)}</dd></div>
      <div><dt>Confirmed refunds</dt><dd>{money(order.refunded,data)}</dd></div>
      <div><dt>Verified payouts</dt><dd>{money(order.withdrawn,data)}</dd></div>
      <div><dt>Remaining reserve</dt><dd>{funded ? money(balances.obligation,data) : "Awaiting funding"}</dd></div>
    </dl>
    {funded && <p><strong>On-chain reconciliation</strong> {money(order.terms.payment,data)} = {money(order.refunded,data)} refunded + {money(order.withdrawn,data)} paid + {money(balances.vault,data)} in the vault.</p>}
    <a href={orderLink(paths.inspect,data.id)}>Open agreement #{data.id.toString()} in the inspector</a>
    <details onToggle={(event) => setOpen(event.currentTarget.open)}>
      <summary>Verified transactions and beneficiary entitlements</summary>
      {open && <div className="stack">
        <Ledger data={data} title="Beneficiary entitlements" />
        <EventHistory data={data} knownHashes={receipts?.orderId === data.id.toString() ? receipts.vault : undefined} detailed />
        {!!receipts?.asset.length && <section className="panel"><h2>Asset transactions</h2><ul className="timeline">
          {receipts.asset.map(({label,hash,block,timestamp}) => <li key={hash}><span>{label}</span><div className="timeline-link break"><span className="meta">Block {block} · {time(BigInt(timestamp))}</span><EvidenceLink kind="tx" value={hash} label={hash} /></div></li>)}
        </ul></section>}
        {order.withdrawn > 0n && <p><strong>TapeOut authorization</strong> Withdrawals record the result from <EvidenceLink kind="address" value={data.processor} label="Cerebr circuit 1" />.</p>}
      </div>}
    </details>
  </article>;
}
