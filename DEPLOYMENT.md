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
| Settlement vault, payment token and live receipts | Pending the authorized funded signer. Approved maximum gas expenditure 0.005 OKB |

Vercel automatically published the accepted landing refinement from GitHub. The site still awaits the approved mainnet vault address and deployment block. Use `https://rpc.xlayer.tech` or `https://xlayerrpc.okx.com` and the explorer in the [official network information](https://web3.okx.com/onchainos/dev-docs/xlayer/developer/build-on-xlayer/network-information). Testnet-only eligibility is unconfirmed. Public settlement deployment is planned with the unbacked demonstration token.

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

## Mainnet launch

1. Create a dedicated encrypted Foundry keystore named `revora-deployer` or equivalent secure signer. It needs a small amount of OKB for gas. Never paste a private key into chat or commit it.
2. After approving the gas limit and budget, simulate `forge script script/DeployRevora.s.sol:DeployRevora --rpc-url https://rpc.xlayer.tech --account revora-deployer` and review the result. The isolated fork estimated 5,293,443 gas for the two deployments and about 0.000212 native units at that fork's fee. Recheck live fees before signing.
3. Broadcast with `--broadcast` after explicit approval. Capture both addresses and receipts and verify against the exact source commit and compiler settings following [X Layer contract verification](https://web3.okx.com/onchainos/dev-docs/xlayer/developer/verify-a-smart-contract/verify-with-foundry).
4. Set the app's public vault address and deployment receipt block, chain 196 and official RPC. Run `npm run build` and deploy the static site from `out/`.
5. Use the deployed website to fund a canonical order, execute partial and remaining refunds, execute participant withdrawals, close protection and settle. Record transaction hashes and the read-only invalid-withdrawal quote separately.

## Budgeted live workflow

After the dedicated encrypted signer is ready, use its public address for read-only preflight.

```sh
REVORA_DEPLOYER_ADDRESS=<public-address> node scripts/live-settlement.mjs
```

The broadcaster verifies the keystore address, checks that the dedicated wallet holds at most 0.005 OKB, estimates the full lifecycle before starting, then separately estimates each transaction and records each receipt. The broadcast script unlocks the encrypted Foundry keystore interactively. It does not require a plaintext password file. Independent demo wallets use small grants from the same funded balance. Once the signer has been configured and the budget authorized, append `--broadcast`. Completion writes `evidence/xlayer-mainnet-settlement.json`. A recorded nonce without a hash requires manual review before resuming.

### Configure the dedicated signer locally

```sh
umask 077
mkdir -p "$HOME/.foundry/keystores" "$HOME/.config/revora"
cast wallet new --eoa "$HOME/.foundry/keystores" revora-deployer
```

Fund its printed **public address** with **0.0005 OKB** from OKX Wallet using **X Layer mainnet** (chain ID 196). Keep the primary wallet separate. The December 5 official RPC quoted 20,000,001 wei per gas. The canonical isolated-fork lifecycle used 5,796,724 gas, which projects to about 0.000116 OKB at that price. The broadcaster's 8,000,000-unit planning allowance with a 20% fee buffer projects to about 0.000192 OKB. Four role-wallet gas grants temporarily allocate about 0.000160 OKB of the dedicated wallet balance and leave any unused balance with those wallets. Recheck fees and aggregate caps before broadcasting. The authorized maximum remains 0.005 OKB.

Use the hidden password prompt in your local terminal and save the password in your password manager. Share only the public address and confirmation of funding and signer readiness. On December 5 the agent found only the unrelated `flownix-deployer` keystore. The local desktop could not be opened from its session and `revora-deployer` had not been created. Cross-check the address, available balance, latest nonce and pending nonce before any write.

## Circle native USDC

Circle identifies X Layer mainnet native USDC as `0xB6CEceAB302E2E4948951eE7843FC24E92933061` and X Layer testnet USDC as `0xDec90b78111Ba2fc6FC6d84d8B9ec159A2d4b9B3`. Native USDC is distinct from bridged USDC. The vault binds its asset at deployment and supports exact balance changes on funding, refund and withdrawal. USDC still has issuer and proxy controls, including pause and account restrictions, which can halt transfers. Keep the existing rUSD demo deployment plan. Any mainnet stablecoin deployment or use requires separate authorization. [Circle deployment announcement](https://www.circle.com/blog/now-available-native-usdc-cctp-on-x-layer)

The December 5 mainnet read confirmed `decimals() = 6`, `symbol() = USDC`, and `paused() = false` at the time of the call. The pinned compatibility test approved and funded 1.00 native USDC, refunded 0.20 and withdrew 0.42 on a local fork. The remaining vault held 0.38 with 0.20 protected. These transfers were isolated to the fork. The public app has no configured settlement vault.

No Solidity change is needed for a separate USDC-backed vault. The existing deployment script accepts `REVORA_PAYMENT_ASSET=0xB6CEceAB302E2E4948951eE7843FC24E92933061`, and the vault binds that exact token immutably. Keep the public demo on the planned unbacked rUSD configuration until separate approval. For a controlled second deployment, place exactly **1.00 native USDC** with the designated buyer. A minimal one-participant check can approve and fund 1.00 USDC, refund 0.20 USDC twice, withdraw 0.60 USDC, close protection and finalize. It can reuse a gas-funded buyer and use the deployer as merchant and participant. A preliminary allowance of **5 million additional gas units**, about **0.00012 OKB** at the observed quote plus 20%, covers planning only. Re-estimate that workflow and check the remaining 0.005 OKB aggregate authorization before any separate approval or expenditure. The asset can be paused, accounts can be blocked, and its proxy can be upgraded. Exact-transfer checks revert on incompatible balance changes. These controls can delay or prevent refunds and payouts, and the vault remains unaudited.

### Manual acceptance on the isolated fork

Run `bash scripts/verify-browser.sh` for the automated journey. For a manual pass, use the localhost fork described above and open the same site with separate test wallets. The deployment address must match the environment. Start in Merchant, commit a policy to a test buyer, and copy the generated link. In the buyer wallet, claim demonstration rUSD if needed, approve the named vault and fund the order. In Checkout, request an eligible refund. In Merchant, inspect the proposed change and authorize the refund. In Earnings, evaluate an excessive amount, then authorize a safe withdrawal with its participant wallet. After protection closes and all remaining earnings have been withdrawn, finalize the order. In Explorer, verify the order, participant positions, receipts and arithmetic. Proof shows which checks are fork execution and which are mainnet reads.

The interactive deployment script retains dedicated demo-role private-key material outside the repository under `~/.config/revora` with owner-only permissions for recovery. Its public proof JSON records only addresses and transaction details. Mainnet execution remains contingent on the owner's confirmation that the dedicated funded signer is ready.
