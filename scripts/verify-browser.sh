#!/usr/bin/env bash
set -euo pipefail

command -v anvil >/dev/null
command -v forge >/dev/null
workspace_log="$(mktemp -d)"
fork_port="${REVORA_FORK_PORT:-8545}"
web_port="${REVORA_WEB_PORT:-3000}"
fork_rpc="http://127.0.0.1:$fork_port"
web_url="http://127.0.0.1:$web_port"
browser_flags=()

anvil --fork-url "${REVORA_FORK_RPC:-https://rpc.xlayer.tech}" --fork-block-number 77482567 \
  --chain-id 31337 --host 127.0.0.1 --port "$fork_port" --silent > "$workspace_log/anvil.log" 2>&1 &
fork_pid=$!
web_pid=""
cleanup() {
  local status=$?
  if [[ -n "$web_pid" ]]; then kill "$web_pid" 2>/dev/null || true; fi
  kill "$fork_pid" 2>/dev/null || true
  if (( status != 0 )); then
    printf 'Verification failed. Logs: %s\n' "$workspace_log" >&2
    if [[ -f "$workspace_log/next.log" ]]; then tail -20 "$workspace_log/next.log" >&2; fi
    tail -15 "$workspace_log/anvil.log" >&2
  fi
}
trap cleanup EXIT

for attempt in {1..25}; do
  if cast chain-id --rpc-url "$fork_rpc" 2>/dev/null | grep -qx 31337; then break; fi
  kill -0 "$fork_pid"
  sleep 1
done
test "$(cast chain-id --rpc-url "$fork_rpc")" = "31337"
test "$(cast block-number --rpc-url "$fork_rpc")" = "77482567"

if [[ -n "${REVORA_SOLC:-}" ]]; then browser_flags=(--use "$REVORA_SOLC"); fi
forge script script/DeployRevora.s.sol:DeployRevora "${browser_flags[@]}" --rpc-url "$fork_rpc" \
  --sender 0xf39fd6e51aad88f6f4ce6ab8827279cfffb92266 --unlocked --broadcast

export NEXT_PUBLIC_CHAIN_ID=31337 NEXT_PUBLIC_RPC_URL="$fork_rpc"
export NEXT_PUBLIC_VAULT_ADDRESS
NEXT_PUBLIC_VAULT_ADDRESS="$(node -p 'require("./broadcast/DeployRevora.s.sol/31337/run-latest.json").transactions.find(item => item.contractName === "RevoraVault").contractAddress')"
export NEXT_PUBLIC_DEPLOY_BLOCK
NEXT_PUBLIC_DEPLOY_BLOCK="$(node -p 'Number(require("./broadcast/DeployRevora.s.sol/31337/run-latest.json").receipts[1].blockNumber)')"
export NEXT_TELEMETRY_DISABLED=1
export REVORA_TEST_DIST=.next-verify

node node_modules/next/dist/bin/next dev --hostname 127.0.0.1 --port "$web_port" > "$workspace_log/next.log" 2>&1 &
web_pid=$!
for attempt in {1..40}; do
  if curl -fsS --max-time 10 "$web_url" >/dev/null 2>&1; then break; fi
  kill -0 "$web_pid"
  sleep 1
done
curl -fsS --max-time 120 "$web_url" >/dev/null
REVORA_E2E_FORK=1 REVORA_E2E_RPC="$fork_rpc" REVORA_BROWSER_URL="$web_url" npm run test:e2e
