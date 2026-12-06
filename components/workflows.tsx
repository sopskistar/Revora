"use client";

import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import { getAddress, isAddress, parseEventLogs, toHex, zeroAddress, zeroHash } from "viem";
import { assetAbi, vaultAbi } from "@/web/abi";
import {
  amount, chain, client, equalAddress, getAsset, short, time, vaultAddress,
  type OrderData,
} from "@/web/chain";
import { describeError, useWallet } from "@/web/wallet";
import { allocate } from "@/src/accounting.mjs";
import {
  AppShell, CopyLink, NoVault, Notice, OrderSearch, OrderSummary, PendingClaims,
  money, orderLink, paths, useOrder, type Wallet,
} from "./shared";
import { LiveSolvency } from "./solvency";
import { ConfirmedReceipts } from "./receipts";

const reference = () => toHex(crypto.getRandomValues(new Uint8Array(32)));
const isoLocal = (date: Date) => new Date(date.getTime() - date.getTimezoneOffset() * 60_000).toISOString().slice(0, 16);
const fieldTime = (text: string) => {
  const milliseconds = new Date(text).getTime();
  if (!Number.isFinite(milliseconds)) throw new Error("Enter valid checkout and refund deadlines.");
  return BigInt(Math.floor(milliseconds / 1000));
};
const enabled = (wallet: Wallet) => !!wallet.account && wallet.correctNetwork && !wallet.pending && !!vaultAddress;

function Action({ wallet, children, onClick }: { wallet: Wallet; children: ReactNode; onClick: () => void }) {
  return <button className="button" disabled={!enabled(wallet)} onClick={onClick}>{children}</button>;
}

function OrderList({ wallet, role }: { wallet: Wallet; role: "workspace" | "participants" }) {
  const [offset, setOffset] = useState(0n);
  const [list, setList] = useState<{ ids: readonly bigint[]; total: bigint }>();
  const [error, setError] = useState("");
  useEffect(() => {
    if (!wallet.account || !vaultAddress) return;
    let active = true;
    const address = wallet.account;
    void client.readContract({
      address: vaultAddress, abi: vaultAbi, functionName: "ordersFor",
      args: [address, role === "workspace", offset],
    }).then(([ids, total]) => {
      if (active) { setList({ ids, total }); setError(""); }
    }).catch((cause) => { if (active) setError(describeError(cause)); });
    return () => { active = false; };
  }, [wallet.account, wallet.hash, role, offset]);

  return <section className="panel">
    <h2>{role === "workspace" ? "Your agreements" : "Your entitlements"}</h2>
    {!wallet.account ? <p>Connect your wallet to find your orders.</p> :
      !vaultAddress ? <p>Configure a vault to discover orders.</p> :
      error ? <Notice tone="error">{error}</Notice> :
      !list ? <p role="status">Loading orders…</p> : list.ids.length ? <>
        <ul className="order-list">{list.ids.map((id) => <li key={id.toString()}>
          <a href={orderLink(paths[role], id)}>Order #{id.toString()}<span>Open</span></a>
        </li>)}</ul>
        <div className="button-row">
          {offset > 0n && <button className="button secondary" onClick={() => setOffset(offset - 25n)}>Previous</button>}
          {offset + 25n < list.total && <button className="button secondary" onClick={() => setOffset(offset + 25n)}>Next</button>}
        </div>
      </> : <p>No orders for this wallet.</p>}
    <OrderSearch route={paths[role]} />
  </section>;
}

