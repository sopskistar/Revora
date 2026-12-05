/**
 * Broadcast Revora's canonical demonstration from a dedicated gas wallet.
 * The default action is read-only preflight; --broadcast enables settlement.
 */
import { execFile, spawn } from "node:child_process";
import { promisify } from "node:util";
import { mkdir, readFile, rename, writeFile, chmod } from "node:fs/promises";
import { resolve } from "node:path";
import { homedir } from "node:os";
import {
  createPublicClient, createWalletClient, defineChain, encodeDeployData, encodeFunctionData,
  formatEther, getAddress, http, keccak256, parseEventLogs, toHex, zeroHash,
} from "viem";
import { generatePrivateKey, privateKeyToAccount } from "viem/accounts";

const cast = promisify(execFile);
const local = process.argv.includes("--local");
const broadcast = process.argv.includes("--broadcast");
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
const xlayer = "https://www.okx.com/web3/explorer/xlayer";
const dataDir = local ? resolve("/tmp/revora-local-script") : resolve(homedir(), ".config/revora");
const actorFile = resolve(dataDir, "demo-roles.json");
const proofFile = resolve(local ? "evidence/local-script-settlement.json" : "evidence/xlayer-mainnet-settlement.json");
const accountName = "revora-deployer";
const unit = 1_000_000n;
const recipientRoles = ["affiliate", "creator", "marketplace"];
const labels = ["buyer", ...recipientRoles];
const stringify = (value) => JSON.stringify(value, (_key, item) => typeof item === "bigint" ? item.toString() : item, 2) + "\n";
const requireCheck = (condition, message) => { if (!condition) throw new Error(message); };

