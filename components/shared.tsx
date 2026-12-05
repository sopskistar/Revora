"use client";

import type { ReactNode } from "react";
import { useEffect, useState } from "react";
import { zeroHash } from "viem";
import {
  chain, explorerUrl, formatAmount, loadOrder, short, statuses, vaultAddress, type OrderData,
} from "@/web/chain";
import { describeError, useWallet } from "@/web/wallet";

export const paths = {
  workspace: "/workspace/", checkout: "/checkout/", participants: "/participants/",
  inspect: "/inspect/", proof: "/proof/", developers: "/developers/",
  attacks: "/attacks/", settlements: "/settlements/",
};
export function orderLink(path: string, id: bigint) {
  const query = new URLSearchParams({ order: id.toString() });
  if (vaultAddress) { query.set("chain", String(chain.id)); query.set("vault", vaultAddress); }
  return `${path}?${query}`;
}
export const money = (value: bigint, data: { decimals: number; symbol: string }) => `${formatAmount(value, data.decimals)} ${data.symbol}`;
export type Wallet = ReturnType<typeof useWallet>;

export function Brand() {
  return <a href="/" className="brand"><img src="/brand/mark.svg" alt="" width="30" height="30" />Revora</a>;
}

export function WalletControl({ wallet }: { wallet: Wallet }) {
  if (!wallet.account) return <button className="button" onClick={wallet.connect}>Connect wallet</button>;
  if (!wallet.correctNetwork) return <button className="button" onClick={wallet.switchNetwork}>Switch network</button>;
  return <span className="wallet-address" title={wallet.account}>{short(wallet.account)}</span>;
}

export function AppShell({ children, title, introduction, screen, wallet }: {
  children: ReactNode; title: string; introduction?: string; screen: keyof typeof paths; wallet?: Wallet;
}) {
  const menu = { workspace: "Merchant", checkout: "Checkout", participants: "Earnings", inspect: "Explorer", proof: "Proof", developers: "Developers", attacks: "Break Revora", settlements: "Settlements" };
  return <>
    <a href="#main" className="skip">Skip to content</a>
    <header className="app-header">
      <div className="wide header-inner">
        <Brand />
        <nav aria-label="Application">{(Object.keys(menu) as (keyof typeof paths)[]).map((name) =>
          <a key={name} aria-current={screen === name ? "page" : undefined} href={paths[name]}>{menu[name]}</a>
        )}</nav>
        {wallet ? <WalletControl wallet={wallet} /> : <a className="button secondary" href={paths.workspace}>Open workspace</a>}
      </div>
    </header>
    <main id="main" className="wide app-main">
      <div className="page-head"><h1>{title}</h1><span className="network">{vaultAddress ? chain.name : "Vault awaiting deployment"}</span></div>
      {introduction && <p className="intro">{introduction}</p>}
      {wallet && <TransactionNotice wallet={wallet} />}
      {children}
    </main>
  </>;
}

export function Notice({ children, tone = "neutral" }: { children: ReactNode; tone?: "neutral" | "error" | "success" }) {
  return <div className={`notice notice-${tone}`} role={tone === "error" ? "alert" : "status"}>{children}</div>;
}

function TransactionNotice({ wallet }: { wallet: Wallet }) {
  if (!wallet.error && !wallet.pending && !wallet.hash) return null;
  return <Notice tone={wallet.error ? "error" : wallet.pending ? "neutral" : "success"}>
    {wallet.error || wallet.pending || "Transaction confirmed."}
    {wallet.hash && <> <EvidenceLink kind="tx" value={wallet.hash} label="Transaction" /></>}
  </Notice>;
}

export function EvidenceLink({ kind, value, label }: { kind: "address" | "tx" | "block"; value: string; label?: string }) {
  const href = explorerUrl(kind, value);
  return href ? <a href={href} target="_blank" rel="noreferrer" title={value}>{label ?? short(value)}</a>
    : <code title={value}>{label ? `${label} ${short(value)}` : short(value)}</code>;
}