function Builder({ wallet }: { wallet: Wallet }) {
  const [assetInfo, setAssetInfo] = useState({ symbol: "rUSD", decimals: 6 });
  const [assetError, setAssetError] = useState("");
  const [assetReady, setAssetReady] = useState(false);
  const [title, setTitle] = useState("");
  const [buyer, setBuyer] = useState("");
  const [payment, setPayment] = useState("");
  const [cap, setCap] = useState("");
  const [fundBy, setFundBy] = useState("");
  const [refundBy, setRefundBy] = useState("");
  const [rows, setRows] = useState([{ address: "", share: "100" }]);
  const [error, setError] = useState("");
  const [created, setCreated] = useState<bigint>();

  useEffect(() => {
    const now = Date.now();
    setFundBy(isoLocal(new Date(now + 86_400_000)));
    setRefundBy(isoLocal(new Date(now + 7 * 86_400_000)));
    if (!vaultAddress) return;
    void getAsset().then((asset) => { setAssetInfo(asset); setAssetReady(true); })
      .catch((cause) => setAssetError(describeError(cause)));
  }, []);

  function financials() {
    const total = amount(payment, assetInfo.decimals);
    const maximum = amount(cap, assetInfo.decimals);
    const shares = rows.map((row) => amount(row.share, 2));
    if (total === 0n || maximum > total) throw new Error("Payment must be positive and the cap must not exceed it.");
    const safe = allocate(total - maximum, shares);
    return { total, maximum, shares, safe };
  }

  let preview: ReturnType<typeof financials> | undefined;
  try { preview = financials(); } catch {}

  async function publish(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    try {
      const { total, maximum, shares } = financials();
      if (!isAddress(buyer) || equalAddress(buyer, zeroAddress) || equalAddress(buyer, vaultAddress)) {
        throw new Error("Enter a valid buyer wallet address.");
      }
      const addresses = rows.map(({ address }) => {
        if (!isAddress(address) || equalAddress(address, zeroAddress) || equalAddress(address, vaultAddress)) {
          throw new Error("Each participant needs a valid wallet address.");
        }
        return getAddress(address);
      });
      if (new Set(addresses).size !== addresses.length) throw new Error("Participant wallets must be distinct.");
      const funding = fieldTime(fundBy);
      const refunds = fieldTime(refundBy);
      if (funding <= BigInt(Math.floor(Date.now() / 1000)) || refunds < funding) {
        throw new Error("Use a future checkout deadline and a refund deadline at or after checkout.");
      }
      const name = title.trim();
      if (!name || new TextEncoder().encode(name).length > 96) throw new Error("Enter a title of up to 96 UTF-8 bytes.");
      const participants = [...addresses, zeroAddress, zeroAddress, zeroAddress].slice(0, 4) as [typeof zeroAddress, typeof zeroAddress, typeof zeroAddress, typeof zeroAddress];
      const bps = [...shares.map(Number), 0, 0, 0].slice(0, 4) as [number, number, number, number];
      const receipt = await wallet.send("Publish agreement", {
        fn: "createAgreement", args: [{
          buyer: getAddress(buyer), payment: total, cap: maximum, fundBy: funding, refundBy: refunds,
          count: rows.length, participants, shares: bps, title: name,
        }, reference()],
      });
      if (receipt) {
        const [creation] = parseEventLogs({ abi: vaultAbi, logs: receipt.logs, eventName: "AgreementCreated" });
        if (!creation) throw new Error("Transaction confirmed but no agreement event was returned. Open your agreement list.");
        setCreated(creation.args.orderId);
      }
    } catch (cause) { setError(describeError(cause)); }
  }

  function updateRow(index: number, field: "address" | "share", value: string) {
    setRows(rows.map((row, i) => i === index ? { ...row, [field]: value } : row));
  }

  return <div className="work-grid builder-layout"><section className="panel">
    <h2>Create agreement</h2>
    {created && <Notice tone="success">Agreement #{created.toString()} published.
      <CopyLink route={paths.checkout} id={created} label="Open buyer checkout" />
    </Notice>}
    {error && <Notice tone="error">{error}</Notice>}
    {assetError && <Notice tone="error">{assetError}</Notice>}
    <form className="builder-form" onSubmit={publish}>
      <label>Product title<input value={title} onChange={(e) => setTitle(e.target.value)} required maxLength={96} placeholder="Digital creator kit" /></label>
      <label>Buyer wallet<input value={buyer} onChange={(e) => setBuyer(e.target.value)} required placeholder="0x…" spellCheck={false} /></label>
      <div className="form-pair">
        <label>Payment ({assetInfo.symbol})<input value={payment} onChange={(e) => setPayment(e.target.value)} inputMode="decimal" required /></label>
        <label>Maximum refund ({assetInfo.symbol})<input value={cap} onChange={(e) => setCap(e.target.value)} inputMode="decimal" required /></label>
      </div>
      <div className="form-pair">
        <label>Checkout deadline<input value={fundBy} onChange={(e) => setFundBy(e.target.value)} type="datetime-local" required /></label>
        <label>Refund deadline<input value={refundBy} onChange={(e) => setRefundBy(e.target.value)} type="datetime-local" required /></label>
      </div>
      <fieldset>
        <legend>Revenue participants</legend>
        <p>Use up to four unique wallets. Shares must total 100%. Deadlines above use your local time.</p>
        {rows.map((row, index) => <div className="participant-form" key={index}>
          <label>Wallet {index + 1}<input required value={row.address} onChange={(e) => updateRow(index, "address", e.target.value)} placeholder="0x…" spellCheck={false} /></label>
          <label>Share (%)<input required value={row.share} onChange={(e) => updateRow(index, "share", e.target.value)} inputMode="decimal" /></label>
          {rows.length > 1 && <button type="button" className="button ghost" aria-label={`Remove participant ${index + 1}`} onClick={() => setRows(rows.filter((_, i) => i !== index))}>Remove</button>}
        </div>)}
        <div className="button-row">
          <button type="button" className="button secondary" disabled={rows.length === 4} onClick={() => setRows([...rows, { address: "", share: "" }])}>Add participant</button>
          {wallet.account && !rows[0].address && <button type="button" className="button ghost" onClick={() => updateRow(0, "address", wallet.account!)}>Use my wallet</button>}
        </div>
      </fieldset>
      <button className="button" type="submit" disabled={!enabled(wallet) || !assetReady || !preview}>Publish agreement</button>
    </form>
  </section>
  <div className="stack">
    <section className="panel builder-financials" aria-labelledby="builder-financials-title">
      <h2 id="builder-financials-title">Agreement preview</h2>
      {preview ? <div className="builder-preview" aria-live="polite">
        <dl><div><dt>Protected reserve</dt><dd>{money(preview.maximum, assetInfo)}</dd></div>
          <div><dt>Safely withdrawable</dt><dd>{money(preview.total - preview.maximum, assetInfo)}</dd></div></dl>
        <ul aria-label="Withdrawable by beneficiary">{preview.safe.map((value, index) => <li key={index}>Participant {index + 1}<strong>{money(value, assetInfo)}</strong></li>)}</ul>
      </div> : <p className="meta">Enter a valid total, cap and 100% split to see the reserve preview.</p>}
    </section>
    <OrderList wallet={wallet} role="workspace" />
  </div></div>;
}

