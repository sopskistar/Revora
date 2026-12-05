"use client";

import { useEffect, useState } from "react";
import { AppShell, EvidenceLink, Notice, money, orderLink, paths } from "./shared";
import { chain, client, listAgreements, mainnetExplorer, repository, statuses, vaultAddress } from "@/web/chain";
import { describeError } from "@/web/wallet";
import proof from "@/evidence/xlayer-tapeout-final-proof.json";
import deployment from "@/evidence/xlayer-deployment-verified.json";

export function PublicActivity({ settlementsOnly = false }: { settlementsOnly?: boolean } = {}) {
  const [before, setBefore] = useState<bigint>();
  const [revision, refresh] = useState(0);
  const [data, setData] = useState<Awaited<ReturnType<typeof listAgreements>>>();
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(!!vaultAddress);

  useEffect(() => {
    if (!vaultAddress) return;
    let active = true;
    void listAgreements(before).then((result) => {
      if (active) { setData(result); setError(""); }
    }).catch((cause) => {
      if (active) setError(describeError(cause));
    }).finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [before, revision]);

  function load(next?: bigint) {
    setLoading(true);
    setError("");
    if (next !== before) setData(undefined);
    setBefore(next);
    refresh(revision + 1);
  }

  const records = data?.records.filter(({ order }) => !settlementsOnly || order.status >= 2);
  return <section className="panel">
    <div className="panel-head"><h2>{settlementsOnly ? "Funded agreements" : "Published agreements"}</h2>
      {vaultAddress && <button type="button" className="button secondary" onClick={() => load(before)} disabled={loading}>Refresh agreements</button>}
    </div>
    {!vaultAddress ? <p>Agreement discovery starts when the settlement vault is deployed. <a href={paths.proof}>View current deployment evidence</a>.</p> : null}
    {loading && <p role="status">Reading agreements from the vault…</p>}
    {error && <Notice tone="error">Could not refresh the vault. {data ? "Showing the previous read. " : ""}{error}</Notice>}
    {data && <>
      <p className="meta">{data.total.toString()} published at block {data.blockNumber.toString()}. Publication alone does not indicate payment or customer adoption.</p>
      {records?.length ? <ol className="explorer-records">
        {records.map(({ id, order }) => <li key={id.toString()}>
          <a href={orderLink(paths.inspect, id)}>
            <span><strong>{order.terms.title}</strong><small>Agreement #{id.toString()} · {statuses[order.status]}{order.merchant.toLowerCase() === deployment.deployer.toLowerCase() && " · Project verification"}</small></span>
            <span>{money(order.terms.payment, data.asset)}<small>{order.status >= 2 ? "Payment received" : "Committed amount"}</small></span>
          </a>
        </li>)}
      </ol> : <p>{settlementsOnly ? "No funded agreements in this page of vault records." : "No agreements have been published on this vault."}</p>}
      {(before !== undefined || data.older !== undefined) && <div className="button-row">
        {before !== undefined && <button className="button secondary" onClick={() => load()} disabled={loading}>Newest agreements</button>}
        {data.older !== undefined && <button className="button secondary" onClick={() => load(data.older)} disabled={loading}>Older agreements</button>}
      </div>}
    </>}
  </section>;
}

export function ProtocolProof() {
  const [snapshot, setSnapshot] = useState<{ chainId: number; block: bigint; bytecode: boolean }>();
  const [status, setStatus] = useState("");
  const [pending, setPending] = useState(false);

  async function verifyNetwork() {
    setPending(true);
    setSnapshot(undefined);
    setStatus("");
    try {
      const [chainId, block] = await Promise.all([client.getChainId(), client.getBlockNumber({ cacheTime: 0 })]);
      if (chainId !== chain.id) throw new Error("The RPC returned an unexpected network.");
      const code = vaultAddress && await client.getCode({ address: vaultAddress, blockNumber: block });
      setSnapshot({ chainId, block, bytecode: !!code && code !== "0x" });
    } catch (cause) { setStatus(describeError(cause)); }
    finally { setPending(false); }
  }

  return <AppShell title="Protocol proof" screen="proof" introduction="Network reads, transaction records and test evidence, each with its source.">
    <div className="proof-layers">
      <section className="panel"><h2>Settlement deployment</h2><div>
        <dl className="detail-list">
          <div><dt>Configured network</dt><dd>{chain.name}</dd></div>
          <div><dt>Settlement vault</dt><dd>{vaultAddress ? <EvidenceLink kind="address" value={vaultAddress} /> : "Awaiting deployment"}</dd></div>
          <div><dt>Source verification</dt><dd>{chain.id === 31337 ? "Local fork build" : vaultAddress ? vaultAddress === deployment.contracts.vault.address ? <EvidenceLink kind="address" value={vaultAddress} label="Verified on OKLink" /> : "Check the deployed address in the explorer" : "Awaiting deployment"}</dd></div>
          <div><dt>{chain.id === 31337 ? "Fork settlement events" : "Public settlement writes"}</dt><dd>{vaultAddress ? <a href={paths.settlements}>Inspect settlements and receipts</a> : "No Revora mainnet writes recorded"}</dd></div>
        </dl>
        <button className="button secondary" onClick={verifyNetwork} disabled={pending}>{pending ? "Checking network…" : "Check configured RPC"}</button>
        {snapshot && <Notice tone="success">Chain {snapshot.chainId} reported block {snapshot.block.toString()}.{vaultAddress && (snapshot.bytecode ? " Vault bytecode found." : " No bytecode found at the configured vault address.")}</Notice>}
        {status && <Notice tone="error">{status}</Notice>}
      </div></section>
      <section className="panel"><h2>TapeOut computation</h2><div>
        <p>Input bit 0 is the participant limit. Bit 1 is reserve coverage. The circuit returns 1 only when both checks pass. The vault enforces both limits in Solidity and requires the circuit response during withdrawal.</p>
        <dl className="detail-list">
          <div><dt>Processor</dt><dd className="break"><a href={`${mainnetExplorer}/address/${proof.processor}`}>{proof.processor}</a></dd></div>
          <div><dt>Circuit ID</dt><dd>{proof.circuitId}</dd></div>
          <div><dt>Mainnet read block</dt><dd>{proof.block.toLocaleString("en-US")}</dd></div>
        </dl>
        <table className="ledger-table"><thead><tr><th scope="col">Input</th><th scope="col">Output</th></tr></thead><tbody>
          {proof.vectors.map(({ input, output }) => <tr key={input}><th scope="row"><code>{input}</code></th><td><code>{output}</code></td></tr>)}
        </tbody></table>
        <p><a href={`${repository}/blob/main/evidence/xlayer-tapeout-final-proof.json`}>Inspect the pinned RPC evidence</a></p>
      </div></section>
      <section className="panel"><h2>Verification limits</h2><div>
        <p>Accounting, fuzz and invariant tests run locally. The documented end-to-end settlement used an isolated X Layer fork and the real upstream processor. Fork receipts are technical evidence only. The MVP has no independent audit.</p>
        <div className="button-row"><a href={`${repository}/blob/main/TEST-EVIDENCE.md`}>Test evidence</a><a href={`${repository}/blob/main/SECURITY.md`}>Security disclosures</a><a href={paths.developers}>Reproduce the checks</a></div>
      </div></section>
    </div>
  </AppShell>;
}