export function OrderSearch({ route, initial = "" }: { route: string; initial?: string }) {
  return <form action={route} className="order-search">
    <label htmlFor="order-lookup">Order ID</label>
    <div className="inline-control">
      <input id="order-lookup" name="order" inputMode="numeric" defaultValue={initial} pattern="[1-9][0-9]{0,77}" required />
      <button className="button secondary" type="submit">Open order</button>
    </div>
  </form>;
}

export function useOrder() {
  const [id, setId] = useState<bigint>();
  const [ready, setReady] = useState(false);
  const [item, setItem] = useState<OrderData>();
  const [error, setError] = useState("");
  const [revision, setRevision] = useState(0);

  useEffect(() => {
    const query = new URLSearchParams(location.search);
    const text = query.get("order");
    const linkChain = query.get("chain");
    const linkVault = query.get("vault");
    if ((linkChain && linkChain !== String(chain.id)) || (linkVault && linkVault.toLowerCase() !== vaultAddress?.toLowerCase())) {
      setError("This agreement link belongs to a different vault or network.");
      setReady(true);
      return;
    }
    if (text && /^[1-9]\d{0,77}$/.test(text) && BigInt(text) < 1n << 256n) {
      setId(BigInt(text));
    } else if (text) {
      setError("Enter a valid positive order ID.");
    }
    setReady(true);
  }, []);

  useEffect(() => {
    if (id === undefined) return;
    let active = true;
    setError("");
    void loadOrder(id).then((data) => { if (active) setItem(data); })
      .catch((cause) => { if (active) setError(describeError(cause)); });
    return () => { active = false; };
  }, [id, revision]);

  return { item, id, error, ready, refresh: () => setRevision((value) => value + 1) };
}

export function OrderSummary({ data }: { data: OrderData }) {
  const { order, balances } = data;
  const expired = order.status === 1 && data.latest.timestamp >= order.terms.fundBy;
  return <section className="panel">
    <header className="panel-head"><div><h2>{order.terms.title}</h2><p className="meta">Order #{data.id.toString()}</p></div>
      <span className="state">{expired ? "Checkout expired" : statuses[order.status]}</span></header>
    <dl className="summary-grid">
      <div><dt>Original payment</dt><dd>{money(order.terms.payment, data)}</dd></div>
      <div><dt>Maximum protected refund</dt><dd>{money(order.terms.cap, data)}</dd></div>
      <div><dt>Vault balance</dt><dd>{money(balances.vault, data)}</dd></div>
      <div><dt>Outstanding refund obligation</dt><dd>{money(balances.obligation, data)}</dd></div>
    </dl>
    {data.demo && <p className="meta">rUSD is an unbacked demonstration asset with no redemption value.</p>}
  </section>;
}

export function NoVault() {
  if (vaultAddress) return null;
  return <Notice>The settlement vault is awaiting configuration. <a href="/proof/">View verified deployment and TapeOut evidence</a>.</Notice>;
}

export function PendingClaims({ data }: { data: OrderData }) {
  return data.order.requestId === zeroHash ? null : <Notice>
    A buyer request for {money(data.order.requested, data)} is pending. The reserve stays active until the request is resolved.
  </Notice>;
}

export function CopyLink({ route, id, label }: { route: string; id: bigint; label: string }) {
  const [status, setStatus] = useState("");
  const path = orderLink(route, id);
  return <div className="inline-control">
    <a className="button secondary" href={path}>{label}</a>
    <button className="button ghost" onClick={async () => {
      try {
        await navigator.clipboard.writeText(new URL(path, location.origin).href);
        setStatus("Link copied.");
      } catch { setStatus("Copy the URL after opening the link."); }
    }}>Copy link</button>
    {status && <span className="meta" role="status">{status}</span>}
  </div>;
}