function OrderActions({ data, wallet, refresh }: { data: OrderData; wallet: Wallet; refresh: () => void }) {
  const [raw, setRaw] = useState("");
  const [error, setError] = useState("");
  const { id, order, balances, latest } = data;
  const merchant = equalAddress(wallet.account, order.merchant);
  const pending = order.requestId !== zeroHash;
  const expired = latest.timestamp >= order.terms.refundBy;
  const mayRefund = order.status === 2 && merchant && (pending || !expired) && balances.obligation > 0n;
  const mayClose = order.status === 2 && !pending && (expired || balances.obligation === 0n);
  const maySettle = order.status === 3 && balances.vault === 0n;
  let preview: { value: bigint; adjusted: bigint[] } | undefined;
  if (mayRefund && raw) {
    try {
      const value = amount(raw, data.decimals);
      if (value > 0n && value <= (pending ? order.requested : balances.obligation)) {
        preview = { value, adjusted: allocate(order.terms.payment - order.refunded - value, order.terms.shares.slice(0, order.terms.count).map(BigInt)) };
      }
    } catch { /* The form validates the submitted amount. */ }
  }
  async function act(label: string, fn: string, args: readonly unknown[]) {
    if (await wallet.send(label, { fn, args })) { setRaw(""); refresh(); }
  }

  return <section className="panel" id="refund-controls">
    <h2>Refund operations</h2>
    <dl className="detail-list">
      <div><dt>Refund deadline</dt><dd>{time(order.terms.refundBy)}</dd></div>
      <div><dt>Cumulative refunds</dt><dd>{money(order.refunded, data)}</dd></div>
      <div><dt>Remaining protected reserve</dt><dd>{money(balances.obligation, data)}</dd></div>
      <div><dt>Refund eligibility</dt><dd>{pending ? "Awaiting merchant decision" : order.status !== 2 ? "Requires an active funded agreement" : expired ? "Window closed" : balances.obligation === 0n ? "Cap exhausted" : "Merchant authorization available"}</dd></div>
    </dl>
    <div className="button-row"><CopyLink route={paths.checkout} id={id} label="Buyer checkout" /><a href={orderLink(paths.inspect, id)}>Inspect history</a></div>
    <PendingClaims data={data} />
    {error && <Notice tone="error">{error}</Notice>}
    {mayRefund && <form className="action-form" onSubmit={(event) => {
      event.preventDefault();
      setError("");
      try {
        const value = amount(raw, data.decimals);
        const max = pending ? order.requested : balances.obligation;
        if (!value || value > max) throw new Error(`Enter an amount up to ${money(max, data)}.`);
        void act("Authorize refund", "refund", [id, value, reference(), order.version]);
      } catch (cause) { setError(describeError(cause)); }
    }}>
      <label>Refund amount ({data.symbol})<input value={raw} inputMode="decimal" onChange={(e) => setRaw(e.target.value)} required /></label>
      <button className="button" disabled={!enabled(wallet)}>{pending ? "Approve and refund" : "Authorize refund"}</button>
    </form>}
    {preview && <div className="builder-preview" aria-live="polite"><strong>Estimated effect before authorization</strong>
      <p>{money(preview.value, data)} would return to the buyer. {money(balances.obligation - preview.value, data)} would remain reserved.</p>
      <ul>{preview.adjusted.map((value, index) => <li key={order.terms.participants[index]}>
        {short(order.terms.participants[index])}<strong>{money(balances.adjusted[index], data)} → {money(value, data)}</strong>
      </li>)}</ul>
    </div>}
    {pending && merchant && <Action wallet={wallet} onClick={() => void act("Deny request", "dismissRequest", [id, order.version])}>Deny request</Action>}
    {mayClose && <Action wallet={wallet} onClick={() => void act("Close protection", "closeProtection", [id, order.version])}>Close protection</Action>}
    {maySettle && <Action wallet={wallet} onClick={() => void act("Finalize settlement", "settle", [id, order.version])}>Finalize settlement</Action>}
    {!merchant && <p>Only the merchant wallet can authorize refunds. Anyone can close eligible protection or finalize an empty vault.</p>}
    {order.status === 2 && !mayClose && <p>Protection can close when the cap is exhausted or the refund deadline has passed, once requests are resolved.</p>}
  </section>;
}

