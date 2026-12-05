import { isAddress } from "viem";

const configured = process.env.NEXT_PUBLIC_VAULT_ADDRESS;
if (configured && !isAddress(configured)) throw new Error("NEXT_PUBLIC_VAULT_ADDRESS is invalid");
if (configured && !/^\d+$/.test(process.env.NEXT_PUBLIC_DEPLOY_BLOCK ?? "")) {
  throw new Error("Set NEXT_PUBLIC_DEPLOY_BLOCK when configuring a vault");
}
if (process.env.NEXT_PUBLIC_RPC_URL) {
  const rpc = new URL(process.env.NEXT_PUBLIC_RPC_URL);
  if (!["http:", "https:"].includes(rpc.protocol)) throw new Error("The RPC URL must use HTTP or HTTPS");
}

export default { ...(process.env.REVORA_TEST_DIST ? { distDir: process.env.REVORA_TEST_DIST } : {}), output: "export", trailingSlash: true, devIndicators: false };
