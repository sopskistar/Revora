import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { createPublicClient, encodeDeployData, getAddress, http, keccak256, parseEventLogs, formatEther } from 'viem';

const load = async (file) => JSON.parse(await readFile(file, 'utf8'));
const proof = await load('evidence/xlayer-mainnet-settlement.json');
const artifact = (name) => load(`out-contracts/${name}.sol/${name}.json`);
const [asset, vault] = await Promise.all([artifact('RevoraTestAsset'), artifact('RevoraVault')]);
const processor = '0xB04EB79D1A5EECaabAAfF7B77d7c27578EE693FF';
function maskImmutables(code, references) {
  const bytes = Buffer.from(code.slice(2), 'hex');
  for (const { start, length } of Object.values(references ?? {}).flat()) bytes.fill(0, start, start + length);
  return bytes.toString('hex');
}

async function verify(rpc) {
  const client = createPublicClient({ transport: http(rpc) });
  assert.equal(await client.getChainId(), 196);
  const contracts = {};
  let totalFees = 0n;
  const receipts = {};
  for (const [label, recorded] of Object.entries(proof.transactions)) {
    assert.ok(recorded.hash, `Unconfirmed attempt: ${label}`);
    const tx = await client.getTransaction({ hash: recorded.hash });
    const receipt = await client.getTransactionReceipt({ hash: recorded.hash });
    assert.equal(receipt.status, 'success');
    assert.equal(getAddress(tx.from), getAddress(recorded.from));
    assert.equal(tx.nonce, recorded.nonce);
    assert.equal(receipt.blockNumber, BigInt(recorded.block));
    assert.equal(receipt.gasUsed, BigInt(recorded.gasUsed));
    assert.equal(receipt.effectiveGasPrice, BigInt(recorded.effectiveGasPriceWei));
    const raw = await client.request({ method: 'eth_getTransactionReceipt', params: [recorded.hash] });
    const operator = raw.operatorFee ? BigInt(raw.operatorFee)
      : BigInt(raw.operatorFeeConstant ?? 0) + receipt.gasUsed * BigInt(raw.operatorFeeScalar ?? 0) / 1_000_000n;
    const fee = receipt.gasUsed * receipt.effectiveGasPrice + BigInt(raw.l1Fee ?? 0) + operator;
    assert.equal(fee, BigInt(recorded.costWei));
    totalFees += fee;
    receipts[label] = receipt;
    const isAsset = label === 'Deploy test asset';
    if (!isAsset && label !== 'Deploy settlement vault') continue;
    const compiled = isAsset ? asset : vault;
    const args = isAsset ? [] : [proof.token, processor];
    const address = getAddress(isAsset ? proof.token : proof.vault);
    assert.equal(tx.to, null);
    assert.equal(tx.chainId, 196);
    assert.equal(getAddress(receipt.contractAddress), address);
    assert.equal(tx.input, encodeDeployData({ abi: compiled.abi, bytecode: compiled.bytecode.object, args }));
    const code = await client.getCode({ address });
    assert.ok(code && code !== '0x');
    assert.equal(maskImmutables(code, compiled.deployedBytecode.immutableReferences), maskImmutables(compiled.deployedBytecode.object, compiled.deployedBytecode.immutableReferences));
    contracts[isAsset ? 'asset' : 'vault'] = { address, transaction: recorded.hash, block: recorded.block, codeHash: keccak256(code) };
  }
  assert.ok(contracts.asset && contracts.vault);
  assert.equal(totalFees, BigInt(proof.totalGasWei));
  assert.ok(totalFees <= BigInt(proof.budgetWei));
  const read = (functionName, args) => client.readContract({ address: proof.vault, abi: vault.abi, functionName, args });
  assert.equal(await read('asset'), proof.token);
  assert.equal(await read('processor'), processor);
  assert.equal(await read('CIRCUIT_ID'), 1n);
  if (proof.finished) {
    const id = BigInt(proof.orderId);
    const checkedEvent = (label, eventName) => {
      const receipt = receipts[label];
      assert.ok(receipt, `Missing receipt for ${label}`);
      assert.equal(getAddress(receipt.to), proof.vault);
      const [event] = parseEventLogs({ abi: vault.abi, eventName, logs: receipt.logs.filter((log) => getAddress(log.address) === proof.vault) });
      assert.equal(event?.args.orderId, id, `${label} emitted no matching ${eventName}`);
      return event.args;
    };
    const checkedTransfer = (receipt, from, to, value) => {
      const transfers = parseEventLogs({ abi: asset.abi, eventName: 'Transfer', logs: receipt.logs.filter((log) => getAddress(log.address) === proof.token) });
      assert.equal(transfers.length, 1, `Unexpected rUSD transfer count for ${receipt.transactionHash}`);
      assert.deepEqual(transfers[0].args, { from, to, value });
    };
    const [order, balances] = await Promise.all([read('getOrder', [id]), read('getBalances', [id])]);
    assert.equal(order.status, 4);
    assert.equal(order.terms.payment, 100_000_000n);
    assert.equal(order.refunded, 40_000_000n);
    assert.equal(order.withdrawn, 60_000_000n);
    assert.equal(balances.vault, 0n);
    assert.equal(balances.obligation, 0n);
    const agreement = checkedEvent('Create agreement', 'AgreementCreated');
    assert.equal(agreement.merchant, getAddress(proof.dedicatedSigner));
    assert.equal(agreement.buyer, getAddress(proof.actors.buyer));
    assert.equal(agreement.policy, order.policy);
    assert.equal(checkedEvent('Fund 100 rUSD order', 'OrderFunded').amount, order.terms.payment);
    checkedTransfer(receipts['Fund 100 rUSD order'], agreement.buyer, proof.vault, order.terms.payment);
    assert.equal(checkedEvent('Request 20 rUSD refund', 'RefundRequested').amount, 20_000_000n);
    assert.equal(checkedEvent('Refund 20 rUSD', 'Refunded').total, 20_000_000n);
    assert.equal(checkedEvent('Refund remaining 20 rUSD', 'Refunded').total, order.refunded);
    for (const label of ['Refund 20 rUSD', 'Refund remaining 20 rUSD']) {
      checkedTransfer(receipts[label], proof.vault, agreement.buyer, 20_000_000n);
    }
    checkedEvent('Close protection', 'ProtectionClosed');
    assert.equal(checkedEvent('Finalize settlement', 'Settled').version, order.version);
    assert.deepEqual(order.paid, [42_000_000n, 9_000_000n, 6_000_000n, 3_000_000n]);
    for (const { hash, participant, amount } of Object.values(proof.tapeOutWithdrawals)) {
      const receipt = Object.values(receipts).find((item) => item.transactionHash === hash);
      const [event] = parseEventLogs({ abi: vault.abi, eventName: 'Withdrawal', logs: receipt.logs.filter((log) => getAddress(log.address) === proof.vault) });
      assert.equal(event.args.orderId, id);
      assert.equal(event.args.participant, participant);
      assert.equal(event.args.amount, BigInt(amount));
      assert.equal(event.args.circuitInput, 3);
      assert.equal(event.args.circuitOutput, 1);
      checkedTransfer(receipt, proof.vault, participant, BigInt(amount));
    }
    assert.equal(Object.keys(proof.tapeOutWithdrawals).length, 4);
  }
  return { rpc, chainId: 196, block: (await client.getBlockNumber()).toString(), contracts, processor, circuitId: 1,
    signerBalanceOkb: formatEther(await client.getBalance({ address: proof.dedicatedSigner })),
    signerNonce: await client.getTransactionCount({ address: proof.dedicatedSigner, blockTag: 'pending' }),
    transactionCount: Object.keys(receipts).length, gasOkb: formatEther(totalFees), settlementOrder: proof.finished ? proof.orderId : null };
}

const results = await Promise.all(['https://rpc.xlayer.tech', 'https://xlayerrpc.okx.com'].map(verify));
assert.deepEqual(results[0].contracts, results[1].contracts);
console.log(JSON.stringify(results, null, 2));