export function Merchant() {
  const wallet = useWallet();
  const state = useOrder();
  const loaded = state.item !== undefined;
  useEffect(() => {
    if (loaded && location.hash === "#refund-controls") document.getElementById("refund-controls")?.scrollIntoView();
  }, [loaded]);
  return <AppShell wallet={wallet} screen="workspace" title="Merchant workspace" introduction="Commit the split and refund policy before the buyer pays.">
    <NoVault />
    {state.error && <Notice tone="error">{state.error}</Notice>}
    {state.item ? <div className="stack">
      <OrderSummary data={state.item} /><LiveSolvency data={state.item} />
      <OrderActions data={state.item} wallet={wallet} refresh={state.refresh} />
      <ConfirmedReceipts data={state.item} />
      <a href={paths.workspace}>All agreements</a>
    </div> : state.id ? <p role="status">{state.error ? "Order unavailable." : "Reading the agreement…"}</p> :
      vaultAddress ? <Builder wallet={wallet} /> :
      <section className="panel workspace-empty"><h2>Agreement creation will open with the vault.</h2>
        <p>When the vault is configured, a merchant can commit payment terms, name the buyer and share the agreement’s checkout link.</p>
        <a className="inline-link" href={paths.proof}>Review deployment status</a>
      </section>}
  </AppShell>;
}

