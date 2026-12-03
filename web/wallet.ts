"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  BaseError, ContractFunctionRevertedError, createWalletClient, custom, getAddress,
  toHex, type Address, type EIP1193Provider, type Hash,
} from "viem";
import { vaultAbi } from "./abi";
import { chain, client, type Operation, vaultAddress } from "./chain";

type InjectedProvider = EIP1193Provider & {
  on(event: string, listener: (...args: unknown[]) => void): void;
  removeListener(event: string, listener: (...args: unknown[]) => void): void;
};

function provider() {
  const injected = (window as Window & { ethereum?: InjectedProvider }).ethereum;
  if (!injected) throw new Error("Open Revora in a browser with an injected Ethereum wallet.");
  return injected;
}

export function describeError(error: unknown) {
  const names: Record<string, string> = {
    StaleVersion: "The order changed. Refresh and review the latest balances.",
    WithdrawalDenied: "The withdrawal exceeds protected availability.",
    CircuitUnavailable: "The TapeOut processor is unavailable. Try the evaluation again.",
    CircuitMismatch: "The processor output disagrees with the vault. Withdrawal is paused.",
    PendingRequest: "Resolve the pending request before closing protection.",
    DeadlinePassed: "The committed deadline has passed.",
    InvalidRefund: "The refund exceeds the remaining cap or pending request.",
    AlreadyClaimed: "This wallet already claimed the demo asset.",
    ERC20InsufficientBalance: "This wallet has insufficient payment tokens.",
    ERC20InsufficientAllowance: "Approve this vault to use the order amount first.",
  };
  if (error instanceof BaseError) {
    const reverted = error.walk((cause) => cause instanceof ContractFunctionRevertedError);
    if (reverted instanceof ContractFunctionRevertedError && reverted.data?.errorName) {
      const name = reverted.data.errorName;
      return names[name] ?? `The contract rejected this action (${name}).`;
    }
    return error.shortMessage;
  }
  return error instanceof Error ? error.message : "The operation failed.";
}

export function useWallet() {
  const [account, setAccount] = useState<Address>();
  const [walletChain, setWalletChain] = useState<number>();
  const [error, setError] = useState("");
  const [pending, setPending] = useState("");
  const [hash, setHash] = useState<Hash>();
  const sending = useRef(false);

  useEffect(() => {
    let injected: InjectedProvider;
    try { injected = provider(); } catch { return; }
    let active = true;
    const accountsChanged = (accounts: unknown) => {
      const first = Array.isArray(accounts) && typeof accounts[0] === "string" ? accounts[0] : undefined;
      if (active) setAccount(first ? getAddress(first) : undefined);
    };
    const chainChanged = (value: unknown) => {
      if (active) setWalletChain(Number(value));
    };
    injected.on("accountsChanged", accountsChanged);
    injected.on("chainChanged", chainChanged);
    void injected.request({ method: "eth_accounts" }).then(accountsChanged).catch(() => {});
    void injected.request({ method: "eth_chainId" }).then(chainChanged).catch(() => {});
    return () => {
      active = false;
      injected.removeListener("accountsChanged", accountsChanged);
      injected.removeListener("chainChanged", chainChanged);
    };
  }, []);

  async function connect() {
    setError("");
    try {
      const injected = provider();
      const [first] = await injected.request({ method: "eth_requestAccounts" });
      if (!first) throw new Error("Select an account in your wallet.");
      setAccount(getAddress(first));
      setWalletChain(Number(await injected.request({ method: "eth_chainId" })));
    } catch (cause) { setError(describeError(cause)); }
  }

  async function switchNetwork() {
    setError("");
    try {
      const injected = provider();
      try {
        await injected.request({ method: "wallet_switchEthereumChain", params: [{ chainId: toHex(chain.id) }] });
      } catch (cause) {
        const errorCode = (cause as { code?: number }).code;
        if (errorCode !== 4902) throw cause;
        await injected.request({
          method: "wallet_addEthereumChain",
          params: [{
            chainId: toHex(chain.id),
            chainName: chain.name,
            rpcUrls: [...chain.rpcUrls.default.http],
            nativeCurrency: chain.nativeCurrency,
          }],
        });
        await injected.request({ method: "wallet_switchEthereumChain", params: [{ chainId: toHex(chain.id) }] });
      }
      setWalletChain(Number(await injected.request({ method: "eth_chainId" })));
    } catch (cause) { setError(describeError(cause)); }
  }

  const send = useCallback(async (label: string, operation: Operation) => {
    if (sending.current) return;
    sending.current = true;
    setError("");
    setHash(undefined);
    try {
      const address = operation.target ?? vaultAddress;
      if (!account || !address) throw new Error("Connect your wallet to the configured vault.");
      const injected = provider();
      if (Number(await injected.request({ method: "eth_chainId" })) !== chain.id) {
        throw new Error(`Switch your wallet to ${chain.name}.`);
      }
      const wallet = createWalletClient({ chain, transport: custom(injected), account });
      const abi = operation.abi ?? vaultAbi;
      setPending("Checking transaction");
      const { request } = await client.simulateContract({
        address, account, abi: abi as readonly unknown[],
        functionName: operation.fn, args: operation.args,
      });
      setPending("Confirm in your wallet");
      const tx = await wallet.writeContract(request);
      setHash(tx);
      setPending(`Waiting for confirmation: ${label}`);
      const receipt = await client.waitForTransactionReceipt({ hash: tx, timeout: 90_000 });
      if (receipt.status !== "success") throw new Error("The submitted transaction reverted.");
      return receipt;
    } catch (cause) {
      setError(describeError(cause));
    } finally {
      sending.current = false;
      setPending("");
    }
  }, [account]);

  return { account, walletChain, correctNetwork: walletChain === chain.id, error, pending, hash, connect, switchNetwork, send };
}
