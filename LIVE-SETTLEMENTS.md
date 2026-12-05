# Live Settlements

[Public settlement records](https://revora-six-sand.vercel.app/settlements/) read the source-verified vault on X Layer mainnet, chain 196. The inspector links confirmed agreement, funding, refund, withdrawal and settlement events to the X Layer explorer and displays the participant ledger, reserve and conservation equation. Project-wallet orders are labeled as protocol verification. rUSD has no backing or redemption value.

## Verified deployment · December 5, 2026

| Contract | Address | Receipt |
| --- | --- | --- |
| Vault | [`0x950Da09A280FF074031dEaD65C704df760D1B914`](https://www.okx.com/web3/explorer/xlayer/address/0x950Da09A280FF074031dEaD65C704df760D1B914) | [`0x7173e3c582a37859591118e7bbbd7844e335ad6d95d92dd0d7849897e8cca24e`](https://www.okx.com/web3/explorer/xlayer/tx/0x7173e3c582a37859591118e7bbbd7844e335ad6d95d92dd0d7849897e8cca24e) |
| rUSD | [`0x390bC613b1856897b8cDa1138DbAC2BfFc20e525`](https://www.okx.com/web3/explorer/xlayer/address/0x390bC613b1856897b8cDa1138DbAC2BfFc20e525) | [`0x8424a99aae27d326b9e262fb57f3288e8d51510fe8bd1c49f0e6505c492390fc`](https://www.okx.com/web3/explorer/xlayer/tx/0x8424a99aae27d326b9e262fb57f3288e8d51510fe8bd1c49f0e6505c492390fc) |

OKLink reported `Pass - Verified` for both contracts. Both official RPC endpoints independently returned matching creation code and runtime bytecode against the compiled artifacts. The vault's immutable asset and processor were checked with RPC reads. The contracts have no administrator capable of extracting vault funds. Order actions use the parties and balances committed by the agreement. [Verified manifest](evidence/xlayer-deployment-verified.json) · [Deployment receipts](evidence/xlayer-mainnet-settlement.json)

Deployment cost **0.000097725896143824 OKB**. After deployment the dedicated signer held **0.000402274103856176 OKB**, nonce `2`. The aggregate budget remaining before any further transactions was **0.004902274103856176 OKB**. The buffered remaining canonical path was projected at approximately 0.0000434 OKB in execution gas, plus 0.000160000012 OKB allocated to roles for gas. The release script re-estimates each transaction.

## Confirmed mainnet Settlement 02

Agreement `#1` reconciles **100 rUSD paid = 40 rUSD refunded + 60 rUSD withdrawn + 0 rUSD remaining**. The first 20 rUSD refund left 80 rUSD in the vault with 20 rUSD protected and adjusted entitlements of 56, 12, 8 and 4 rUSD. The four withdrawal receipts recorded circuit input `3` and output `1`. Final transaction [`0xa0f899cb8598575b8a85788096bb8504d1872b276d64a66a8b01df49e3c4b368`](https://www.okx.com/web3/explorer/xlayer/tx/0xa0f899cb8598575b8a85788096bb8504d1872b276d64a66a8b01df49e3c4b368).

Both official RPCs independently verified 19 receipts, including the rUSD mint, exact allowance, payments, refunds and withdrawals, the first refund’s historical state and the final state. The buyer has 940 unbacked rUSD and the one-time claim is consumed. Aggregate actual fees are **0.000141138155761512 OKB** against a **0.005 OKB** ceiling. [Canonical RPC verification](evidence/xlayer-canonical-verification.json) · [Transaction checkpoint](evidence/xlayer-mainnet-settlement.json)

## Continue the four additional cases

The standard order has a zero refund cap, the full refund has no participant payout, the sequential case pays two refunds before either payout, and the reserve-protected case records the vault and obligation immediately after its first withdrawal. The canonical settlement is already finished and counts as Settlement 02. Each additional agreement has a unique deterministic merchant reference.

The preflight at X Layer block 77,739,772 verified all four cases in **31 local fork transactions**. They used **3,526,087 gas**. At the buffered quote of 24,000,002 wei per gas, the estimate is **0.000084626095052174 OKB**, with **0.000120730114060842 OKB** reserved for rate and gas headroom. Combined with actual fees already paid, the projected ceiling is **0.000261868269822354 OKB**. Recorded balances covered the buffer for the deployer, buyer and affiliate. The expected prompts are 19 deployer, 9 buyer and 3 affiliate. [Fork preflight evidence](evidence/xlayer-suite-fork-preflight.json)

The suite first repeats the remaining operations in a disposable Anvil fork using the deployed contracts. It checks the live token, wallet balances and remaining aggregate gas allowance before showing any hidden signing prompt. Use the same command after a known authentication failure. Confirmed steps are re-read from their transaction hashes. If an attempted step has no hash after an ambiguous interruption, preserve its checkpoint and reconcile the sender nonce and explorer receipts before retrying. See [deployment and recovery](DEPLOYMENT.md).

```sh
cd /home/sopski/projects/Revora
PATH="$HOME/.foundry/bin:$PATH" \
REVORA_DEPLOYER_ADDRESS=0x15E3478176C66E65C3EB84EF9c05B74DA93D9A8f \
flock /tmp/revora-mainnet-settlement.lock node scripts/live-settlement.mjs --broadcast --suite
```

After signing, run `node scripts/verify-mainnet.mjs` to independently recheck both RPCs. It validates deployment code, receipt hashes and fees, each completed case’s agreement, token events, TapeOut withdrawal events and final balances. It checks the reserve immediately after the first withdrawal in Settlement 05. Fork reports remain separate from mainnet transaction evidence.