function BuyerActions({ data, wallet, refresh }: { data: OrderData; wallet: Wallet; refresh: () => void }) {
  const [allowance, setAllowance] = useState<bigint>();
  const [balance, setBalance] = useState<bigint>();
  const [claimed, setClaimed] = useState(false);
  const [raw, setRaw] = useState("");
  const [error, setError] = useState("");
  const { id, order, asset, latest } = data;
  const isBuyer = equalAddress(wallet.account, order.terms.buyer);
  const pending = order.requestId !== zeroHash;
  const fundable = order.status === 1 && latest.timestamp < order.terms.fundBy;

  useEffect(() => {
    let active = true;
    if (!wallet.account || !vaultAddress || !isBuyer || !fundable) return;
    const account = wallet.account;
    const spec = { address: asset, abi: assetAbi } as const;
    void Promise.all([
      client.readContract({ ...spec, functionName: "allowance", args: [account, vaultAddress] }),
      client.readContract({ ...spec, functionName: "balanceOf", args: [account] }),
      data.demo ? client.readContract({ ...spec, functionName: "claimed", args: [account] }) : Promise.resolve(true),
    ]).then(([spending, funds, used]) => {
      if (active) { setAllowance(spending); setBalance(funds); setClaimed(used); setError(""); }
    }).catch((cause) => { if (active) setError(describeError(cause)); });
    return () => { active = false; };
  }, [wallet.account, wallet.hash, asset, data.demo, isBuyer, fundable, latest.number]);

  async function act(label: string, fn: string, args: readonly unknown[], token = false) {
    if (await wallet.send(label, { fn, args, ...(token ? { target: asset, abi: assetAbi } : {}) })) {
      setRaw("");
      refresh();
    }
  }

  return <section className="panel">
    <h2>{order.status === 1 ? "Pay for this order" : "Buyer receipt"}</h2>
    <p>Refunds require merchant approval. The vault holds the committed coverage while protection is active.</p>
    <PendingClaims data={data} />
    {error && <Notice tone="error">{error}</Notice>}
    {!isBuyer && <p>Connect the named buyer wallet to fund the order or request a refund.</p>}
    {isBuyer && fundable && balance !== undefined && allowance !== undefined && <>
      <p>Wallet balance: <strong>{money(balance, data)}</strong></p>
      {data.demo && !claimed && <Action wallet={wallet} onClick={() => void act("Claim test rUSD", "claim", [], true)}>Claim test rUSD</Action>}
      {balance >= order.terms.payment && allowance < order.terms.payment &&
        <Action wallet={wallet} onClick={() => void act("Approve payment", "approve", [vaultAddress, order.terms.payment], true)}>Approve order amount</Action>}
      {balance >= order.terms.payment && allowance >= order.terms.payment &&
        <Action wallet={wallet} onClick={() => void act("Fund order", "fund", [id, order.terms.payment])}>Fund order</Action>}
      {balance < order.terms.payment && (!data.demo || claimed) && <Notice>There are insufficient tokens in this wallet.</Notice>}
    </>}
    {order.status === 1 && !fundable && <Notice>This checkout expired before funding.</Notice>}
    {isBuyer && order.status === 2 && !pending && latest.timestamp < order.terms.refundBy && data.balances.obligation > 0n &&
      <form className="action-form" onSubmit={(event) => {
        event.preventDefault();
        setError("");
        try {
          const value = amount(raw, data.decimals);
          if (!value || value > data.balances.obligation) throw new Error(`Enter up to ${money(data.balances.obligation, data)}.`);
          void act("Request refund", "requestRefund", [id, value, reference(), order.version]);
        } catch (cause) { setError(describeError(cause)); }
      }}>
        <label>Requested refund ({data.symbol})<input value={raw} onChange={(e) => setRaw(e.target.value)} required inputMode="decimal" /></label>
        <button className="button" disabled={!enabled(wallet)}>Request refund</button>
      </form>}
    {isBuyer && pending && <Action wallet={wallet} onClick={() => void act("Cancel refund request", "dismissRequest", [id, order.version])}>Cancel refund request</Action>}
    <div className="button-row"><a href={orderLink(paths.inspect, id)}>View settlement receipt</a></div>
  </section>;
}

