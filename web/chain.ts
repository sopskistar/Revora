import {
  createPublicClient, defineChain, formatUnits, getAddress, http, isAddress,
  padHex, parseEventLogs, toHex, type Address, type Hash,
} from "viem";
import { vaultAbi, assetAbi } from "./abi";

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
const configuredAddress = process.env.NEXT_PUBLIC_VAULT_ADDRESS;
export const vaultAddress = configuredAddress && isAddress(configuredAddress) ? getAddress(configuredAddress) : undefined;
const deployBlock = BigInt(process.env.NEXT_PUBLIC_DEPLOY_BLOCK || "0");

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

export async function loadHistory(id: bigint, blockNumber: bigint) {
  if (!vaultAddress) return [];
  const logs = await client.request({
    method: "eth_getLogs",
    params: [{
      address: vaultAddress,
      fromBlock: toHex(deployBlock),
      toBlock: toHex(blockNumber),
      topics: [null, padHex(toHex(id), { size: 32 })],
    }],
  });
  return parseEventLogs({ abi: vaultAbi, logs }).reverse();
}

export type OrderData = Awaited<ReturnType<typeof loadOrder>>;
export type OrderHistory = Awaited<ReturnType<typeof loadHistory>>;
export type Operation = { target?: Address; abi?: typeof assetAbi; fn: string; args?: readonly unknown[] };
export type CompletedTransaction = { hash: Hash; blockNumber: bigint };
