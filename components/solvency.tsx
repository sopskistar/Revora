"use client";

import type { CSSProperties } from "react";
import { Notice, money } from "./shared";
import type { OrderData } from "@/web/chain";

type Slice = { label: string; amount: bigint; tone: "reserve" | "released" | "refund" | "withdrawn" };

export function AllocationBar({ slices, total }: { slices: Slice[]; total: bigint }) {
  return <div className="allocation">
    <div className="allocation-track" aria-hidden="true">
      {slices.map(({ label, amount, tone }) => {
        const fraction = total ? Number(amount * 10_000n / total) / 10_000 : 0;
        return <span key={label} className={`allocation-${tone}`} style={{ flexGrow: fraction } as CSSProperties} />;
      })}
    </div>
    <ul className="allocation-labels">{slices.map(({ label, tone }) =>
      <li key={label}><span className={`allocation-${tone} swatch`} aria-hidden="true" />{label}</li>
    )}</ul>
  </div>;
}

export function LiveSolvency({ data }: { data: OrderData }) {
  const { order, balances } = data;
  const funded = order.status >= 2;
  const ok = balances.vault >= balances.obligation;
  const reconciles = order.refunded + order.withdrawn + balances.vault === order.terms.payment;
  return <section className="panel solvency-panel">
    <div className="panel-head"><div><h2>Refund solvency</h2><p className="meta">Chain state at block {data.latest.number.toString()}</p></div>
      <span className="state">{!funded ? "Awaiting payment" : !ok ? "Underfunded" : balances.obligation > 0n ? "Fully covered" : "No outstanding reserve"}</span>
    </div>
    {funded ? <>
      <AllocationBar key={`bar-${order.version}`} total={order.terms.payment} slices={[
        { label: `Vault available ${money(ok ? balances.vault - balances.obligation : 0n, data)}`, amount: balances.vault - (ok ? balances.obligation : balances.vault), tone: "released" },
        { label: `Protected reserve ${money(ok ? balances.obligation : balances.vault, data)}`, amount: ok ? balances.obligation : balances.vault, tone: "reserve" },
        { label: `Withdrawn ${money(order.withdrawn, data)}`, amount: order.withdrawn, tone: "withdrawn" },
        { label: `Refunded ${money(order.refunded, data)}`, amount: order.refunded, tone: "refund" },
      ]} />
      <dl className="summary-grid" key={`totals-${order.version}`}>
        <div><dt>Outstanding protection</dt><dd>{money(balances.obligation, data)}</dd></div>
        <div><dt>Funds in vault</dt><dd>{money(balances.vault, data)}</dd></div>
        <div><dt>Already withdrawn</dt><dd>{money(order.withdrawn, data)}</dd></div>
        <div><dt>Returned to buyer</dt><dd>{money(order.refunded, data)}</dd></div>
      </dl>
      <Notice tone={ok && reconciles ? "success" : "error"}>
        {!reconciles && "Balance mismatch. "}
        Payment {money(order.terms.payment, data)} = refunds {money(order.refunded, data)} + withdrawals {money(order.withdrawn, data)} + vault {money(balances.vault, data)}.
      </Notice>
    </> : <p>The reserve and participant availability start when the buyer funds this order.</p>}
  </section>;
}
