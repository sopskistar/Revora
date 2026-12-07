import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { createPublicClient, http, parseEventLogs } from 'viem';
import { vaultAbi } from '../web/abi.ts';
import { reconcile } from '../src/accounting.mjs';

const [proof] = JSON.parse(await readFile(new URL('../evidence/xlayer-mainnet-verification.json', import.meta.url)));
const source = ['5', '1'].map((id) => proof.verifiedCases.find((item) => item.orderId === id));
const events = ['AgreementCreated', 'OrderFunded', 'RefundRequested', 'Refunded', 'Withdrawal', 'ProtectionClosed', 'Settled'];
const stringify = (value) => JSON.stringify(value, (_, item) => typeof item === 'bigint' ? String(item) : item, 2) + '\n';

async function verify(rpc) {
  const client = createPublicClient({ transport: http(rpc, { batch: true, retryCount: 2, timeout: 15_000 }) });
  assert.equal(await client.getChainId(), proof.chainId);
  const address = proof.contracts.vault.address;
  return Promise.all(source.map(async (agreement) => {
    const id = BigInt(agreement.orderId);
    const steps = [];
    let terms;
    let paidRefund = 0n;
    for (const indexed of agreement.receipts) {
      const receipt = await client.getTransactionReceipt({ hash: indexed.hash });
      const { blockNumber, blockHash } = receipt;
      assert.equal(receipt.status, 'success');
      assert.equal(String(blockNumber), indexed.block);
      const [block, order, balances] = await Promise.all([
        client.getBlock({ blockNumber }),
        client.readContract({ address, abi: vaultAbi, functionName: 'getOrder', args: [id], blockNumber }),
        client.readContract({ address, abi: vaultAbi, functionName: 'getBalances', args: [id], blockNumber }),
      ]);
      assert.equal(block.hash, blockHash);
      assert.equal(String(block.timestamp), indexed.timestamp);
      const { count, payment, cap, shares, participants, refundBy } = order.terms;
      terms ??= { payment, cap, refundBy, shares: shares.slice(0, count), participants: participants.slice(0, count) };
      const logs = parseEventLogs({ abi: vaultAbi, logs: receipt.logs.filter((log) => log.address.toLowerCase() === address.toLowerCase()) });
      const event = logs.find((log) => log.args.orderId === id && events.includes(log.eventName));
      const kind = event?.eventName ?? 'Asset';
      const amount = event?.args.amount ?? 0n;
      const authorization = kind === 'Withdrawal' ? { input: event.args.circuitInput, output: event.args.circuitOutput, circuit: proof.circuitId } : null;
      if (authorization) assert.deepEqual([authorization.input, authorization.output], [3, 1]);
      if (kind === 'Refunded') paidRefund += amount;
      assert.equal(order.refunded, paidRefund);
      const { vault, obligation } = balances;
      const funded = order.status >= 2;
      const adjusted = (funded ? balances.adjusted : balances.original).slice(0, count);
      const available = balances.available.slice(0, count);
      const paid = order.paid.slice(0, count);
      if (funded) {
        const model = reconcile({ payment, cap, refunds: order.refunded, withdrawn: paid, shares: terms.shares.map(BigInt), protectionOpen: order.status === 2 });
        assert.deepEqual({ adjusted, available, vault, obligation }, {
          adjusted: model.adjusted, available: model.available, vault: model.vault, obligation: model.obligation,
        }, indexed.label);
      }
      steps.push({ ...indexed, kind, amount, authorization, funded, refunded: order.refunded, withdrawn: order.withdrawn, vault, obligation, adjusted, available, paid });
    }
    const last = steps.at(-1);
    for (const key of ['vault', 'refunded', 'withdrawn']) assert.equal(String(last[key]), agreement[key]);
    assert.equal(steps.filter((step) => step.authorization).length, agreement.tapeOutAuthorizations);
    return { orderId: agreement.orderId, settlementId: agreement.id, terms, steps };
  }));
}

const [primary, secondary] = await Promise.all([
  verify('https://rpc.xlayer.tech'), verify('https://xlayerrpc.okx.com'),
]);
assert.deepEqual(primary, secondary);
const output = stringify(primary);
if (process.argv.includes('--print')) process.stdout.write(output);
else {
  assert.equal(output, await readFile(new URL('../evidence/xlayer-mainnet-replay.json', import.meta.url), 'utf8'));
  console.log('Both official RPCs agree with all 21 committed replay snapshots and the accounting model.');
}
