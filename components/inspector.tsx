"use client";

import { useEffect, useState } from "react";
import { isAddress, type Address, type Hash } from "viem";
import {
  chain, circuitId, client, loadHistory, mainnetProcessor, mainnetExplorer, repository, short, time, vaultAddress,
  type OrderData, type OrderHistory,
} from "@/web/chain";
import { vaultAbi } from "@/web/abi";
import { describeError, useWallet } from "@/web/wallet";
import {
  AppShell, EvidenceLink, NoVault, Notice, OrderSearch, OrderSummary, money,
  orderLink, paths, useOrder,
} from "./shared";
import { LiveSolvency } from "./solvency";
import { WithdrawalForm } from "./workflows";
import { PublicActivity } from "./protocol";

const eventNames = {
  AgreementCreated: "Agreement published", OrderFunded: "Payment funded",
  RefundRequested: "Refund requested", RefundRequestResolved: "Request resolved",
  Refunded: "Refund paid", Withdrawal: "Earnings withdrawn",
  ProtectionClosed: "Protection closed", Settled: "Settlement finalized",
} as const;

export function EventHistory({ data, knownHashes, detailed = false }: { data: OrderData; knownHashes?: readonly `0x${string}`[]; detailed?: boolean }) {
  const [events, setEvents] = useState<OrderHistory>();
  const [older, setOlder] = useState<bigint>();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [retry, setRetry] = useState(0);
  const [context, setContext] = useState<Record<string, { timestamp?: bigint; reserve?: bigint; vault?: bigint; adjusted?: readonly bigint[] }>>({});
  useEffect(() => {
    let active = true;
    setEvents(undefined);
    setOlder(undefined);
    setError("");
    void loadHistory(data.id, data.latest.number, knownHashes).then((history) => {
      if (active) { setEvents(history.events); setOlder(history.older); }
    }).catch((cause) => { if (active) setError(describeError(cause)); });
    return () => { active = false; };
  }, [data.id, data.latest.number, knownHashes, retry]);

  useEffect(() => {
    if (!detailed || !events?.length || !vaultAddress) return;
    const account = vaultAddress;
    let active = true;
    const blocks = new Map<bigint, boolean>();
    for (const event of events) {
      if (event.blockNumber === null) continue;
      blocks.set(event.blockNumber, blocks.get(event.blockNumber) || event.eventName === "Refunded" || event.eventName === "Withdrawal");
    }
    void Promise.all([...blocks].map(async ([blockNumber, withBalances]) => {
      const [block, balances] = await Promise.allSettled([client.getBlock({ blockNumber }), withBalances
        ? client.readContract({ address:account, abi:vaultAbi, functionName:"getBalances", args:[data.id], blockNumber }) : undefined]);
      return [blockNumber.toString(), { timestamp:block.status === "fulfilled" ? block.value.timestamp : undefined,
        reserve:balances.status === "fulfilled" ? balances.value?.obligation : undefined,
        vault:balances.status === "fulfilled" ? balances.value?.vault : undefined,
        adjusted:balances.status === "fulfilled" ? balances.value?.adjusted : undefined }] as const;
    })).then((rows) => { if (active) setContext(Object.fromEntries(rows)); });
    return () => { active = false; };
  }, [events, data.id, detailed]);

  async function loadOlder() {
    if (older === undefined) return;
    setBusy(true);
    setError("");
    try {
      const history = await loadHistory(data.id, older);
      setEvents((previous) => {
        const known = new Set(previous?.map((event) => `${event.transactionHash}:${event.logIndex}`));
        return [...previous ?? [], ...history.events.filter((event) => !known.has(`${event.transactionHash}:${event.logIndex}`))]
          .sort((a, b) => a.blockNumber === b.blockNumber ? Number(b.logIndex) - Number(a.logIndex) : (a.blockNumber ?? 0n) > (b.blockNumber ?? 0n) ? -1 : 1);
      });
      setOlder(history.older);
    } catch (cause) { setError(describeError(cause)); }
    finally { setBusy(false); }
  }
  return <section className="panel">
    <h2>{detailed ? "Settlement history" : "Settlement timeline"}</h2>
    {error && <><Notice tone="error">Could not retrieve event history. {error}</Notice>
      {!events && <button className="button secondary" onClick={() => setRetry((value) => value + 1)}>Retry history</button>}</>}
    {!events && !error ? <p role="status">Reading transaction history…</p> : !events?.length ? <p>No events in the selected block range.</p> :
        <ol className="timeline">{events.map((event) => { const at = context[String(event.blockNumber)]; return <li key={`${event.transactionHash}-${event.logIndex}`}>
          <div><strong>{eventNames[event.eventName]}</strong>
            {"amount" in event.args && <span> {money(event.args.amount, data)}</span>}
            {event.eventName === "Withdrawal" && <p className="meta">TapeOut input 0x0{event.args.circuitInput} and output 0x0{event.args.circuitOutput}</p>}
            {(event.eventName === "Refunded" || event.eventName === "Withdrawal") && at?.reserve !== undefined && at.vault !== undefined && <p className="meta">Reserve after this block {money(at.reserve, data)} · Vault balance {money(at.vault, data)}</p>}
            {event.eventName === "Refunded" && at?.adjusted && <p className="meta">Adjusted entitlements {at.adjusted.slice(0,data.order.terms.count).map((value) => money(value,data)).join(" · ")}</p>}
          </div>
          <div className="timeline-link break"><span className="meta">Block {event.blockNumber?.toString()}{at?.timestamp !== undefined && ` · ${time(at.timestamp)}`}</span>{event.transactionHash && <EvidenceLink kind="tx" value={event.transactionHash} label={detailed ? event.transactionHash : undefined} />}</div>
        </li>; })}</ol>}
    {older !== undefined && <button className="button secondary" onClick={loadOlder} disabled={busy}>{busy ? "Reading older blocks…" : "Load older blocks"}</button>}
  </section>;
}

