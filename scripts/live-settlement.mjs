/**
 * Broadcast Revora's canonical demonstration from a dedicated gas wallet.
 * The default action is read-only preflight; --broadcast enables settlement.
 */
import { execFile, spawn } from "node:child_process";
import { promisify } from "node:util";
import { access, readFile, rename, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { homedir } from "node:os";
import {
  createPublicClient, createWalletClient, defineChain, encodeDeployData, encodeFunctionData,
  formatEther, getAddress, http, keccak256, parseAbi, parseEventLogs, toHex, zeroHash,
} from "viem";
import { runSettlementSuite } from "./settlement-suite.mjs";
import { estimateSuite } from "./simulate-settlement-suite.mjs";

const cast = promisify(execFile);
const local = process.argv.includes("--local");
const broadcast = process.argv.includes("--broadcast");
const prepareRoles = process.argv.includes("--prepare-roles");
const deployOnly = process.argv.includes("--deploy-only");
const resume = process.argv.includes("--resume");
const suite = process.argv.includes("--suite");
const rpcUrl = local ? (process.env.REVORA_E2E_RPC || "http://127.0.0.1:8545") : "https://rpc.xlayer.tech";
const chain = defineChain({
  id: local ? 31337 : 196,
  name: local ? "Local X Layer fork" : "X Layer mainnet",
  nativeCurrency: { name: "OKB", symbol: "OKB", decimals: 18 },
  rpcUrls: { default: { http: [rpcUrl] } },
});
const transport = http();
const client = createPublicClient({ chain, transport });
const processor = getAddress("0xB04EB79D1A5EECaabAAfF7B77d7c27578EE693FF");
const budget = 5_000_000_000_000_000n;
const feeOracle = "0x420000000000000000000000000000000000000F";
const feeAbi = parseAbi([
  "function getL1FeeUpperBound(uint256 unsignedTxSize) view returns (uint256)",
  "function getOperatorFee(uint256 gasUsed) view returns (uint256)",
]);
const xlayer = "https://www.okx.com/web3/explorer/xlayer";
const proofFile = resolve(local ? "evidence/local-script-settlement.json" : "evidence/xlayer-mainnet-settlement.json");
const accountName = "revora-deployer";
const unit = 1_000_000n;
const recipientRoles = ["affiliate", "creator", "marketplace"];
const labels = ["buyer", ...recipientRoles];
const roleKeystore = (role) => `revora-${role}`;
const stringify = (value) => JSON.stringify(value, (_key, item) => typeof item === "bigint" ? item.toString() : item, 2) + "\n";
const requireCheck = (condition, message) => { if (!condition) throw new Error(message); };

function interactiveCast(args) {
  return new Promise((resolveOutput, reject) => {
    // Foundry reads the password directly from the controlling terminal.
    const { ETH_PASSWORD, ETH_PASSWORD_FILE, CAST_PASSWORD, ...env } = process.env;
    const command = spawn("cast", args, { env, stdio: ["inherit", "pipe", "pipe"] });
    let output = "";
    let diagnostic = "";
    command.stdout.setEncoding("utf8").on("data", (chunk) => { output += chunk; });
    command.stderr.setEncoding("utf8").on("data", (chunk) => {
      diagnostic = (diagnostic + chunk).slice(-4096);
      process.stderr.write(chunk);
    });
    command.on("error", reject);
    command.on("close", (code) => {
      if (code === 0) resolveOutput(output.trim());
      else {
        const failure = new Error(`Interactive Foundry command ended with status ${code}`);
        failure.beforeSigning = /Failed to decrypt keystore: incorrect password/i.test(diagnostic);
        reject(failure);
      }
    });
  });
}
async function saveJson(path, value, mode = 0o644) {
  await writeFile(path + ".tmp", stringify(value), { mode });
  await rename(path + ".tmp", path);
}
async function readJson(path) {
  try { return JSON.parse(await readFile(path, "utf8")); }
  catch (cause) { if (cause.code === "ENOENT") return null; throw cause; }
}
async function artifact(name) {
  return readJson(resolve(`out-contracts/${name}.sol/${name}.json`));
}

requireCheck(!prepareRoles || (!local && !broadcast), "Prepare roles as a separate, offline step");
requireCheck(!deployOnly || (!local && broadcast), "Use --deploy-only with --broadcast on X Layer mainnet");
if (prepareRoles) {
  requireCheck(process.stdin.isTTY, "Use an interactive terminal to prepare encrypted role keystores");
  const directory = resolve(homedir(), ".foundry/keystores");
  process.umask(0o077);
  for (const label of labels) {
    const name = roleKeystore(label);
    try { await access(resolve(directory, name)); }
    catch (cause) {
      if (cause.code !== "ENOENT") throw cause;
      console.log(`Set a hidden keystore password for ${label}.`);
      await interactiveCast(["wallet", "new", "--eoa", directory, name]);
    }
    console.log(`Unlock ${name} to derive its public address.`);
    const address = getAddress(await interactiveCast(["wallet", "address", "--account", name]));
    console.log(`${label}: ${address}`);
  }
  process.exit(0);
}

requireCheck(await client.getChainId() === chain.id, "Unexpected chain ID");
const [latest, marketGasPrice] = await Promise.all([client.getBlock(), client.getGasPrice()]);
const processorCode = await client.getCode({ address: processor });
requireCheck(processorCode && processorCode !== "0x", "The registered processor has no code");
console.log(`${chain.name} · block ${latest.number} · quoted gas price ${marketGasPrice} wei · budget ${formatEther(budget)} OKB`);

const localWallet = local ? createWalletClient({ chain, transport }) : null;
const localAccounts = localWallet ? await localWallet.getAddresses() : [];
const signer = local ? localAccounts[5] : process.env.REVORA_DEPLOYER_ADDRESS;
const existing = await readJson(proofFile);
requireCheck(!resume || (!local && broadcast && !deployOnly && existing?.vault && existing?.token && existing.transactions["Create agreement"]?.hash), "--resume requires the existing mainnet vault, asset and agreement checkpoint");
requireCheck(!suite || (!local && broadcast && !deployOnly && !resume && existing?.finished
  && existing.transactions['Deploy test asset']?.hash && existing.transactions['Deploy settlement vault']?.hash
  && labels.every((label) => existing.transactions[`Fund ${label} gas`]?.hash)),
"--suite requires the completed canonical mainnet checkpoint and existing funded roles");
if (!broadcast) {
  if (signer) {
    const address = getAddress(signer);
    const [balance, latestNonce, pendingNonce, code] = await Promise.all([
      client.getBalance({ address }),
      client.getTransactionCount({ address, blockTag: "latest" }),
      client.getTransactionCount({ address, blockTag: "pending" }),
      client.getCode({ address }),
    ]);
    console.log(`Dedicated signer ${address}: ${formatEther(balance)} OKB; latest nonce ${latestNonce}; pending nonce ${pendingNonce}; code ${code && code !== "0x" ? "present" : "none"}`);
    console.log(`Settlement checkpoint: ${existing ? proofFile : "none on disk"}`);
  }
  process.exit(0);
}
requireCheck(signer, "Set REVORA_DEPLOYER_ADDRESS to the dedicated signer's public address");
const merchant = getAddress(signer);
if (existing) {
  requireCheck(existing.chainId === chain.id && existing.dedicatedSigner === merchant, "Existing proof belongs to a different deployment or signer");
  if (existing.finished && !suite) {
    console.log(`Recorded settlement already complete: ${proofFile}`);
    process.exit(0);
  }
}
if (!local) {
  requireCheck(process.stdin.isTTY, "Use an interactive terminal to unlock the dedicated keystore");
  if (!existing?.vault) {
    const unlocked = await interactiveCast(["wallet", "address", "--account", accountName]);
    requireCheck(getAddress(unlocked) === merchant, "The keystore does not match REVORA_DEPLOYER_ADDRESS");
  }
  const [confirmedNonce, pendingNonce] = await Promise.all([
    client.getTransactionCount({ address: merchant, blockTag: "latest" }),
    client.getTransactionCount({ address: merchant, blockTag: "pending" }),
  ]);
  requireCheck(confirmedNonce === pendingNonce, "The dedicated signer has pending transactions. Reconcile them before continuing.");
  requireCheck(existing || confirmedNonce === 0, "Signer has prior mainnet writes and no settlement checkpoint. Reconcile its transaction history before deploying.");
  requireCheck(await client.getBalance({ address: merchant }) <= budget, "Dedicated signer balance exceeds 0.005 OKB. This script requires a physically capped funding wallet.");
}
const assetArtifact = await artifact("RevoraTestAsset");
const vaultArtifact = await artifact("RevoraVault");
requireCheck(assetArtifact && vaultArtifact, "Build the Foundry artifacts before broadcasting");

const actors = {};
const proof = existing ?? {
  network: chain.name,
  chainId: chain.id,
  dedicatedSigner: merchant,
  sourceCommit: (await cast("git", ["rev-parse", "HEAD"])).stdout.trim(),
  processor,
  circuitId: 1,
  budgetWei: budget.toString(),
  demoAsset: "Unbacked rUSD on X Layer",
  actors: {},
  transactions: {},
};
const save = () => saveJson(proofFile, proof);
const friendly = (value) => local ? value : `${xlayer}/tx/${value}`;
const spent = () => Object.values(proof.transactions).reduce((total, transaction) => total + BigInt(transaction.costWei ?? "0"), 0n);

async function rollupFeeBound(transactionBytes, gas) {
  if (local) return 0n;
  const options = { address: feeOracle, abi: feeAbi };
  const [dataFee, operatorFee] = await Promise.all([
    client.readContract({ ...options, functionName: "getL1FeeUpperBound", args: [transactionBytes] }),
    client.readContract({ ...options, functionName: "getOperatorFee", args: [gas] }),
  ]);
  return dataFee + operatorFee;
}

async function confirm(label, hash) {
  const receipt = await client.waitForTransactionReceipt({ hash, timeout: 120_000 });
  const raw = await client.request({ method: "eth_getTransactionReceipt", params: [hash] });
  const l1Fee = raw && "l1Fee" in raw && raw.l1Fee ? BigInt(raw.l1Fee) : 0n;
  const operatorFee = raw?.operatorFee
    ? BigInt(raw.operatorFee)
    : BigInt(raw?.operatorFeeConstant ?? 0) + receipt.gasUsed * BigInt(raw?.operatorFeeScalar ?? 0) / 1_000_000n;
  const cost = receipt.gasUsed * receipt.effectiveGasPrice + l1Fee + operatorFee;
  const recorded = proof.transactions[label];
  const tx = await client.getTransaction({ hash });
  requireCheck(getAddress(tx.from) === getAddress(recorded.from) && tx.nonce === recorded.nonce, `${label} sender or nonce mismatch`);
  if (recorded.calldataHash) requireCheck(keccak256(tx.input) === recorded.calldataHash
    && (tx.to ? getAddress(tx.to) : null) === recorded.expectedTo && tx.value === BigInt(recorded.valueWei), `${label} does not match its signed intent`);
  proof.transactions[label] = {
    ...proof.transactions[label], hash, url: friendly(hash), block: receipt.blockNumber.toString(),
    status: receipt.status, gasUsed: receipt.gasUsed.toString(), effectiveGasPriceWei: receipt.effectiveGasPrice.toString(),
    additionalL1FeeWei: l1Fee.toString(), operatorFeeWei: operatorFee.toString(), costWei: cost.toString(), contractAddress: receipt.contractAddress,
  };
  proof.totalGasWei = spent().toString();
  await save();
  requireCheck(receipt.status === "success", `${label} reverted. Review its receipt before resuming.`);
  requireCheck(spent() <= budget, "Recorded fee exceeded authorized budget");
  console.log(`${label}: ${hash} (${formatEther(cost)} OKB)`);
  return receipt;
}

async function send(label, from, { to, data = "0x", value = 0n }) {
  if (proof.transactions[label]?.hash) return confirm(label, proof.transactions[label].hash);
  const account = from === "merchant" ? { address: merchant } : actors[from];
  const attempted = proof.transactions[label];
  if (attempted) {
    // Only the owner-reported, pre-signing failure in the legacy claim checkpoint can be recovered this way.
    requireCheck(resume && label === "Claim demonstration rUSD" && attempted.from === account.address && attempted.nonce === 0,
      `${label} was attempted without a saved hash. Reconcile that transaction before continuing.`);
    const recoveryClients = [client, createPublicClient({ chain, transport: http("https://xlayerrpc.okx.com") })];
    const snapshots = await Promise.all(recoveryClients.map(async (rpc) => {
      const [chainId, latestNonce, pendingNonce, claimed, block] = await Promise.all([
        rpc.getChainId(), rpc.getTransactionCount({ address: account.address, blockTag: "latest" }),
        rpc.getTransactionCount({ address: account.address, blockTag: "pending" }),
        rpc.readContract({ address: to, abi: assetArtifact.abi, functionName: "claimed", args: [account.address] }),
        rpc.getBlockNumber(),
      ]);
      requireCheck(chainId === 196 && latestNonce === attempted.nonce && pendingNonce === attempted.nonce && !claimed,
        "Buyer claim recovery is ambiguous. Keep the checkpoint and reconcile the chain state.");
      return { chainId, latestNonce, pendingNonce, claimed, block };
    }));
    proof.recoveredAttempts ??= [];
    proof.recoveredAttempts.push({ label, ...attempted, reason: "Owner-reported keystore authentication failure before signing", snapshots });
    delete proof.transactions[label];
    await save();
  }
  const estimate = await client.estimateGas({ account: account.address, to, data, value });
  const gas = (estimate * 125n + 99n) / 100n;
  const currentPrice = local ? ((await client.getBlock()).baseFeePerGas ?? marketGasPrice) : await client.getGasPrice();
  const gasPrice = currentPrice * 12n / 10n + 1n;
  // Reserve space for a signed legacy transaction envelope above the calldata size.
  const maxRollupFeeWei = await rollupFeeBound(BigInt((data.length - 2) / 2 + 200), gas);
  const maxCost = gas * gasPrice + maxRollupFeeWei;
  requireCheck(spent() + maxCost <= budget, `${label} exceeds remaining gas budget`);
  requireCheck(await client.getBalance({ address: account.address }) >= maxCost + value, `${from} has insufficient approved gas funding`);
  const [nonce, confirmedNonce] = await Promise.all(['pending','latest'].map((blockTag) => client.getTransactionCount({ address: account.address, blockTag })));
  requireCheck(nonce === confirmedNonce, `${from} has a pending transaction. Reconcile it before signing.`);
  proof.transactions[label] = { gasEstimate: estimate.toString(), gasLimit: gas.toString(), maxGasPriceWei: gasPrice.toString(), maxRollupFeeWei: maxRollupFeeWei.toString(), from: account.address, nonce,
    expectedTo: to ? getAddress(to) : null, calldataHash: keccak256(data), valueWei: value.toString() };
  await save();

  let hash;
  if (localWallet) {
    hash = await localWallet.sendTransaction({ account: account.address, to, data, value, gas, gasPrice, nonce, type: "legacy" });
  } else {
    const name = from === "merchant" ? accountName : roleKeystore(from);
    console.log(`${label}: unlock ${name} to sign on X Layer mainnet.`);
    const args = [
      "send", "--rpc-url", rpcUrl, "--account", name, "--from", account.address,
      "--legacy", "--gas-limit", gas.toString(), "--gas-price", gasPrice.toString(),
      "--nonce", String(nonce), "--value", value.toString(), "--async",
      ...(to ? [to, "--data", data] : ["--create", data]),
    ];
    try { hash = await interactiveCast(args); }
    catch (cause) {
      if (cause.beforeSigning) {
        proof.recoveredAttempts ??= [];
        proof.recoveredAttempts.push({ label, ...proof.transactions[label], reason: "Foundry rejected the keystore password before signing" });
        delete proof.transactions[label];
        await save();
      }
      throw cause;
    }
  }
  requireCheck(/^0x[0-9a-fA-F]{64}$/.test(hash), `Unexpected transaction hash format for ${label}`);
  proof.transactions[label].hash = hash;
  await save();
  return confirm(label, hash);
}

if (!local && !Object.keys(proof.transactions).length) {
  const livePrice = await client.getGasPrice();
  const planningGas = 8_000_000n;
  const planningCost = planningGas * (livePrice * 12n / 10n + 1n) + 20n * await rollupFeeBound(25_000n, planningGas);
  const roleGrants = BigInt(labels.length) * 1_000_000n * (livePrice * 2n + 1n);
  requireCheck(planningCost <= budget, "Projected full demonstration exceeds the authorized gas budget");
  requireCheck(await client.getBalance({ address: merchant }) >= planningCost + roleGrants, "Dedicated signer balance is below the buffered lifecycle and role funding requirement");
  console.log(`Full lifecycle fee allowance: ${formatEther(planningCost)} OKB; role gas funding: up to ${formatEther(roleGrants)} OKB.`);
}
const assetDeployment = await send("Deploy test asset", "merchant", {
  data: encodeDeployData({ abi: assetArtifact.abi, bytecode: assetArtifact.bytecode.object }),
});
const token = getAddress(assetDeployment.contractAddress);
const vaultDeployment = await send("Deploy settlement vault", "merchant", {
  data: encodeDeployData({ abi: vaultArtifact.abi, bytecode: vaultArtifact.bytecode.object, args: [token, processor] }),
});
const vault = getAddress(vaultDeployment.contractAddress);
proof.token = token;
proof.vault = vault;
proof.vaultDeploymentBlock = vaultDeployment.blockNumber.toString();
await save();

if (deployOnly) {
  console.log(`Deployment saved to ${proofFile}. Vault ${vault}; asset ${token}.`);
  process.exit(0);
}

for (const [index, label] of labels.entries()) {
  let address = local ? localAccounts[index + 6] : proof.actors[label];
  if (!address) {
    const name = roleKeystore(label);
    console.log(`Unlock ${name} to verify its public address.`);
    address = getAddress(await interactiveCast(["wallet", "address", "--account", name]));
  }
  requireCheck(!proof.actors[label] || proof.actors[label] === address, "Role keystore is incompatible with the existing settlement proof");
  actors[label] = { address };
}
requireCheck(new Set([merchant, ...Object.values(actors).map(({ address }) => address)]).size === labels.length + 1, "Settlement roles must use distinct wallets");
proof.actors = Object.fromEntries(labels.map((label) => [label, actors[label].address]));
await save();

if (!local && !suite) {
  const gasPrice = await client.getGasPrice();
  // One grant per role. This is a transfer of unspent gas funds inside the originally funded cap.
  const stipend = 1_000_000n * (gasPrice * 2n + 1n);
  for (const label of labels) await send(`Fund ${label} gas`, "merchant", { to: actors[label].address, value: stipend });
}
const assetCall = (label, from, functionName, args = []) => send(label, from, {
  to: token, data: encodeFunctionData({ abi: assetArtifact.abi, functionName, args }),
});
const vaultCall = (label, from, functionName, args) => send(label, from, {
  to: vault, data: encodeFunctionData({ abi: vaultArtifact.abi, functionName, args }),
});
const readVault = (functionName, args) => client.readContract({ address: vault, abi: vaultArtifact.abi, functionName, args });
if (suite) {
  const gasPrice = (await client.getGasPrice()) * 12n / 10n + 1n;
  const assets = { vaultAbi:vaultArtifact.abi, assetAbi:assetArtifact.abi };
  const simulation = await estimateSuite({ proof, live:client, ...assets, gasPrice, rollupFeeBound });
  requireCheck(spent() + simulation.maxFee <= budget, "The simulated remaining suite would exceed the authorized aggregate gas budget");
  console.log(`Isolated fork at block ${simulation.block}: ${simulation.estimates.length} remaining operations, buffered fee ${formatEther(simulation.maxFee)} OKB.`);
  if (simulation.estimates.length) {
    proof.suitePreflight = simulation;
    await save();
  }
  await runSettlementSuite({ client, proof, ...assets, send, save });
  console.log(`Suite evidence saved. Aggregate confirmed gas: ${formatEther(spent())} OKB.`);
  process.exit(0);
}
const versioned = async (label, from, fn, args, orderId) => {
  const version = (await readVault("getOrder", [orderId])).version;
  return vaultCall(label, from, fn, [orderId, ...args, version]);
};
const key = (label) => keccak256(toHex(`Revora canonical demonstration v1: ${label}`));
const buyer = actors.buyer.address;
const participantAddresses = [merchant, ...recipientRoles.map((role) => actors[role].address)];
const current = (await client.getBlock()).timestamp;
const terms = {
  buyer, payment: 100n * unit, cap: 40n * unit, fundBy: current + 86_400n,
  refundBy: current + 604_800n, count: 4, participants: participantAddresses,
  shares: [7000, 1500, 1000, 500], title: "Digital creator kit",
};
const agreement = await vaultCall("Create agreement", "merchant", "createAgreement", [terms, key("order")]);
const [created] = parseEventLogs({ abi: vaultArtifact.abi, eventName: "AgreementCreated", logs: agreement.logs });
const id = created.args.orderId;
proof.orderId = id.toString();
await assetCall("Claim demonstration rUSD", "buyer", "claim");
await assetCall("Approve payment", "buyer", "approve", [vault, 100n * unit]);
await vaultCall("Fund 100 rUSD order", "buyer", "fund", [id, 100n * unit]);

if (!proof.rejectedWithdrawal) {
  const quote = await readVault("previewWithdrawal", [id, merchant, 43n * unit]);
  requireCheck(quote.output === 0 && quote.available === 42n * unit && quote.obligation === 40n * unit, "Unexpected unsafe withdrawal quote");
  let rejected = false;
  try {
    await client.simulateContract({
      address: vault, abi: vaultArtifact.abi, account: merchant,
      functionName: "withdraw", args: [id, 43n * unit, quote.version],
    });
  } catch (cause) {
    rejected = cause.walk?.((item) => item.data?.errorName === "WithdrawalDenied")?.data?.errorName === "WithdrawalDenied";
  }
  requireCheck(rejected, "Unsafe withdrawal did not produce the expected simulation revert");
  proof.rejectedWithdrawal = { type: "read-only quote and reverting eth_call simulation", txHash: null, requested: "43 rUSD", quote };
  await save();
}

await versioned("Request 20 rUSD refund", "buyer", "requestRefund", [20n * unit, key("request")], id);
await versioned("Refund 20 rUSD", "merchant", "refund", [20n * unit, key("partial")], id);
if (!proof.partial) {
  const balances = await readVault("getBalances", [id]);
  requireCheck(balances.adjusted.every((item, i) => item === [56n, 12n, 8n, 4n][i] * unit), "Unexpected adjusted entitlements");
  requireCheck(balances.obligation === 20n * unit, "Unexpected outstanding reserve");
  proof.partial = balances;
  await save();
}
for (const [index, role] of ["merchant", ...recipientRoles].entries()) {
  const amount = [42n, 9n, 6n, 3n][index] * unit;
  const receipt = await versioned(`Withdraw ${amount / unit} rUSD as ${role}`, role, "withdraw", [amount], id);
  const [event] = parseEventLogs({ abi: vaultArtifact.abi, eventName: "Withdrawal", logs: receipt.logs.filter((log) => getAddress(log.address) === vault) });
  requireCheck(event?.args.orderId === id && event.args.participant === participantAddresses[index] && event.args.amount === amount && event.args.circuitInput === 3 && event.args.circuitOutput === 1, `Unexpected TapeOut withdrawal event for ${role}`);
  proof.tapeOutWithdrawals ??= {};
  proof.tapeOutWithdrawals[role] = { hash: receipt.transactionHash, ...event.args };
  await save();
}
await versioned("Refund remaining 20 rUSD", "merchant", "refund", [20n * unit, key("remaining")], id);
await versioned("Close protection", "merchant", "closeProtection", [], id);
await versioned("Finalize settlement", "merchant", "settle", [], id);
const [settled, balances] = await Promise.all([readVault("getOrder", [id]), readVault("getBalances", [id])]);
requireCheck(settled.status === 4 && settled.refunded === 40n * unit && settled.withdrawn === 60n * unit && balances.vault === 0n, "Final reconciliation did not match");
requireCheck(settled.requestId === zeroHash, "There is an unresolved request");
proof.reconciliation = { payment: "100 rUSD", refunds: "40 rUSD", withdrawals: "60 rUSD", vault: "0 rUSD" };
proof.finished = new Date().toISOString();
await save();
console.log(`Evidence written to ${proofFile}. Total gas: ${formatEther(spent())} OKB.`);
