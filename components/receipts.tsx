"use client";

import { useEffect, useState } from "react";
import type { Address } from "viem";
import { chain, equalAddress, loadHistory, time, type OrderData, type OrderHistory } from "@/web/chain";
import { describeError } from "@/web/wallet";
import { EvidenceLink, money, Notice, orderLink, paths } from "./shared";

export function ConfirmedReceipts({ data, participant }: { data: OrderData; participant?: Address }) {
  const [result, setResult] = useState<{ block: bigint; events: OrderHistory; older?: bigint }>();
  const [error, setError] = useState("");
  useEffect(() => {
    let active = true;
    void loadHistory(data.id, data.latest.number).then((history) => {
      if (active) { setResult({ block: data.latest.number, ...history }); setError(""); }
    }).catch((cause) => { if (active) setError(describeError(cause)); });
    return () => { active = false; };
  }, [data.id, data.latest.number]);

  const events = result?.block === data.latest.number ? result.events : undefined;
  return <section className="panel">
    <h2>{participant ? "Withdrawal receipts" : "Payment and refund receipts"}</h2>
    {error ? <Notice tone="error">Receipt lookup failed. {error}</Notice> : !events ?
      <p role="status">Reading confirmed events…</p> :
      <ReceiptList data={data} events={events} participant={participant} older={result?.older !== undefined} />}
    {result?.older !== undefined && <a href={orderLink(paths.inspect, data.id)}>Browse older settlement events</a>}
  </section>;
}

function ReceiptList({ data, events, participant, older }: { data: OrderData; events: OrderHistory; participant?: Address; older: boolean }) {
  const transfers = events.flatMap<{
    label: string; amount: bigint; reference?: string; transactionHash: string; logIndex: number; blockNumber: bigint;
  }>((event) => {
    const { transactionHash, logIndex, blockNumber } = event;
    const location = { transactionHash, logIndex, blockNumber };
    if (event.eventName === "Withdrawal" && participant && equalAddress(event.args.participant, participant)) {
      return [{ ...location, label: "Earnings withdrawn", amount: event.args.amount, reference: undefined }];
    }
    if (!participant && (event.eventName === "OrderFunded" || event.eventName === "Refunded")) {
      return [{
        ...location, label: event.eventName === "OrderFunded" ? "Payment funded" : "Refund paid",
        amount: event.args.amount, reference: event.eventName === "Refunded" ? event.args.refundId : undefined,
      }];
    }
    return [];
  });
  if (!transfers.length) return <p>{older ? "No matching events in the recent block window." : participant ? "No withdrawals for this wallet on this order." : "No payment or refund has been confirmed for this order."}</p>;
  return <ol className="timeline">{transfers.map((transfer) =>
    <li key={`${transfer.transactionHash}-${transfer.logIndex}`}>
      <div><strong>{transfer.label}</strong><p>{money(transfer.amount, data)}</p>
        <p className="meta">{chain.name}, block {transfer.blockNumber.toString()}</p>
        {transfer.label === "Payment funded" && <p className="meta">{time(data.order.fundedAt)}</p>}
        {transfer.reference && <p className="meta break">Refund ID <code>{transfer.reference}</code></p>}
      </div>
      <EvidenceLink kind="tx" value={transfer.transactionHash} />
    </li>)}</ol>;
}
