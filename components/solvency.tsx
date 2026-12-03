"use client";

import { useState, type CSSProperties } from "react";
import { reconcile } from "@/src/accounting.mjs";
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
  return <section className="panel solvency-panel">
    <div className="panel-head"><div><h2>Refund solvency</h2><p className="meta">Chain state at block {data.latest.number.toString()}</p></div>
      <span className="state">{!funded ? "Awaiting payment" : !ok ? "Underfunded" : balances.obligation > 0n ? "Fully covered" : "No outstanding reserve"}</span>
    </div>
    {funded ? <>
      <AllocationBar total={order.terms.payment} slices={[
        { label: `Vault available ${money(ok ? balances.vault - balances.obligation : 0n, data)}`, amount: balances.vault - (ok ? balances.obligation : balances.vault), tone: "released" },
        { label: `Protected reserve ${money(ok ? balances.obligation : balances.vault, data)}`, amount: ok ? balances.obligation : balances.vault, tone: "reserve" },
        { label: `Withdrawn ${money(order.withdrawn, data)}`, amount: order.withdrawn, tone: "withdrawn" },
        { label: `Refunded ${money(order.refunded, data)}`, amount: order.refunded, tone: "refund" },
      ]} />
      <dl className="summary-grid" key={order.version.toString()}>
        <div><dt>Outstanding protection</dt><dd>{money(balances.obligation, data)}</dd></div>
        <div><dt>Funds in vault</dt><dd>{money(balances.vault, data)}</dd></div>
        <div><dt>Already withdrawn</dt><dd>{money(order.withdrawn, data)}</dd></div>
        <div><dt>Returned to buyer</dt><dd>{money(order.refunded, data)}</dd></div>
      </dl>
      <Notice tone={ok ? "success" : "error"}>
        Payment {money(order.terms.payment, data)} = refunds {money(order.refunded, data)} + withdrawals {money(order.withdrawn, data)} + vault {money(balances.vault, data)}.
      </Notice>
    </> : <p>The reserve and participant availability start when the buyer funds this order.</p>}
  </section>;
}

const participants = ["Merchant", "Affiliate", "Creator", "Marketplace"];
const shares = [7000n, 1500n, 1000n, 500n];
const unit = 1_000_000n;
const exampleAmount = (raw: bigint) => `$${raw / unit}`;

export function Example() {
  const [phase, setPhase] = useState<"funded" | "partial" | "paid">("funded");
  const [fullCap, setFullCap] = useState(false);
  const cap = (fullCap ? 100n : 40n) * unit;
  const refunds = phase === "funded" ? 0n : phase === "partial" ? 20n * unit : cap;
  const state = reconcile({ payment: 100n * unit, cap, refunds, withdrawn: [0n, 0n, 0n, 0n], shares, protectionOpen: true });
  return <section id="example" className="example" aria-labelledby="example-title">
    <div className="example-header">
      <div><span className="example-type">Interactive example</span><h2 id="example-title">One sale</h2></div>
      <span className="example-amount">$100</span>
    </div>
    <div className="example-controls">
      <div className="segmented" aria-label="Settlement stage">
        <button aria-pressed={phase === "funded"} onClick={() => setPhase("funded")}>Funded</button>
        <button aria-pressed={phase === "partial"} onClick={() => setPhase("partial")}>Refund $20</button>
        <button aria-pressed={phase === "paid"} onClick={() => setPhase("paid")}>Use full cap</button>
      </div>
      <label><input type="checkbox" checked={fullCap} onChange={(event) => setFullCap(event.target.checked)} /> Fully refundable</label>
    </div>
    <div aria-live="polite">
      <AllocationBar total={100n * unit} slices={[
        { label: `Available ${exampleAmount(state.vault - state.obligation)}`, amount: state.vault - state.obligation, tone: "released" },
        { label: `Reserved ${exampleAmount(state.obligation)}`, amount: state.obligation, tone: "reserve" },
        { label: `Refunded ${exampleAmount(refunds)}`, amount: refunds, tone: "refund" },
      ]} />
      <table className="demo-table">
        <thead><tr><th scope="col">Participant</th><th scope="col">Entitlement</th><th scope="col">Available</th></tr></thead>
        <tbody>{participants.map((name, index) => <tr key={name}>
          <th scope="row">{name}</th>
          <td key={state.adjusted[index].toString()}>{exampleAmount(state.adjusted[index])}</td>
          <td>{exampleAmount(state.available[index])}</td>
        </tr>)}</tbody>
      </table>
    </div>
    <p className="example-foot">Illustrative values. The live inspector reads actual orders.</p>
  </section>;
}