export function Ledger({ data, title = "Participant ledger" }: { data: OrderData; title?: string }) {
  const { balances, order } = data;
  return <section className="panel"><h2>{title}</h2>
    <div className="table-scroll" role="region" aria-label={title} tabIndex={0}>
      <table className="ledger-table"><thead><tr>
        <th scope="col">Wallet</th><th scope="col">Share</th><th scope="col">Original</th><th scope="col">Adjusted</th>
        <th scope="col">Reserved</th><th scope="col">Available</th><th scope="col">Withdrawn</th>
      </tr></thead><tbody>{order.terms.participants.slice(0, order.terms.count).map((address, index) =>
        <tr key={address}><th scope="row"><EvidenceLink kind="address" value={address} /></th>
          <td>{order.terms.shares[index] / 100}%</td><td>{money(balances.original[index], data)}</td>
          <td>{order.status >= 2 ? money(balances.adjusted[index], data) : "Pending"}</td>
          <td>{money(balances.reserved[index], data)}</td><td>{money(balances.available[index], data)}</td><td>{money(order.paid[index], data)}</td>
        </tr>
      )}</tbody></table>
    </div>
  </section>;
}

function Evidence({ data }: { data: OrderData }) {
  return <section className="panel">
    <h2>Policy and circuit evidence</h2>
    <dl className="detail-list">
      <div><dt>Policy commitment</dt><dd className="break"><code>{data.order.policy}</code></dd></div>
      <div><dt>Policy version</dt><dd>1</dd></div>
      <div><dt>Merchant</dt><dd><EvidenceLink kind="address" value={data.order.merchant} /></dd></div>
      <div><dt>Buyer</dt><dd><EvidenceLink kind="address" value={data.order.terms.buyer} /></dd></div>
      <div><dt>Checkout deadline</dt><dd>{time(data.order.terms.fundBy)}</dd></div>
      <div><dt>Refund deadline</dt><dd>{time(data.order.terms.refundBy)}</dd></div>
      {vaultAddress && <div><dt>Settlement vault</dt><dd><EvidenceLink kind="address" value={vaultAddress} /></dd></div>}
      <div><dt>Payment asset</dt><dd><EvidenceLink kind="address" value={data.asset} /></dd></div>
      <div><dt>TapeOut processor</dt><dd><EvidenceLink kind="address" value={data.processor} /></dd></div>
      <div><dt>Circuit ID</dt><dd>{circuitId.toString()}</dd></div>
    </dl>
    <p>Merchant approval is required. A timely unresolved request keeps protection open. Once closed, remaining adjusted entitlements become available.</p>
    <a href="/developers/#tapeout">Reproduce the mainnet circuit proof</a>
  </section>;
}