function interactiveCast(args) {
  return new Promise((resolveOutput, reject) => {
    const command = spawn("cast", args, { stdio: ["inherit", "pipe", "inherit"] });
    let output = "";
    command.stdout.setEncoding("utf8").on("data", (chunk) => { output += chunk; });
    command.on("error", reject);
    command.on("close", (code) => {
      if (code === 0) resolveOutput(output.trim());
      else reject(new Error(`Interactive Foundry command ended with status ${code}`));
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

requireCheck(await client.getChainId() === chain.id, "Unexpected chain ID");
const [latest, marketGasPrice] = await Promise.all([client.getBlock(), client.getGasPrice()]);
const processorCode = await client.getCode({ address: processor });
requireCheck(processorCode && processorCode !== "0x", "The registered processor has no code");
console.log(`${chain.name} · block ${latest.number} · quoted gas price ${marketGasPrice} wei · budget ${formatEther(budget)} OKB`);

const localWallet = local ? createWalletClient({ chain, transport }) : null;
const localAccounts = localWallet ? await localWallet.getAddresses() : [];
const signer = local ? localAccounts[5] : process.env.REVORA_DEPLOYER_ADDRESS;
if (!broadcast) {
  if (signer) {
    const balance = await client.getBalance({ address: getAddress(signer) });
    console.log(`Dedicated signer balance: ${formatEther(balance)} OKB`);
  }
  process.exit(0);
}
requireCheck(signer, "Set REVORA_DEPLOYER_ADDRESS to the dedicated signer's public address");
const merchant = getAddress(signer);
if (!local) {
  requireCheck(process.stdin.isTTY, "Use an interactive terminal to unlock the dedicated keystore");
  const unlocked = await interactiveCast(["wallet", "address", "--account", accountName]);
  requireCheck(getAddress(unlocked) === merchant, "The keystore does not match REVORA_DEPLOYER_ADDRESS");
  const [confirmedNonce, pendingNonce] = await Promise.all([
    client.getTransactionCount({ address: merchant, blockTag: "latest" }),
    client.getTransactionCount({ address: merchant, blockTag: "pending" }),
  ]);
  requireCheck(confirmedNonce === pendingNonce, "The dedicated signer has pending transactions. Reconcile them before continuing.");
  requireCheck(await client.getBalance({ address: merchant }) <= budget, "Dedicated signer balance exceeds 0.005 OKB. This script requires a physically capped funding wallet.");
}
const assetArtifact = await artifact("RevoraTestAsset");
const vaultArtifact = await artifact("RevoraVault");
requireCheck(assetArtifact && vaultArtifact, "Build the Foundry artifacts before broadcasting");

await mkdir(dataDir, { recursive: true, mode: 0o700 });
let keys = local ? null : await readJson(actorFile);
if (!local && !keys) {
  keys = Object.fromEntries(labels.map((label) => [label, generatePrivateKey()]));
  await saveJson(actorFile, keys, 0o600);
  await chmod(actorFile, 0o600);
}
const actors = local
  ? Object.fromEntries(labels.map((label, index) => [label, { address: localAccounts[index + 6] }]))
  : Object.fromEntries(labels.map((label) => [label, privateKeyToAccount(keys[label])]));

const existing = await readJson(proofFile);
if (existing) {
  requireCheck(existing.chainId === chain.id && existing.dedicatedSigner === merchant, "Existing proof belongs to a different deployment or signer");
  if (existing.finished) {
    console.log(`Recorded settlement already complete: ${proofFile}`);
    process.exit(0);
  }
}
const proof = existing ?? {
  network: chain.name,
  chainId: chain.id,
  dedicatedSigner: merchant,
  sourceCommit: (await cast("git", ["rev-parse", "HEAD"])).stdout.trim(),
  processor,
  circuitId: 1,
  budgetWei: budget.toString(),
  demoAsset: "Unbacked rUSD on X Layer",
  actors: Object.fromEntries(labels.map((label) => [label, actors[label].address])),
  transactions: {},
};
for (const label of labels) {
  requireCheck(proof.actors[label] === actors[label].address, "Secure demo signer state is missing or incompatible with proof");
}
const save = () => saveJson(proofFile, proof);
const friendly = (value) => local ? value : `${xlayer}/tx/${value}`;
const spent = () => Object.values(proof.transactions).reduce((total, transaction) => total + BigInt(transaction.costWei ?? "0"), 0n);

async function confirm(label, hash) {
  const receipt = await client.waitForTransactionReceipt({ hash, timeout: 120_000 });
  const raw = await client.request({ method: "eth_getTransactionReceipt", params: [hash] });
  const l1Fee = raw && "l1Fee" in raw && raw.l1Fee ? BigInt(raw.l1Fee) : 0n;
  const cost = receipt.gasUsed * receipt.effectiveGasPrice + l1Fee;
  proof.transactions[label] = {
    ...proof.transactions[label], hash, url: friendly(hash), block: receipt.blockNumber.toString(),
    status: receipt.status, gasUsed: receipt.gasUsed.toString(), effectiveGasPriceWei: receipt.effectiveGasPrice.toString(),
    additionalL1FeeWei: l1Fee.toString(), costWei: cost.toString(), contractAddress: receipt.contractAddress,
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
  requireCheck(!proof.transactions[label], `${label} was attempted without a saved hash. Check the recorded nonce before proceeding.`);
  const account = from === "merchant" ? { address: merchant } : actors[from];
  const estimate = await client.estimateGas({ account: account.address, to, data, value });
  const gas = (estimate * 125n + 99n) / 100n;
  const currentPrice = local ? ((await client.getBlock()).baseFeePerGas ?? marketGasPrice) : await client.getGasPrice();
  const gasPrice = currentPrice * 12n / 10n + 1n;
  const maxCost = gas * gasPrice;
  requireCheck(spent() + maxCost <= budget, `${label} exceeds remaining gas budget`);
  requireCheck(await client.getBalance({ address: account.address }) >= maxCost + value, `${from} has insufficient approved gas funding`);
  const nonce = await client.getTransactionCount({ address: account.address, blockTag: "pending" });
  proof.transactions[label] = { gasEstimate: estimate.toString(), gasLimit: gas.toString(), maxGasPriceWei: gasPrice.toString(), from: account.address, nonce };
  await save();

  let hash;
  if (localWallet) {
    hash = await localWallet.sendTransaction({ account: account.address, to, data, value, gas, gasPrice, nonce, type: "legacy" });
  } else if (from === "merchant") {
    const args = [
      "send", "--rpc-url", rpcUrl, "--account", accountName,
      "--legacy", "--gas-limit", gas.toString(), "--gas-price", gasPrice.toString(),
      "--nonce", String(nonce), "--value", value.toString(), "--async",
      ...(to ? [to, "--data", data] : ["--create", data]),
    ];
    hash = await interactiveCast(args);
  } else {
    const wallet = createWalletClient({ chain, transport, account });
    hash = await wallet.sendTransaction({ to, data, value, gas, gasPrice, nonce, type: "legacy" });
  }
  requireCheck(/^0x[0-9a-fA-F]{64}$/.test(hash), `Unexpected transaction hash format for ${label}`);
  proof.transactions[label].hash = hash;
  await save();
  return confirm(label, hash);
}

if (!local && !Object.keys(proof.transactions).length) {
  const livePrice = await client.getGasPrice();
  const planningCost = 8_000_000n * (livePrice * 12n / 10n + 1n);
  requireCheck(planningCost <= budget, "Projected full demonstration exceeds the authorized gas budget");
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

if (!local) {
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
  await versioned(`Withdraw ${amount / unit} rUSD as ${role}`, role, "withdraw", [amount], id);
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
