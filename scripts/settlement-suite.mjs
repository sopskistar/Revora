import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { encodeFunctionData, getAddress, keccak256, parseEventLogs, toHex, zeroAddress } from 'viem';
import { settlementReference } from '../src/settlement-references.mjs';

export const unit = 1_000_000n;
const shortId = (value) => keccak256(toHex(`Revora suite v1: ${value}`));
// Amounts are smallest units after conversion. Whole-token cases have exact 70/30 allocations.
export const scenarios = [
  { id:'01', title:'Standard settlement', payment:80n, cap:0n, refunds:[], paid:[56n,24n] },
  { id:'03', title:'Full customer refund', payment:50n, cap:50n, refunds:[50n], request:true, paid:[0n,0n] },
  { id:'04', title:'Sequential partial refunds', payment:100n, cap:30n, refunds:[10n,20n], paid:[49n,21n] },
  { id:'05', title:'Withdrawal before refund', payment:100n, cap:20n, refunds:[20n], early:56n, paid:[56n,24n] },
];

export async function runSettlementSuite({ client, proof, vaultAbi, assetAbi, send, save }) {
  const { vault, token, dedicatedSigner: merchant } = proof;
  const { buyer, affiliate } = proof.actors;
  const participants = [merchant, affiliate, zeroAddress, zeroAddress];
  const read = (functionName, args, blockNumber) => client.readContract({ address:vault, abi:vaultAbi, functionName, args, blockNumber });
  const call = (label, role, target, abi, functionName, args) => send(label, role, { to:target, data:encodeFunctionData({ abi, functionName, args }) });
  const getEvent = (receipt, eventName) => {
    const events = parseEventLogs({ abi:vaultAbi, eventName, logs:receipt.logs.filter(({ address }) => getAddress(address) === vault) });
    assert.equal(events.length, 1, eventName);
    return events[0].args;
  };
  proof.scenarios ??= {};
  for (const plan of scenarios) {
    const record = proof.scenarios[plan.id] ??= { steps:{}, checkpoints:{} };
    if (record.finished) continue;
    const checkpoint = async (stage, id, blockNumber, refunded, withdrawn, protectedAmount, paid) => {
      const [order, balance] = await Promise.all([read('getOrder',[id],blockNumber), read('getBalances',[id],blockNumber)]);
      assert.equal(order.refunded, refunded * unit, stage);
      assert.equal(order.withdrawn, withdrawn * unit, stage);
      assert.equal(balance.vault, (plan.payment - refunded - withdrawn) * unit, stage);
      assert.equal(balance.obligation, protectedAmount * unit, stage);
      const remaining = (plan.payment - refunded) * unit;
      assert.deepEqual(balance.adjusted, [remaining * 7n / 10n, remaining * 3n / 10n, 0n, 0n], stage);
      if (paid) assert.deepEqual(order.paid, [...paid.map((amount) => amount * unit),0n,0n], stage);
      record.checkpoints[stage] = { block:blockNumber.toString(), status:order.status, refunded:order.refunded, withdrawn:order.withdrawn, ...balance };
      await save();
    };
    const stage = async (step, role, target, abi, fn, args) => {
      const receipt = await call(`Settlement ${plan.id}: ${step}`, role, target, abi, fn, args);
      record.steps[step] = receipt.transactionHash;
      await save();
      return receipt;
    };
    const time = (await client.getBlock()).timestamp;
    const created = await stage('agreement', 'merchant', vault, vaultAbi, 'createAgreement', [{
      buyer, payment:plan.payment*unit, cap:plan.cap*unit, fundBy:time+86_400n,
      refundBy:time+604_800n, count:2, participants, shares:[7000, 3000, 0, 0], title:plan.title,
    }, settlementReference(plan.id)]);
    const event = getEvent(created, 'AgreementCreated');
    const id = event.orderId;
    assert.equal(event.buyer, buyer);
    assert.equal(event.merchant, merchant);
    record.orderId = id.toString();
    await save();
    await stage('approval', 'buyer', token, assetAbi, 'approve', [vault, plan.payment*unit]);
    const funded = await stage('payment', 'buyer', vault, vaultAbi, 'fund', [id, plan.payment*unit]);
    assert.equal(getEvent(funded, 'OrderFunded').amount, plan.payment*unit);
    await checkpoint('funded',id,funded.blockNumber,0n,0n,plan.cap,[0n,0n]);
    const versioned = async (step, role, fn, args) => stage(step, role, vault, vaultAbi, fn, [id, ...args, (await read('getOrder',[id])).version]);
    const withdraw = async (step, role, amount) => {
      const receipt = await versioned(step,role,'withdraw',[amount*unit]);
      const event = getEvent(receipt,'Withdrawal');
      const participant = role === 'merchant' ? merchant : affiliate;
      assert.deepEqual([event.orderId,event.participant,event.amount,event.circuitInput,event.circuitOutput], [id,participant,amount*unit,3,1]);
      return receipt;
    };
    if (plan.early) {
      const early = await withdraw('first-withdrawal','merchant',plan.early);
      await checkpoint('after-first-withdrawal',id,early.blockNumber,0n,plan.early,plan.cap,[plan.early,0n]);
    }
    if (plan.request) await versioned('refund-request','buyer','requestRefund',[plan.refunds[0]*unit,shortId(`${plan.id}:request`)]);
    let refunded = 0n;
    for (const [index, amount] of plan.refunds.entries()) {
      const step = `refund-${index+1}`;
      const receipt = await versioned(step,'merchant','refund',[amount*unit,shortId(`${plan.id}:${step}`)]);
      refunded += amount;
      assert.equal(getEvent(receipt,'Refunded').total,refunded*unit);
      await checkpoint(step,id,receipt.blockNumber,refunded,plan.early??0n,plan.cap-refunded,[plan.early??0n,0n]);
    }
    await versioned('close-protection','merchant','closeProtection',[]);
    for (const [index, role] of ['merchant','affiliate'].entries()) {
      const rest = plan.paid[index] - (index === 0 ? plan.early??0n : 0n);
      if (rest > 0n) await withdraw(`withdraw-${role}`,role,rest);
    }
    const settled = await versioned('settle','merchant','settle',[]);
    assert.equal(getEvent(settled,'Settled').orderId,id);
    await checkpoint('final',id,settled.blockNumber,refunded,plan.payment-refunded,0n,plan.paid);
    assert.equal(record.checkpoints.final.status,4);
    record.finished = true;
    await save();
  }
}

export async function loadSuiteArtifacts() {
  const artifact = async (name) => JSON.parse(await readFile(`out-contracts/${name}.sol/${name}.json`,'utf8')).abi;
  const [vaultAbi,assetAbi] = await Promise.all([artifact('RevoraVault'),artifact('RevoraTestAsset')]);
  return { vaultAbi, assetAbi };
}