export function Inspector({ knownHistory }: { knownHistory?: Record<string, Hash[]> } = {}) {
  const state = useOrder();
  const wallet = useWallet();
  const [selected, setSelected] = useState<Address>();
  const data = state.item;
  const participant = selected ?? data?.order.terms.participants[0];
  return <AppShell screen="inspect" title="Settlement inspector" introduction="Reconcile the buyer’s payment, refund reserve and participant withdrawals from the vault.">
    <NoVault />
    <div className="explorer-tools"><OrderSearch route={paths.inspect} initial={state.id?.toString()} />
      {data && <button className="button secondary" onClick={state.refresh}>Refresh onchain state</button>}</div>
    {state.error && <Notice tone="error">{state.error}</Notice>}
    {data ? <div className="stack">
      <OrderSummary data={data} /><LiveSolvency data={data} /><Ledger data={data} />
      <div className="work-grid">
        <div className="stack"><EventHistory key={`${data.id}:${data.latest.number}`} data={data} knownHashes={knownHistory?.[data.id.toString()]} /><Evidence data={data} /></div>
        <div className="stack">
          {participant && <>
            <label className="panel">Participant to evaluate
              <select value={participant} onChange={(event) => {
                if (isAddress(event.target.value)) setSelected(event.target.value);
              }}>
                {data.order.terms.participants.slice(0, data.order.terms.count).map((address) =>
                  <option key={address} value={address}>{short(address)}</option>)}
              </select>
            </label>
            <WithdrawalForm key={participant} data={data} address={participant} wallet={wallet} refresh={state.refresh} readOnly />
          </>}
          <a href={orderLink(paths.checkout, data.id)}>Open buyer receipt</a>
        </div>
      </div>
    </div> : state.id && !state.error ? <p role="status">Reading settlement…</p> : <PublicActivity />}
  </AppShell>;
}

export function Developers() {
  return <AppShell screen="developers" title="Integration guide" introduction="Create a committed order, then read and verify its settlement from the vault.">
    <div className="stack docs">
      <section className="panel" id="tapeout">
        <h2>Reproduce the TapeOut proof</h2>
        <p>On X Layer mainnet, Cerebr circuit #1 evaluates whether the participant limit and reserve coverage both hold.</p>
        <dl className="detail-list">
          <div><dt>Processor</dt><dd className="break"><a href={`${mainnetExplorer}/address/${mainnetProcessor}`}>{mainnetProcessor}</a></dd></div>
          <div><dt>Pinned block</dt><dd>77,482,567</dd></div>
          <div><dt>Circuit ID</dt><dd>1</dd></div>
          <div><dt>Standalone estimate</dt><dd>51,183 gas</dd></div>
        </dl>
        <pre><code>python3 scripts/tapeout-proof.py{"\n"}python3 scripts/tapeout-proof.py --rpc https://xlayerrpc.okx.com</code></pre>
        <p>Inputs 0x00, 0x01, 0x02 and 0x03 return 0x00, 0x00, 0x00 and 0x01. This proof used read-only calls at a fixed block.</p>
      </section>
      <section className="panel">
        <h2>Settle a digital order</h2>
        <ol className="docs-steps">
          <li>Merchant calls <code>createAgreement(terms, referenceId)</code> with a unique reference and validates the emitted order ID.</li>
          <li>Buyer approves the committed token amount to the vault and calls <code>fund(orderId, payment)</code>.</li>
          <li>Read <code>getOrder(orderId)</code> and <code>getBalances(orderId)</code> at one block. Use the order version on later mutations.</li>
          <li>Buyer may call <code>requestRefund</code>. Merchant calls <code>refund(orderId, amount, refundId, version)</code> to authorize and pay the buyer.</li>
          <li>Read <code>previewWithdrawal(orderId, participant, amount)</code>. A participating wallet calls <code>withdraw</code> with the returned version and amount.</li>
          <li>After valid closure, release adjusted participant earnings. Anyone can call <code>settle</code> once protection is closed and the order vault balance is zero.</li>
        </ol>
        <p>Current app network: {chain.name}.</p>
        <div className="button-row">
          <a href={`${repository}/blob/main/web/abi.ts`}>Contract ABI</a>
          <a href={`${repository}/blob/main/contracts/RevoraVault.sol`}>Events and custom errors</a>
          <a href={`${repository}/blob/main/DEPLOYMENT.md`}>Deployment and verification</a>
        </div>
        <p>Build the transaction from the exact minor-unit amount. Simulate first, then wait for a successful receipt and verify its order event. On a stale version error, reload the agreement and request fresh approval.</p>
        <pre><code>{`const order = await publicClient.readContract({
  address: vault, abi: vaultAbi,
  functionName: "getOrder", args: [orderId]
});
// Use order.version for refund and withdrawal.
// A published agreement has status 1 before funding.`}</code></pre>
      </section>
    </div>
  </AppShell>;
}
