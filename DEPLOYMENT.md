# Deployment and reproduction

## Mainnet manifest

| Field | Value |
| --- | --- |
| Repository | https://github.com/sopskistar/Revora |
| Chain | X Layer mainnet, 196 |
| Processor | `0xB04EB79D1A5EECaabAAfF7B77d7c27578EE693FF` |
| Circuit | `1`, pinned proof at block 77,482,567 in evidence/xlayer-tapeout-proof.json |
| Public website | https://revora-six-sand.vercel.app/ (available without signing in) |
| Current web deployment | 2026-12-04 ET · Vercel `dpl_6iYiLP4HUVKvQcxbQPNhTCySPKca` |
| Web source commit | `717683c3c0705a62f15c2e2292d9801ebce7c7c5` |
| Previous web deployment | 2026-12-03 · Vercel `dpl_7bh7BmzFYwMR862UWnWAGmDfjS3R` from `90854000c5290ba03a3234630564df7d9fa769e7` |
| Settlement vault, payment token and live receipts | Pending the authorized funded signer. Approved maximum gas expenditure 0.005 OKB |

Use `https://rpc.xlayer.tech` or `https://xlayerrpc.okx.com` and the explorer in the [official network information](https://web3.okx.com/onchainos/dev-docs/xlayer/developer/build-on-xlayer/network-information). Testnet-only eligibility is unconfirmed. Public deployment is planned with the unbacked demonstration token.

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

Fund its printed **public address** with at most 0.005 OKB using the **X Layer** network (chain ID 196). Keep the primary wallet separate. Use the hidden password prompt when the broadcast script runs in an interactive terminal. Share only the public address and confirmation that the secure signer is configured. Preserve the budget cap and cross-check the latest and pending nonces before any write.

## Circle native USDC

Circle identifies X Layer mainnet native USDC as `0xB6CEceAB302E2E4948951eE7843FC24E92933061` and X Layer testnet USDC as `0xDec90b78111Ba2fc6FC6d84d8B9ec159A2d4b9B3`. Native USDC is distinct from bridged USDC. The vault binds its asset at deployment and supports exact balance changes on funding, refund and withdrawal. USDC still has issuer and proxy controls, including pause and account restrictions, which can halt transfers. Keep the existing rUSD demo deployment plan. Any mainnet stablecoin deployment or use requires separate authorization. [Circle deployment announcement](https://www.circle.com/blog/now-available-native-usdc-cctp-on-x-layer)

The pinned compatibility test approved and funded 1.00 native USDC, refunded 0.20 and withdrew 0.42 on a local fork. The remaining vault held 0.38 with 0.20 protected. These transfers were isolated to the fork. The public app has no configured settlement vault.

### Manual acceptance on the isolated fork

Run `bash scripts/verify-browser.sh` for the automated journey. For a manual pass, use the localhost fork described above and open the same site with separate test wallets. The deployment address must match the environment. Start in Merchant, commit a policy to a test buyer, and copy the generated link. In the buyer wallet, claim demonstration rUSD if needed, approve the named vault and fund the order. In Checkout, request an eligible refund. In Merchant, inspect the proposed change and authorize the refund. In Earnings, evaluate an excessive amount, then authorize a safe withdrawal with its participant wallet. After protection closes and all remaining earnings have been withdrawn, finalize the order. In Explorer, verify the order, participant positions, receipts and arithmetic. Proof shows which checks are fork execution and which are mainnet reads.

The interactive deployment script retains dedicated demo-role private-key material outside the repository under `~/.config/revora` with owner-only permissions for recovery. Its public proof JSON records only addresses and transaction details. Mainnet execution remains contingent on the owner's confirmation that the dedicated funded signer is ready.