export function Checkout() {
  const wallet = useWallet();
  const state = useOrder();
  return <AppShell screen="checkout" title="Buyer checkout" wallet={wallet} introduction="Review the committed policy, pay with a wallet, and trace your receipt.">
    <NoVault />
    {state.error && <Notice tone="error">{state.error}</Notice>}
    {state.item ? <div className="stack"><OrderSummary data={state.item} />
      <div className="work-grid"><BuyerActions data={state.item} wallet={wallet} refresh={state.refresh} />
        <section className="panel"><h2>Committed terms</h2><dl className="detail-list">
          <div><dt>Merchant</dt><dd title={state.item.order.merchant}>{short(state.item.order.merchant)}</dd></div>
          <div><dt>Named buyer</dt><dd title={state.item.order.terms.buyer}>{short(state.item.order.terms.buyer)}</dd></div>
          <div><dt>Checkout deadline</dt><dd>{time(state.item.order.terms.fundBy)}</dd></div>
          <div><dt>Refund deadline</dt><dd>{time(state.item.order.terms.refundBy)}</dd></div>
        </dl></section></div>{state.item.order.status >= 2 && <ConfirmedReceipts data={state.item} />}</div>
      : <section className="panel"><h2>Open a checkout</h2><p>Use the link your merchant shared or enter its order number.</p>
        <OrderSearch route={paths.checkout} initial={state.id?.toString()} />
        {state.id && !state.error && <p role="status">Reading order…</p>}</section>}
  </AppShell>;
}

