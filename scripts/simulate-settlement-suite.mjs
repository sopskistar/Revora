import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { createServer } from 'node:net';
import { setTimeout as sleep } from 'node:timers/promises';
import { pathToFileURL } from 'node:url';
import { readFile } from 'node:fs/promises';
import { createPublicClient, createWalletClient, http, encodeFunctionData, formatEther, parseAbi } from 'viem';
import { foundry } from 'viem/chains';
import { loadSuiteArtifacts, runSettlementSuite } from './settlement-suite.mjs';

export async function estimateSuite({ proof, live, vaultAbi, assetAbi, gasPrice, rollupFeeBound, allowForkClaim = false }) {
  const server = createServer();
  await new Promise((resolve, reject) => server.once('error', reject).listen(0, '127.0.0.1', resolve));
  const { port } = server.address();
  await new Promise((resolve) => server.close(resolve));
  const block = await live.getBlockNumber();
  assert.equal(await live.getChainId(), 196);
  const buyerAddress = proof.actors.buyer;
  const tokenRead = (functionName) => live.readContract({ address:proof.token,abi:assetAbi,functionName,args:[buyerAddress],blockNumber:block });
  const [buyerTokenBalance, buyerClaimed] = await Promise.all([tokenRead('balanceOf'),tokenRead('claimed')]);
  if (!allowForkClaim) assert.ok(buyerClaimed,'The canonical buyer has not claimed rUSD');
  const fork = spawn(process.env.REVORA_ANVIL || 'anvil', ['--fork-url', live.transport.url, '--fork-block-number', String(block), '--chain-id', '31337', '--host', '127.0.0.1', '--port', String(port), '--silent'], { stdio:['ignore','ignore','inherit'] });
  let failure;
  fork.once('error', (cause) => { failure = cause; });
  const transport = http(`http://127.0.0.1:${port}`, { retryCount:0, timeout:45_000 });
  const client = createPublicClient({ transport });
  const wallet = createWalletClient({ chain:foundry, transport });
  const copy = structuredClone(proof);
  const estimates = [];
  const addresses = { ...proof.actors, merchant: proof.dedicatedSigner };
  try {
    let chainId;
    for (let attempt=0; attempt<30; attempt++) {
      if (failure) throw failure;
      if (fork.exitCode !== null) throw new Error('The isolated fork exited before starting');
      try { chainId = await client.getChainId(); break; } catch { await sleep(500); }
    }
    assert.equal(chainId,31337,'Suite simulation requires an isolated Anvil chain');
    assert.equal(await client.getBlockNumber(),block,'Unexpected fork point');
    for (const address of [addresses.merchant, addresses.buyer, addresses.affiliate]) {
      assert.ok(address,'A required role is missing');
      await client.request({ method:'anvil_impersonateAccount', params:[address] });
    }
    const send = async (label, role, { to, data }) => {
      const existing = copy.transactions[label];
      if (existing?.hash) return live.getTransactionReceipt({ hash:existing.hash });
      assert.ok(!existing,`Reconcile ${label} before simulating or sending`);
      const account = addresses[role];
      const estimated = await client.estimateGas({ account, to, data });
      const gasLimit = (estimated * 135n + 99n) / 100n;
      const rollup = await rollupFeeBound(BigInt((data.length-2)/2+200),gasLimit);
      const maxFee = gasLimit*gasPrice+rollup;
      const hash = await wallet.sendTransaction({ account, to, data, gas:gasLimit, gasPrice, type:'legacy' });
      const receipt = await client.waitForTransactionReceipt({ hash });
      assert.equal(receipt.status,'success',label);
      copy.transactions[label] = { hash };
      estimates.push({ label, role, gasUsed:receipt.gasUsed, gasLimit, maxFee });
      console.error(`Fork verified ${label} (${receipt.gasUsed} gas).`);
      return receipt;
    };
    if (allowForkClaim) {
      const claimed = await client.readContract({ address:proof.token, abi:assetAbi, functionName:'claimed', args:[addresses.buyer] });
      if (!claimed) await send('Fork-only rUSD setup','buyer',{ to:proof.token,data:encodeFunctionData({abi:assetAbi,functionName:'claim'}) });
    }
    // Newly simulated operations have no confirmed-history entries in the source proof.
    await runSettlementSuite({ client, proof:copy, vaultAbi, assetAbi, send, save:async()=>{} });
    const feesByRole = {};
    for (const { role,maxFee } of estimates) feesByRole[role] = (feesByRole[role]??0n)+maxFee;
    const wallets = {};
    for (const [role, maxFee] of Object.entries(feesByRole)) {
      const address = addresses[role];
      const [balance,latestNonce,pendingNonce] = await Promise.all([live.getBalance({ address }),
        live.getTransactionCount({ address,blockTag:'latest' }),live.getTransactionCount({ address,blockTag:'pending' })]);
      assert.equal(pendingNonce,latestNonce,`${role} has a pending transaction`);
      assert.ok(balance >= maxFee,`${role} has ${formatEther(balance)} OKB and needs ${formatEther(maxFee)} OKB for the buffered suite`);
      wallets[role] = { address:addresses[role], balance, maxFee };
    }
    const maxFee = estimates.reduce((sum,row)=>sum+row.maxFee,0n);
    const simulatedCases = Object.fromEntries(Object.entries(copy.scenarios).map(([id, record]) => [id, {
      final:record.checkpoints.final, reserveAfterFirstWithdrawal:record.checkpoints['after-first-withdrawal']?.obligation,
    }]));
    return { environment:'Isolated X Layer mainnet fork', block, maxFee, wallets, buyerTokenBalance, buyerClaimed, estimates, simulatedCases };
  } finally { fork.kill(); }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const proof = JSON.parse(await readFile('evidence/xlayer-mainnet-settlement.json','utf8'));
  const live = createPublicClient({ transport:http('https://rpc.xlayer.tech') });
  const gasPrice = (await live.getGasPrice())*12n/10n+1n;
  const feeAbi = parseAbi(['function getL1FeeUpperBound(uint256) view returns (uint256)','function getOperatorFee(uint256) view returns (uint256)']);
  const oracleFee = (functionName, arg) => live.readContract({ address:'0x420000000000000000000000000000000000000F',abi:feeAbi,functionName,args:[arg] });
  const rollupFeeBound = async (size,gas) => (await oracleFee('getL1FeeUpperBound',size))+(await oracleFee('getOperatorFee',gas));
  const report = await estimateSuite({proof,live,...await loadSuiteArtifacts(),gasPrice,rollupFeeBound,allowForkClaim:!proof.finished});
  console.log(JSON.stringify(report,(_key,value)=>typeof value==='bigint'?value.toString():value,2));
}
