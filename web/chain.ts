import {
  createPublicClient, defineChain, formatUnits, getAddress, http, isAddress,
  padHex, parseEventLogs, toHex, type Address, type Hash,
} from "viem";
import { vaultAbi, assetAbi } from "./abi";
import deployment from "@/evidence/xlayer-deployment-verified.json";

export const repository = "https://github.com/sopskistar/Revora";
export const mainnetProcessor = getAddress("0xB04EB79D1A5EECaabAAfF7B77d7c27578EE693FF");
export const mainnetExplorer = "https://www.okx.com/web3/explorer/xlayer";
export const circuitId = 1n;
const local = process.env.NEXT_PUBLIC_CHAIN_ID === "31337";
const testnet = process.env.NEXT_PUBLIC_CHAIN_ID === "1952";
const explorer = local ? undefined : testnet ? `${mainnetExplorer}-test` : mainnetExplorer;
const rpcUrl = process.env.NEXT_PUBLIC_RPC_URL ||
  (local ? "http://127.0.0.1:8545" : testnet ? "https://testrpc.xlayer.tech/terigon" : "https://rpc.xlayer.tech");

export const chain = defineChain({
  id: local ? 31337 : testnet ? 1952 : 196,
  name: local ? "Local X Layer fork" : testnet ? "X Layer testnet" : "X Layer mainnet",
  nativeCurrency: { name: "OKB", symbol: "OKB", decimals: 18 },
  rpcUrls: { default: { http: [rpcUrl] } },
  ...(explorer ? { blockExplorers: { default: { name: "OKX Explorer", url: explorer } } } : {}),
});

export const client = createPublicClient({ chain, transport: http() });
const mainnetDeployment = chain.id === deployment.chainId ? deployment.contracts.vault : undefined;
const configuredAddress = process.env.NEXT_PUBLIC_VAULT_ADDRESS || mainnetDeployment?.address;
export const vaultAddress = configuredAddress && isAddress(configuredAddress) ? getAddress(configuredAddress) : undefined;
const deployBlock = BigInt(process.env.NEXT_PUBLIC_DEPLOY_BLOCK || mainnetDeployment?.block || "0");

export function explorerUrl(kind: "address" | "tx" | "block", value: string) {
  return explorer ? `${explorer}/${kind}/${value}` : undefined;
}

export function equalAddress(a?: string, b?: string) {
  return !!a && !!b && a.toLowerCase() === b.toLowerCase();
}
export const short = (value: string) => `${value.slice(0, 8)}…${value.slice(-5)}`;
export const formatAmount = (raw: bigint, decimals = 6) => formatUnits(raw, decimals);
export function time(value: bigint) {
  const date = new Date(Number(value) * 1000);
  if (!Number.isFinite(date.getTime())) return `${value} Unix seconds`;
  return `${date.toISOString().replace("T", " ").split(".")[0]} UTC`;
}
export const statuses = ["Unknown order", "Awaiting payment", "Funded", "Protection closed", "Settled"];

export function amount(text: string, precision: number) {
  const input = text.trim();
  if (!/^\d+(\.\d+)?$/.test(input)) throw new Error("Enter a non-negative decimal amount.");
  const [whole, fraction = ""] = input.split(".");
  if (fraction.length > precision || whole.length > 20) {
    throw new Error(`Enter at most ${precision} decimal places and stay within the amount limit.`);
  }
  const value = BigInt(whole) * 10n ** BigInt(precision) + BigInt(fraction.padEnd(precision, "0") || "0");
  if (value > (1n << 64n) - 1n) throw new Error("Amount exceeds the order limit.");
  return value;
}

export async function loadOrder(id: bigint) {
  if (!vaultAddress) throw new Error("A public settlement vault has not been configured.");
  const latest = await client.getBlock({ blockTag: "latest" });
  const common = { address: vaultAddress, abi: vaultAbi, blockNumber: latest.number } as const;
  const [order, balances, asset, processor] = await Promise.all([
    client.readContract({ ...common, functionName: "getOrder", args: [id] }),
    client.readContract({ ...common, functionName: "getBalances", args: [id] }),
    client.readContract({ ...common, functionName: "asset" }),
    client.readContract({ ...common, functionName: "processor" }),
  ]);
  if (!order.status) throw new Error(`Order #${id} does not exist on ${chain.name}.`);
  const details = await getAsset(asset, latest.number);
  return { id, order, balances, processor, latest, ...details };
}

