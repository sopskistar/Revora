"use client";

import { useState } from "react";
import evidence from "@/evidence/xlayer-mainnet-replay.json";
import { formatAmount, mainnetExplorer } from "@/web/chain";
import { paths } from "@/components/shared";

const amount = (value: string | bigint) => formatAmount(BigInt(value));
const roles = ["Merchant", "Affiliate", "Creator", "Marketplace"];
type Step = (typeof evidence)[number]["steps"][number];

function describe(step: Step, reserve: string) {
  const moved = amount(step.amount);
  switch (step.kind) {
    case "AgreementCreated": return ["Revenue agreement committed", `The merchant published the split, refund deadline and ${reserve} rUSD refund cap before checkout.`];
    case "OrderFunded": return ["Buyer payment received", `The buyer paid ${moved} rUSD. The vault protects ${amount(step.obligation)} rUSD and makes the remaining earnings available under the agreed split.`];
    case "Withdrawal": return [
      `${moved} rUSD withdrawn`,
      BigInt(step.obligation) > 0n
        ? `${amount(step.vault)} rUSD stayed in the vault, including the full remaining ${amount(step.obligation)} rUSD refund reserve.`
        : `The beneficiary received ${moved} rUSD. The vault now holds ${amount(step.vault)} rUSD.`,
    ];
    case "RefundRequested": return ["Buyer requested a refund", `The buyer requested ${moved} rUSD. The committed reserve remains protected while the request is open.`];
    case "Refunded": return [`${moved} rUSD returned to the buyer`, `The merchant approved this refund. The vault recalculated each participant’s entitlement. Total refunds are now ${amount(step.refunded)} rUSD.`];
    case "ProtectionClosed": return ["Refund protection closed", "The refund obligation has been satisfied. Any unpaid entitlement can now be withdrawn."];
    case "Settled": return ["Agreement reconciled", `${amount(step.refunded)} rUSD returned to the buyer and ${amount(step.withdrawn)} rUSD went to beneficiaries. The vault is empty.`];
    default: return [step.label.startsWith("Claim") ? "Buyer claimed demo rUSD" : "Buyer approved payment", "This asset operation preceded funding. The agreement vault is still empty."];
  }
}

export function SettlementReplay() {
  const [selection, select] = useState({ agreement: 0, step: 0 });
  const record = evidence[selection.agreement];
  const step = record.steps[selection.step];
  const [title, description] = describe(step, amount(record.terms.cap));
  const paid = step.funded ? record.terms.payment : "0";
  const freeInVault = BigInt(step.vault) - BigInt(step.obligation);
  const buckets = [
    { label: "Protected reserve", value: BigInt(step.obligation), color: "reserve" },
    { label: "Other funds in vault", value: freeInVault, color: "vault" },
    { label: "Returned to buyer", value: BigInt(step.refunded), color: "refunded" },
    { label: "Withdrawn", value: BigInt(step.withdrawn), color: "withdrawn" },
  ];
  const last = selection.step === record.steps.length - 1;
  const move = (index: number) => select({ ...selection, step: index });
  return <div className="settlement-replay">
    <div className="replay-selector" role="group" aria-label="Choose a verified agreement">
      {evidence.map((item, index) => <button type="button" key={item.orderId} aria-pressed={index === selection.agreement}
        onClick={() => select({ agreement: index, step: 0 })}>
        <strong>Agreement #{item.orderId}</strong> <span>{index === 0 ? "Reserve after payout" : "Two partial refunds"}</span>
      </button>)}
    </div>

    <div className="replay-layout">
      <section className="replay-stage" aria-labelledby="replay-title">
        <div className="replay-step" role="status" aria-atomic="true">
          <p className="replay-step-count">Operation {selection.step + 1} of {record.steps.length}</p>
          <h2 id="replay-title">{title}</h2>
          <p>{description}</p>
        </div>
        <div className="replay-controls">
          <button type="button" className="button secondary" aria-disabled={selection.step === 0} onClick={() => selection.step > 0 && move(selection.step - 1)}>Previous step</button>
          <button type="button" className="button" onClick={() => move(last ? 0 : selection.step + 1)}>
            {last ? "Replay" : selection.step === 0 ? "Start demo" : "Next step"}
          </button>
        </div>
        <div className="replay-receipt">
          <a href={`${mainnetExplorer}/tx/${step.hash}`}>View verified receipt <span aria-hidden="true">↗</span></a>
          <code>{step.hash}</code>
          <p>Block {step.block} · <time dateTime={new Date(Number(step.timestamp) * 1000).toISOString()}>{new Date(Number(step.timestamp) * 1000).toISOString().slice(0, 19).replace("T", " ")} UTC</time></p>
          {step.authorization && <p className="replay-authorization"><strong>Cerebr circuit {step.authorization.circuit} authorized this withdrawal</strong><br />Input 0x0{step.authorization.input} · output 0x0{step.authorization.output}. Entitlement and reserve checks passed.</p>}
        </div>
      </section>

      <section className="replay-ledger" aria-label="Balances after the selected operation">
        <div className="replay-ledger-head">
          <div><p>Vault balance</p><strong data-balance="vault">{amount(step.vault)} <small>rUSD</small></strong></div>
          <div><p>Protected reserve</p><strong data-balance="reserve">{amount(step.obligation)} <small>rUSD</small></strong></div>
        </div>
        <div className="replay-flow" aria-hidden="true">
          {buckets.map(({ value, color }) => <span key={color} className={`replay-${color}`}
            style={{ width: `${Number(value) / Number(record.terms.payment) * 100}%` }} />)}
        </div>
        <dl className="replay-totals">
          {buckets.map(({ label, value, color }) => <div key={color}>
            <dt><i className={`replay-${color}`} />{label}</dt><dd data-balance={color}>{amount(value)} rUSD</dd>
          </div>)}
        </dl>
        <p className="replay-equation">{amount(paid)} paid = {amount(step.refunded)} refunded + {amount(step.withdrawn)} withdrawn + {amount(step.vault)} in vault</p>
      </section>
    </div>

    <section className="replay-allocations" aria-labelledby="replay-participants">
      <h2 id="replay-participants">Participant entitlements</h2>
      <p>Refund cap {amount(record.terms.cap)} rUSD · Protection deadline {new Date(Number(record.terms.refundBy) * 1000).toISOString().slice(0, 16).replace("T", " ")} UTC</p>
      <div className="replay-table-scroll" tabIndex={0} role="region" aria-label="Participant balances in rUSD">
        <table>
          <thead><tr><th scope="col">Participant</th><th scope="col">Share</th><th scope="col">{step.funded ? "Adjusted" : "Agreed"}</th><th scope="col">Available</th><th scope="col">Withdrawn</th></tr></thead>
          <tbody>{record.terms.participants.map((address, index) => <tr key={address}>
            <th scope="row">{roles[index]}</th><td>{record.terms.shares[index] / 100}%</td><td>{amount(step.adjusted[index])}</td><td>{amount(step.available[index])}</td><td>{amount(step.paid[index])}</td>
          </tr>)}</tbody>
        </table>
      </div>
    </section>

    <footer className="replay-links">
      <a className="inline-link" href={`${paths.settlements}#settlement-${record.settlementId}`}>Inspect full settlement <span aria-hidden="true">→</span></a>
      <a className="inline-link" href={`${paths.attacks}#reserve-drain`}>Break It <span aria-hidden="true">→</span></a>
      <a className="inline-link" href={paths.proof}>Protocol Proof <span aria-hidden="true">→</span></a>
    </footer>
  </div>;
}
