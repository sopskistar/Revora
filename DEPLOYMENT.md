# Deployment and reproduction

## Mainnet manifest

| Field | Value |
| --- | --- |
| Repository | https://github.com/sopskistar/Revora |
| Chain | X Layer mainnet, 196 |
| Processor | `0xB04EB79D1A5EECaabAAfF7B77d7c27578EE693FF` |
| Circuit | `1`, pinned proof at block 77,482,567 in evidence/xlayer-tapeout-proof.json |
| Public website | https://revora-six-sand.vercel.app/ (available without signing in) |
| Web application acceptance build | December 5, 2026 · `f2f6b1a4a9179e67c802d0f3524f851cc3805012` · [Vercel deployment](https://vercel.com/sopskistars-projects/revora/ETak29wzxHMyTmcwrj2ewvFcaz3S) |
| Previous web application build | December 4, 2026 · `717683c3c0705a62f15c2e2292d9801ebce7c7c5` · Vercel `dpl_6iYiLP4HUVKvQcxbQPNhTCySPKca` |
| Settlement vault, payment token and live receipts | Verified on X Layer mainnet. [Addresses, receipts, fees and continuation](LIVE-SETTLEMENTS.md) |

Vercel automatically published the accepted landing refinement from GitHub. Use the verified deployment manifest for the default mainnet vault and deployment block. Use `https://rpc.xlayer.tech` or `https://xlayerrpc.okx.com` and the explorer in the [official network information](https://web3.okx.com/onchainos/dev-docs/xlayer/developer/build-on-xlayer/network-information). Testnet-only eligibility is unconfirmed. Public settlement deployment is planned with the unbacked demonstration token.

## Reproduce locally

```sh
npm ci
forge build
node scripts/export-abi.mjs
npm run test:model
forge test
npx playwright install chromium
bash scripts/verify-browser.sh
```

The browser script starts a pinned mainnet fork on localhost and deploys the local vault with Anvil's fake funded accounts. It uses the actual TapeOut processor code from the fork. It never broadcasts to X Layer. See `.env.example` for manual frontend configuration. Point the local config at the deployed vault address and its receipt block.

## Mainnet continuation · December 5, 2026

The owner authorized the rUSD deployment and essential verification under a total gas ceiling of **0.005 OKB**. The dedicated Foundry keystore is `revora-deployer`. Both official X Layer RPCs returned chain 196, **0.0005 OKB**, latest and pending nonce `0`, and empty signer code at block **77,718,748** for the funded signer below. GitHub `main` matched `5ed1ebefc100dfc382761aa734b554af2644515b`. The local Foundry broadcast manifests were for chain 31337. This is a preflight snapshot for the confirmed signer. Check live state again before signing.

```sh
cd /home/sopski/projects/Revora
export PATH="$HOME/.foundry/bin:$PATH"
export REVORA_DEPLOYER_ADDRESS=0x15E3478176C66E65C3EB84EF9c05B74DA93D9A8f
cast wallet address --account revora-deployer
node scripts/live-settlement.mjs
```

`cast` prompts in the owner's terminal. Confirm that its printed address matches `REVORA_DEPLOYER_ADDRESS`. Use the repository's pinned Solidity 0.8.28 artifacts. If a rebuild is needed on this machine, use `forge build --use /tmp/revora-solc-0.8.28`.

The fee quote was 20,000,001 wei per gas. At that quote the 8,000,000-gas planning allowance with 20% price headroom is **0.000192000016 OKB**. The four role grants together allocate **0.000160000012 OKB** for gas from the same balance. Grants are transfers, and their transaction fees count toward aggregate gas. X Layer's fee oracle returned zero for the queried L1 data and operator fees. The broadcaster refreshes both fee components, checks the live balance and caps each transaction. Spend and balance figures here are from preflight.

### Deploy and verify

The saved mainnet receipts already cover this step. Keep this command for recovery from a genuinely incomplete deployment and use the existing proof file.

```sh
flock /tmp/revora-mainnet-settlement.lock node scripts/live-settlement.mjs --broadcast --deploy-only
```

The script unlocks the existing merchant keystore, checks chain, address, balance and nonces, and stops after the two deployments. It records the token and vault addresses, deployment block, fees and hashes in `evidence/xlayer-mainnet-settlement.json`. An existing proof is resumed by hash. If an attempt has a nonce and no saved hash, inspect the chain and reconcile that attempted transaction before retrying. If there is no checkpoint and the funded signer has a nonzero nonce, reconcile the signer history before deploying. Preserve the checkpoint file throughout.

Verify the asset and vault on the OKLink explorer against the exact source, `solc 0.8.28`, Cancun and optimizer runs 200. The vault's constructor arguments are the recorded asset address and `0xB04EB79D1A5EECaabAAfF7B77d7c27578EE693FF`. Follow the [X Layer Foundry verification guide](https://web3.okx.com/onchainos/dev-docs/xlayer/developer/verify-a-smart-contract/verify-with-foundry). The compiler input can also be generated with `forge verify-contract <address> <path>:<contract> --compiler-version 0.8.28+commit.7893614a --show-standard-json-input` for manual verification.

### Run the rUSD settlement

Prepare or reuse the four encrypted role keystores. The offline first command prints the exact buyer address and uses hidden terminal prompts. The second command resumes the deployment receipts and records the canonical agreement, funding, rejected quote, partial refund, four withdrawal events, final refund and settlement.

```sh
node scripts/live-settlement.mjs --prepare-roles
flock /tmp/revora-mainnet-settlement.lock node scripts/live-settlement.mjs --broadcast
```

Reconcile the event receipts and recorded fees with RPC and explorer before updating the public manifest. The unsafe withdrawal uses a quote and an `eth_call` revert. The four successful withdrawal logs record the circuit input and output. The corresponding source calls the configured processor in the withdrawal path and rejects an unavailable or disagreeing result. Record a processor call trace if a trace-capable RPC is available.

Set `NEXT_PUBLIC_CHAIN_ID=196`, `NEXT_PUBLIC_RPC_URL=https://rpc.xlayer.tech`, `NEXT_PUBLIC_VAULT_ADDRESS` and `NEXT_PUBLIC_DEPLOY_BLOCK` for the production build. Use the recorded deployment block. Build and deploy, then verify a public inspector deep link against the settled onchain order. Finish desktop, tablet and mobile checks before producing the mainnet demo video. The official form requires the owner's final approval.

## Circle native USDC

Circle identifies X Layer mainnet native USDC as `0xB6CEceAB302E2E4948951eE7843FC24E92933061` and X Layer testnet USDC as `0xDec90b78111Ba2fc6FC6d84d8B9ec159A2d4b9B3`. Native USDC is distinct from bridged USDC. The vault binds its asset at deployment and supports exact balance changes on funding, refund and withdrawal. USDC still has issuer and proxy controls, including pause and account restrictions, which can halt transfers. Keep the existing rUSD demo deployment plan. Any mainnet stablecoin deployment or use requires separate authorization. [Circle deployment announcement](https://www.circle.com/blog/now-available-native-usdc-cctp-on-x-layer)

The December 5 mainnet read confirmed `decimals() = 6`, `symbol() = USDC`, and `paused() = false` at the time of the call. The pinned compatibility test approved and funded 1.00 native USDC, refunded 0.20 and withdrew 0.42 on a local fork. The remaining vault held 0.38 with 0.20 protected. These transfers were isolated to the fork. The preflight production site has no configured settlement vault.

No Solidity change is needed for a separate USDC-backed vault. The existing deployment script accepts `REVORA_PAYMENT_ASSET=0xB6CEceAB302E2E4948951eE7843FC24E92933061`, and the vault binds that exact token immutably. Keep the public demo on the planned unbacked rUSD configuration until separate approval. For a controlled second deployment, place exactly **1.00 native USDC** with `revora-buyer`, the dedicated encrypted role whose public address is printed by `--prepare-roles`. The buyer must hold the 1.00 USDC and enough OKB to approve and fund. Share the derived public address for live balance and fee checks before requesting separate authorization. A minimal one-participant check can approve and fund 1.00 USDC, refund 0.20 USDC twice, withdraw 0.60 USDC, close protection and finalize. It can reuse a gas-funded buyer and use the deployer as merchant and participant. A preliminary allowance of **5 million additional gas units**, about **0.00012 OKB** at the observed quote plus 20%, covers planning only. Re-estimate that workflow and check the remaining 0.005 OKB aggregate authorization before any separate approval or expenditure. The asset can be paused, accounts can be blocked, and its proxy can be upgraded. Exact-transfer checks revert on incompatible balance changes. These controls can delay or prevent refunds and payouts, and the vault remains unaudited.

### Manual acceptance on the isolated fork

Run `bash scripts/verify-browser.sh` for the automated journey. For a manual pass, use the localhost fork described above and open the same site with separate test wallets. The deployment address must match the environment. Start in Merchant, commit a policy to a test buyer, and copy the generated link. In the buyer wallet, claim demonstration rUSD if needed, approve the named vault and fund the order. In Checkout, request an eligible refund. In Merchant, inspect the proposed change and authorize the refund. In Earnings, evaluate an excessive amount, then authorize a safe withdrawal with its participant wallet. After protection closes and all remaining earnings have been withdrawn, finalize the order. In Explorer, verify the order, participant positions, receipts and arithmetic. Proof shows which checks are fork execution and which are mainnet reads.

The deployment and demonstration roles use encrypted Foundry keystores. The public proof records addresses and transaction evidence. The owner unlocks each keystore at a hidden terminal prompt.