export async function getAsset(asset?: Address, blockNumber?: bigint) {
  if (!asset) {
    if (!vaultAddress) throw new Error("A settlement vault has not been configured.");
    asset = await client.readContract({ address: vaultAddress, abi: vaultAbi, functionName: "asset", blockNumber });
  }
  const [symbol, decimals, name] = await Promise.all([
    client.readContract({ address: asset, abi: assetAbi, functionName: "symbol", blockNumber }),
    client.readContract({ address: asset, abi: assetAbi, functionName: "decimals", blockNumber }),
    client.readContract({ address: asset, abi: assetAbi, functionName: "name", blockNumber }),
  ]);
  return { asset, symbol, decimals, demo: name === "Revora Test Dollar" };
}

export async function loadHistory(id: bigint, blockNumber: bigint, knownHashes: readonly Hash[] = []) {
  if (!vaultAddress || blockNumber < deployBlock) return { events: [], older: undefined };
  const orderTopic = padHex(toHex(id), { size: 32 });
  if (knownHashes.length) {
    // The index covers this completed order's independently verified receipts.
    const receipts = await Promise.all(knownHashes.map((hash) => client.getTransactionReceipt({ hash })));
    const events = parseEventLogs({ abi: vaultAbi, logs: receipts.flatMap((receipt) => {
      if (receipt.status !== "success") throw new Error("A verified settlement receipt could not be confirmed.");
      return receipt.logs.filter((log) => equalAddress(log.address, vaultAddress) && log.topics[1] === orderTopic);
    }) });
    if (!events.some(({ eventName }) => eventName === "AgreementCreated") || !events.some(({ eventName }) => eventName === "Settled")) {
      throw new Error("The RPC returned incomplete settlement history.");
    }
    events.sort((a, b) => a.blockNumber === b.blockNumber ? b.logIndex - a.logIndex : a.blockNumber > b.blockNumber ? -1 : 1);
    return { events, older: undefined };
  }

  // Public X Layer RPC accepts at most 100 blocks per log request.
  const from = blockNumber > deployBlock + 699n ? blockNumber - 699n : deployBlock;
  const windows = [];
  for (let start = from; start <= blockNumber; start += 100n) {
    windows.push([start, start + 99n < blockNumber ? start + 99n : blockNumber] as const);
  }
  const logs = (await Promise.all(windows.map(([start, end]) => client.request({
    method: "eth_getLogs",
    params: [{
      address: vaultAddress,
      fromBlock: toHex(start),
      toBlock: toHex(end),
      topics: [null, orderTopic],
    }],
  })))).flat();
  return {
    events: parseEventLogs({ abi: vaultAbi, logs }).reverse(),
    older: from > deployBlock ? from - 1n : undefined,
  };
}

export type OrderData = Awaited<ReturnType<typeof loadOrder>>;
export type OrderHistory = Awaited<ReturnType<typeof loadHistory>>["events"];
export type Operation = { target?: Address; abi?: typeof assetAbi; fn: string; args?: readonly unknown[] };
export type CompletedTransaction = { hash: Hash; blockNumber: bigint };

export async function listAgreements(before?: bigint) {
  if (!vaultAddress) return undefined;
  if (await client.getChainId() !== chain.id) throw new Error("The RPC returned an unexpected network.");
  const blockNumber = await client.getBlockNumber({ cacheTime: 0 });
  const common = { address: vaultAddress, abi: vaultAbi, blockNumber } as const;
  const [total, asset] = await Promise.all([
    client.readContract({ ...common, functionName: "orderCount" }),
    getAsset(undefined, blockNumber),
  ]);
  const start = before === undefined || before > total ? total : before;
  const size = start < 8n ? Number(start) : 8;
  const records = [];
  for (let offset = 0; offset < size; offset += 4) {
    const ids = Array.from({ length: Math.min(4, size - offset) }, (_, i) => start - BigInt(offset + i));
    records.push(...await Promise.all(ids.map(async (id) => ({
      id, order: await client.readContract({ ...common, functionName: "getOrder", args: [id] }),
    }))));
  }
  return { total, asset, blockNumber, records, older: start > BigInt(size) ? start - BigInt(size) : undefined };
}