export function WithdrawalForm({ data, address, wallet, refresh, readOnly = false }: {
  data: OrderData; address: `0x${string}`; wallet: Wallet; refresh: () => void; readOnly?: boolean;
}) {
  const [raw, setRaw] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<{ requested: bigint; version: bigint; available: bigint; obligation: bigint; balance: bigint; input: number; output: number }>();
  const canQuote = data.order.status === 2 || data.order.status === 3;
  const currentQuote = result?.version === data.order.version ? result : undefined;

  async function quote(event: FormEvent) {
    event.preventDefault();
    setError("");
    setResult(undefined);
    setLoading(true);
    try {
      const requested = amount(raw, data.decimals);
      if (!requested) throw new Error("Enter a positive withdrawal.");
      if (!vaultAddress) throw new Error("Vault unavailable.");
      const value = await client.readContract({
        address: vaultAddress, abi: vaultAbi, functionName: "previewWithdrawal",
        args: [data.id, address, requested],
      });
      setResult({ ...value, requested });
      if (value.version !== data.order.version) refresh();
    } catch (cause) { setError(describeError(cause)); }
    finally { setLoading(false); }
  }

  return <section className="panel">
    <h2>{readOnly ? "Evaluate a withdrawal" : "Withdraw earnings"}</h2>
    {!canQuote ? <p>Withdrawal quotes require a funded order with an unsettled balance.</p> : <>
      <p>Check the requested amount against the participant limit and reserve before submitting.</p>
      <form className="action-form" onSubmit={quote}>
        <label>Proposed withdrawal ({data.symbol})<input value={raw} onChange={(e) => { setRaw(e.target.value); setResult(undefined); }} required inputMode="decimal" /></label>
        <button className="button secondary" disabled={loading}>{loading ? "Evaluating…" : "Evaluate withdrawal"}</button>
      </form>
    </>}
    {error && <Notice tone="error">{error}</Notice>}
    {currentQuote && <div className="quote-result" aria-live="polite">
      <Notice tone={currentQuote.output ? "success" : "error"}>{
        currentQuote.output ? "Withdrawal permitted." :
          currentQuote.input === 2 ? "Withdrawal rejected because the amount exceeds this participant’s available earnings." :
          currentQuote.input === 1 ? "Withdrawal rejected because it would reduce the vault below the protected reserve." :
            "Withdrawal rejected. It exceeds the participant’s availability and would breach the reserve."
      }</Notice>
      <dl className="detail-list">
        <div><dt>Requested</dt><dd>{money(currentQuote.requested, data)}</dd></div>
        <div><dt>Participant maximum</dt><dd>{money(currentQuote.available, data)}</dd></div>
        <div><dt>Outstanding reserve</dt><dd>{money(currentQuote.obligation, data)}</dd></div>
        <div><dt>Vault balance</dt><dd>{money(currentQuote.balance, data)}</dd></div>
        <div><dt>Circuit input / output</dt><dd><code>0x0{currentQuote.input} / 0x0{currentQuote.output}</code></dd></div>
      </dl>
      <p className="meta">Live contract quote. No transaction was submitted for this evaluation.</p>
      {!readOnly && !!currentQuote.output && equalAddress(wallet.account, address) &&
        <Action wallet={wallet} onClick={async () => {
          if (await wallet.send("Withdraw earnings", { fn: "withdraw", args: [data.id, currentQuote.requested, currentQuote.version] })) {
            setResult(undefined); setRaw(""); refresh();
          }
        }}>Withdraw {money(currentQuote.requested, data)}</Action>}
    </div>}
  </section>;
}

export function Participants() {
  const wallet = useWallet();
  const state = useOrder();
  const data = state.item;
  const index = data ? data.order.terms.participants.findIndex((address) => equalAddress(wallet.account, address)) : -1;
  return <AppShell screen="participants" title="Participant earnings" wallet={wallet} introduction="See what you earned, what stays reserved, and what you can withdraw.">
    <NoVault />
    {state.error && <Notice tone="error">{state.error}</Notice>}
    {data ? <div className="stack">
      <OrderSummary data={data} />
      {index >= 0 ? <>
        <section className="panel"><h2>Your entitlement</h2><dl className="summary-grid">
          <div><dt>Original allocation</dt><dd>{money(data.balances.original[index], data)}</dd></div>
          <div><dt>Adjusted earnings</dt><dd>{money(data.balances.adjusted[index], data)}</dd></div>
          <div><dt>Reserved</dt><dd>{money(data.balances.reserved[index], data)}</dd></div>
          <div><dt>Available</dt><dd>{money(data.balances.available[index], data)}</dd></div>
          <div><dt>Previously withdrawn</dt><dd>{money(data.order.paid[index], data)}</dd></div>
          <div><dt>Refund adjustments</dt><dd>{data.order.status >= 2 ? money(data.balances.original[index] - data.balances.adjusted[index], data) : "Awaiting funding"}</dd></div>
        </dl></section>
        {wallet.account && <>
          <WithdrawalForm data={data} wallet={wallet} address={wallet.account} refresh={state.refresh} />
          <ConfirmedReceipts data={data} participant={wallet.account} />
        </>}
      </> : <Notice>Connect a wallet included in this order to withdraw.</Notice>}
      <a href={orderLink(paths.inspect, data.id)}>Inspect order and history</a>
    </div> : <><OrderList wallet={wallet} role="participants" />{state.id && !state.error && <p role="status">Reading order…</p>}</>}
  </AppShell>;
}
