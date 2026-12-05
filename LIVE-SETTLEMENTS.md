# Live Settlements

[Public settlement records](https://revora-six-sand.vercel.app/settlements/) read the source-verified vault on X Layer mainnet, chain 196. The inspector links confirmed agreement, funding, refund, withdrawal and settlement events to the X Layer explorer and displays the participant ledger, reserve and conservation equation. Project-wallet orders are labeled as protocol verification. rUSD has no backing or redemption value.

## Verified deployment · December 5, 2026

| Contract | Address | Receipt |
| --- | --- | --- |
| Vault | [`0x950Da09A280FF074031dEaD65C704df760D1B914`](https://www.okx.com/web3/explorer/xlayer/address/0x950Da09A280FF074031dEaD65C704df760D1B914) | [`0x7173e3c582a37859591118e7bbbd7844e335ad6d95d92dd0d7849897e8cca24e`](https://www.okx.com/web3/explorer/xlayer/tx/0x7173e3c582a37859591118e7bbbd7844e335ad6d95d92dd0d7849897e8cca24e) |
| rUSD | [`0x390bC613b1856897b8cDa1138DbAC2BfFc20e525`](https://www.okx.com/web3/explorer/xlayer/address/0x390bC613b1856897b8cDa1138DbAC2BfFc20e525) | [`0x8424a99aae27d326b9e262fb57f3288e8d51510fe8bd1c49f0e6505c492390fc`](https://www.okx.com/web3/explorer/xlayer/tx/0x8424a99aae27d326b9e262fb57f3288e8d51510fe8bd1c49f0e6505c492390fc) |

OKLink reported `Pass - Verified` for both contracts. Both official RPC endpoints independently returned matching creation code and runtime bytecode against the compiled artifacts. The vault's immutable asset and processor were checked with RPC reads. The contracts have no administrator capable of extracting vault funds. Order actions use the parties and balances committed by the agreement. [Verified manifest](evidence/xlayer-deployment-verified.json) · [Deployment receipts](evidence/xlayer-mainnet-settlement.json)

Deployment cost **0.000097725896143824 OKB**. After deployment the dedicated signer held **0.000402274103856176 OKB**, nonce `2`. The aggregate budget remaining before any further transactions was **0.004902274103856176 OKB**. The buffered remaining canonical path was projected at approximately 0.0000434 OKB in execution gas, plus 0.000160000012 OKB allocated to roles for gas. The release script re-estimates each transaction.

## Lifecycle evidence

The saved deployment checkpoint contains the two confirmed deployment transactions. The first payment, refunds, withdrawals and final settlement require interactive role signatures. A rejected dry run appears as an RPC result with no explorer receipt. Additional public cases are subject to the same budget and must exercise a distinct behavior. A partial refund before withdrawals and two successive refunds are already part of the canonical sequence. An uneven 50/30/20 split across seven smallest units is covered by the local security suite. Native USDC needs separate approval and the public buyer wallet printed by encrypted role setup.

To verify the persisted deployment and settlement receipts independently:

```sh
forge build
node scripts/verify-mainnet.mjs
```

The verifier queries both official X Layer endpoints and compares deployment input, runtime, immutable settings, sender, nonce, receipt, and gas. When a canonical settlement is present, it also verifies its onchain final accounting and all four TapeOut withdrawal events. [TapeOut integration](TAPEOUT-INTEGRATION.md) · [Security casebook](ATTACKS.md)
