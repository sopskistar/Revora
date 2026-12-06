import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { createPublicClient, encodeDeployData, getAddress, http, keccak256, parseEventLogs, formatEther, formatTransactionReceipt, zeroAddress } from 'viem';
import { scenarios, unit } from './settlement-suite.mjs';
import { settlementReference } from '../src/settlement-references.mjs';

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
  const unconfirmed = [];
  const hashes = new Set();
  for (const [label, recorded] of Object.entries(proof.transactions)) {
    if (!recorded.hash) { unconfirmed.push({ label, from: recorded.from, nonce: recorded.nonce }); continue; }
    assert.ok(!hashes.has(recorded.hash), `Duplicate receipt for ${label}`);
    hashes.add(recorded.hash);
    const [tx, raw] = await Promise.all([
      client.getTransaction({ hash: recorded.hash }),
      client.request({ method: 'eth_getTransactionReceipt', params: [recorded.hash] }),
    ]);
    assert.ok(raw, `Missing receipt for ${label}`);
    const receipt = formatTransactionReceipt(raw);
    assert.equal(receipt.transactionHash, recorded.hash);
    assert.equal(receipt.blockHash, tx.blockHash);
    assert.equal(receipt.status, 'success');
    assert.equal(getAddress(tx.from), getAddress(recorded.from));
    assert.equal(tx.nonce, recorded.nonce);
    if (recorded.calldataHash) {
      assert.equal(keccak256(tx.input), recorded.calldataHash);
      assert.equal(tx.to ? getAddress(tx.to) : null, recorded.expectedTo);
      assert.equal(tx.value, BigInt(recorded.valueWei));
    }
    assert.equal(receipt.blockNumber, BigInt(recorded.block));
    assert.equal(receipt.gasUsed, BigInt(recorded.gasUsed));
    assert.equal(receipt.effectiveGasPrice, BigInt(recorded.effectiveGasPriceWei));
    const operator = raw.operatorFee ? BigInt(raw.operatorFee)
      : BigInt(raw.operatorFeeConstant ?? 0) + receipt.gasUsed * BigInt(raw.operatorFeeScalar ?? 0) / 1_000_000n;
    const fee = receipt.gasUsed * receipt.effectiveGasPrice + BigInt(raw.l1Fee ?? 0) + operator;
    assert.equal(fee, BigInt(recorded.costWei));
    totalFees += fee;
    receipts[label] = receipt;
    const role = /^Fund (buyer|affiliate|creator|marketplace) gas$/.exec(label)?.[1];
    if (role) {
      assert.equal(getAddress(tx.to), getAddress(proof.actors[role]));
      assert.equal(tx.input, '0x');
      assert.ok(tx.value > 0n);
    }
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
  const read = (functionName, args, blockNumber) => client.readContract({ address: proof.vault, abi: vault.abi, functionName, args, blockNumber });
  const readToken = (functionName, args) => client.readContract({ address:proof.token, abi:asset.abi, functionName, args });
  const assetEvent = (receipt, eventName) => {
    assert.equal(getAddress(receipt.to),proof.token);
    const events = parseEventLogs({ abi:asset.abi,eventName,logs:receipt.logs.filter((log)=>getAddress(log.address)===proof.token) });
    assert.equal(events.length,1);
    return events[0].args;
  };
  const checkedTransfer = (receipt, from, to, value) => {
    const transfers = parseEventLogs({ abi: asset.abi, eventName: 'Transfer', logs: receipt.logs.filter((log) => getAddress(log.address) === proof.token) });
    assert.equal(transfers.length, 1, `Unexpected rUSD transfer count for ${receipt.transactionHash}`);
    assert.deepEqual(transfers[0].args, { from, to, value });
  };
  const verifiedCases = [];
  const state = (order, balances) => ({
    payment: order.terms.payment, refunded: order.refunded, withdrawn: order.withdrawn,
    vault: balances.vault, reserve: balances.obligation, originalEntitlements: balances.original,
    adjustedEntitlements: balances.adjusted, paid: order.paid, sharesBasisPoints: order.terms.shares,
    participants: order.terms.participants, status: order.status,
  });
  const labelCase = (label) => /^Settlement (\d+): /.exec(label)?.[1] ?? '02';
  const caseReceipts = async (id) => {
    const matches = Object.entries(receipts).filter(([label]) => !label.startsWith('Deploy ') && !label.endsWith(' gas') && labelCase(label) === id);
    const blocks = new Map();
    return Promise.all(matches.map(async ([label, receipt]) => {
      if (!blocks.has(receipt.blockNumber)) blocks.set(receipt.blockNumber, client.getBlock({ blockNumber: receipt.blockNumber, includeTransactions: false }));
      const block = await blocks.get(receipt.blockNumber);
      assert.equal(block.hash, receipt.blockHash);
      return { label, hash: receipt.transactionHash, block: receipt.blockNumber, timestamp: block.timestamp, status: receipt.status,
        target: getAddress(receipt.to) === proof.vault ? 'vault' : 'asset' };
    }));
  };
  assert.equal(await read('asset'), proof.token);
  assert.equal(await read('processor'), processor);
  assert.equal(await read('CIRCUIT_ID'), 1n);
  let agreement = null;
  if (receipts['Create agreement']) {
    const receipt = receipts['Create agreement'];
    const [event] = parseEventLogs({ abi: vault.abi, eventName: 'AgreementCreated', logs: receipt.logs.filter((log) => getAddress(log.address) === proof.vault) });
    assert.equal(event.args.merchant, getAddress(proof.dedicatedSigner));
    assert.equal(event.args.buyer, getAddress(proof.actors.buyer));
    assert.equal(event.args.orderId, BigInt(proof.orderId));
    const order = await read('getOrder', [event.args.orderId]);
    assert.equal(order.policy, event.args.policy);
    assert.equal(order.terms.buyer, event.args.buyer);
    assert.equal(order.terms.payment, 100_000_000n);
    assert.equal(order.terms.cap, 40_000_000n);
    assert.deepEqual(order.terms.participants.map((address) => getAddress(address)), ['dedicatedSigner', 'affiliate', 'creator', 'marketplace'].map((role) => getAddress(proof.actors[role] ?? proof.dedicatedSigner)));
    assert.deepEqual(order.terms.shares, [7000, 1500, 1000, 500]);
    agreement = { id: proof.orderId, status: order.status, hash: receipt.transactionHash, fundBy: order.terms.fundBy.toString(), refundBy: order.terms.refundBy.toString() };
  }
  const wallets = Object.fromEntries(await Promise.all(Object.entries(proof.actors).map(async ([role, address]) => {
    const [balance, latestNonce, pendingNonce] = await Promise.all([client.getBalance({ address }), client.getTransactionCount({address, blockTag:'latest'}), client.getTransactionCount({address, blockTag:'pending'})]);
    return [role, { address, balanceOkb: formatEther(balance), latestNonce, pendingNonce }];
  })));
  if (wallets.buyer) {
    wallets.buyer.claimed = await readToken('claimed',[wallets.buyer.address]);
    wallets.buyer.balanceRusdRaw = String(await readToken('balanceOf',[wallets.buyer.address]));
  }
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
    const [order, balances] = await Promise.all([read('getOrder', [id]), read('getBalances', [id])]);
    assert.equal(await read('orderForReference',[proof.dedicatedSigner,settlementReference('02')]),id);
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
    assert.deepEqual(assetEvent(receipts['Claim demonstration rUSD'],'Transfer'),{ from:zeroAddress,to:agreement.buyer,value:await readToken('FAUCET_AMOUNT') });
    assert.deepEqual(assetEvent(receipts['Approve payment'],'Approval'),{ owner:agreement.buyer,spender:proof.vault,value:order.terms.payment });
    assert.equal(checkedEvent('Fund 100 rUSD order', 'OrderFunded').amount, order.terms.payment);
    checkedTransfer(receipts['Fund 100 rUSD order'], agreement.buyer, proof.vault, order.terms.payment);
    assert.equal(checkedEvent('Request 20 rUSD refund', 'RefundRequested').amount, 20_000_000n);
    assert.equal(checkedEvent('Refund 20 rUSD', 'Refunded').total, 20_000_000n);
    const afterPartial = await read('getBalances',[id],receipts['Refund 20 rUSD'].blockNumber);
    assert.equal(afterPartial.vault,80_000_000n);
    assert.equal(afterPartial.obligation,20_000_000n);
    assert.deepEqual(afterPartial.adjusted,[56_000_000n,12_000_000n,8_000_000n,4_000_000n]);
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
    verifiedCases.push({ id:'02', orderId:proof.orderId, settlement:receipts['Finalize settlement'].transactionHash,
      ...state(order,balances), tapeOutAuthorizations:4, partialRefund:afterPartial, receipts:await caseReceipts('02') });
  }
  const buyer = proof.actors.buyer;
  for (const plan of scenarios) {
    const record = proof.scenarios?.[plan.id];
    if (!record?.finished) continue;
    const id = BigInt(record.orderId);
    const tx = (step) => {
      const receipt = receipts[`Settlement ${plan.id}: ${step}`];
      assert.equal(receipt?.transactionHash,record.steps[step]);
      return receipt;
    };
    const event = (step, eventName) => {
      const receipt = tx(step);
      assert.equal(getAddress(receipt.to),proof.vault);
      const values = parseEventLogs({ abi:vault.abi,eventName,logs:receipt.logs.filter((log)=>getAddress(log.address)===proof.vault) });
      assert.equal(values.length,1);
      assert.equal(values[0].args.orderId,id);
      return values[0].args;
    };
    const order = await read('getOrder',[id]);
    const balances = await read('getBalances',[id]);
    assert.equal(await read('orderForReference',[proof.dedicatedSigner,settlementReference(plan.id)]),id);
    assert.equal(order.status,4);
    assert.equal(order.terms.payment,plan.payment*unit);
    assert.equal(order.terms.cap,plan.cap*unit);
    assert.equal(order.terms.buyer,buyer);
    assert.deepEqual(order.terms.shares,[7000,3000,0,0]);
    assert.deepEqual(order.terms.participants,[proof.dedicatedSigner,proof.actors.affiliate,zeroAddress,zeroAddress]);
    assert.equal(event('agreement','AgreementCreated').policy,order.policy);
    assert.deepEqual(assetEvent(tx('approval'),'Approval'),{ owner:buyer,spender:proof.vault,value:order.terms.payment });
    assert.equal(event('payment','OrderFunded').amount,order.terms.payment);
    checkedTransfer(tx('payment'),buyer,proof.vault,order.terms.payment);
    if (plan.request) assert.equal(event('refund-request','RefundRequested').amount,plan.refunds[0]*unit);
    let refunded = 0n;
    for (const [index, amount] of plan.refunds.entries()) {
      const step = `refund-${index+1}`;
      refunded += amount*unit;
      assert.equal(event(step,'Refunded').total,refunded);
      checkedTransfer(tx(step),proof.vault,buyer,amount*unit);
      const after = await read('getBalances',[id],tx(step).blockNumber);
      const net = order.terms.payment-refunded;
      assert.deepEqual(after.adjusted,[net*7n/10n,net*3n/10n,0n,0n]);
      assert.equal(after.obligation,order.terms.cap-refunded);
    }
    const payout = (step, recipient, amount) => {
      const result = event(step,'Withdrawal');
      assert.deepEqual([result.participant,result.amount,result.circuitInput,result.circuitOutput],[recipient,amount*unit,3,1]);
      checkedTransfer(tx(step),proof.vault,recipient,amount*unit);
    };
    let reserveAfterFirstWithdrawal;
    if (plan.early) {
      payout('first-withdrawal',proof.dedicatedSigner,plan.early);
      assert.ok(tx('first-withdrawal').blockNumber < tx('refund-1').blockNumber);
      const reserve = await read('getBalances',[id],tx('first-withdrawal').blockNumber);
      assert.equal(reserve.obligation,plan.cap*unit);
      assert.equal(reserve.vault,(plan.payment-plan.early)*unit);
      assert.ok(reserve.vault>=reserve.obligation);
      reserveAfterFirstWithdrawal = { hash:tx('first-withdrawal').transactionHash, block:tx('first-withdrawal').blockNumber,
        withdrawn:plan.early*unit, vault:reserve.vault, reserve:reserve.obligation };
    }
    const merchantRemainder = plan.paid[0]-(plan.early??0n);
    if (merchantRemainder) payout('withdraw-merchant',proof.dedicatedSigner,merchantRemainder);
    if (plan.paid[1]) payout('withdraw-affiliate',proof.actors.affiliate,plan.paid[1]);
    event('close-protection','ProtectionClosed');
    assert.equal(event('settle','Settled').version,order.version);
    assert.equal(order.refunded,refunded);
    assert.equal(order.withdrawn,order.terms.payment-refunded);
    assert.deepEqual(order.paid,[...plan.paid.map((amount)=>amount*unit),0n,0n]);
    assert.equal(balances.vault,0n);
    assert.equal(balances.obligation,0n);
    verifiedCases.push({ id:plan.id, orderId:record.orderId, settlement:tx('settle').transactionHash, ...state(order,balances),
      tapeOutAuthorizations:Number(Boolean(plan.early))+Number(merchantRemainder>0n)+Number(plan.paid[1]>0n),
      reserveAfterFirstWithdrawal, receipts:await caseReceipts(plan.id) });
  }
  return { rpc, chainId: 196, block: (await client.getBlockNumber()).toString(), contracts, processor, circuitId: 1,
    signerBalanceOkb: formatEther(await client.getBalance({ address: proof.dedicatedSigner })),
    signerNonce: await client.getTransactionCount({ address: proof.dedicatedSigner, blockTag: 'pending' }),
    agreement, wallets, unconfirmed, verifiedCases:verifiedCases.sort((a,b)=>a.id.localeCompare(b.id)),
    tapeOutAuthorizations:verifiedCases.reduce((sum,c)=>sum+c.tapeOutAuthorizations,0),
    transactionCount: Object.keys(receipts).length, gasOkb: formatEther(totalFees), settlementOrder: proof.finished ? proof.orderId : null };
}

const results = await Promise.all(['https://rpc.xlayer.tech', 'https://xlayerrpc.okx.com'].map(verify));
assert.deepEqual(results[0].contracts, results[1].contracts);
assert.deepEqual(results[0].verifiedCases, results[1].verifiedCases);
assert.equal(results[0].transactionCount, results[1].transactionCount);
assert.equal(results[0].gasOkb, results[1].gasOkb);
console.log(JSON.stringify(results, (_key,value)=>typeof value==='bigint'?value.toString():value, 2));
