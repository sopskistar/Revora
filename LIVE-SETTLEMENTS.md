# Live Settlements

[Public settlement records](https://revora-six-sand.vercel.app/settlements/) read the source-verified vault on X Layer mainnet, chain 196. The inspector links confirmed agreement, funding, refund, withdrawal and settlement events to the X Layer explorer and displays the participant ledger, reserve and conservation equation. Project-wallet orders are labeled as protocol verification. rUSD has no backing or redemption value.

## Verified deployment · December 5, 2026

| Contract | Address | Receipt |
| --- | --- | --- |
| Vault | [`0x950Da09A280FF074031dEaD65C704df760D1B914`](https://www.okx.com/web3/explorer/xlayer/address/0x950Da09A280FF074031dEaD65C704df760D1B914) | [`0x7173e3c582a37859591118e7bbbd7844e335ad6d95d92dd0d7849897e8cca24e`](https://www.okx.com/web3/explorer/xlayer/tx/0x7173e3c582a37859591118e7bbbd7844e335ad6d95d92dd0d7849897e8cca24e) |
| rUSD | [`0x390bC613b1856897b8cDa1138DbAC2BfFc20e525`](https://www.okx.com/web3/explorer/xlayer/address/0x390bC613b1856897b8cDa1138DbAC2BfFc20e525) | [`0x8424a99aae27d326b9e262fb57f3288e8d51510fe8bd1c49f0e6505c492390fc`](https://www.okx.com/web3/explorer/xlayer/tx/0x8424a99aae27d326b9e262fb57f3288e8d51510fe8bd1c49f0e6505c492390fc) |

OKLink reported `Pass - Verified` for both contracts. Both official RPC endpoints independently returned matching creation code and runtime bytecode against the compiled artifacts. The vault's immutable asset and processor were checked with RPC reads. The contracts have no administrator capable of extracting vault funds. Order actions use the parties and balances committed by the agreement. [Verified manifest](evidence/xlayer-deployment-verified.json) · [Deployment receipts](evidence/xlayer-mainnet-settlement.json)

Deployment cost **0.000097725896143824 OKB**. After deployment the dedicated signer held **0.000402274103856176 OKB**, nonce `2`. The aggregate budget remaining before any further transactions was **0.004902274103856176 OKB**. The buffered remaining canonical path was projected at approximately 0.0000434 OKB in execution gas, plus 0.000160000012 OKB allocated to roles for gas. The release script re-estimates each transaction.

## Five verified mainnet settlements

Both official X Layer RPCs independently agreed on **50 successful transaction receipts**, **10 TapeOut authorizations** through Cerebr circuit 1 and **0.000225764250813686 OKB** in aggregate fees. The receipts include two deployments, four role gas transfers and 44 order or asset operations. The four role transfers moved gas funds to the signers. The fee total includes execution and any rollup fees actually charged. [Full receipt checkpoint](evidence/xlayer-mainnet-settlement.json) · [Dual-RPC verification](evidence/xlayer-mainnet-verification.json)

| Settlement | On-chain agreement | Paid (rUSD) | Refunded (rUSD) | Withdrawn (rUSD) | In vault (rUSD) | Authorizations | Finalization |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| [Standard settlement](https://revora-six-sand.vercel.app/settlements/#settlement-01) | 2 | 80 | 0 | 80 | 0 | 2 | [Final receipt](https://www.okx.com/web3/explorer/xlayer/tx/0x2d6c51ed9de3be6b48eca38a596c04f32eaeb1e7ec7f37ae6e098ec4a89d1bfc) |
| [Partial refund](https://revora-six-sand.vercel.app/settlements/#settlement-02) | 1 | 100 | 40 | 60 | 0 | 4 | [Final receipt](https://www.okx.com/web3/explorer/xlayer/tx/0xa0f899cb8598575b8a85788096bb8504d1872b276d64a66a8b01df49e3c4b368) |
| [Full refund](https://revora-six-sand.vercel.app/settlements/#settlement-03) | 3 | 50 | 50 | 0 | 0 | 0 | [Final receipt](https://www.okx.com/web3/explorer/xlayer/tx/0x9b1e3edcb3db46dad43e2e701d24bd50ee4322ea9cd82894f38c2ad131d910a2) |
| [Sequential partial refunds](https://revora-six-sand.vercel.app/settlements/#settlement-04) | 4 | 100 | 30 | 70 | 0 | 2 | [Final receipt](https://www.okx.com/web3/explorer/xlayer/tx/0x53a762ae4985d50c1db2b03606f81c0cbe08ae7f7c01415ea328947a3e1cc5fa) |
| [Reserve-protected settlement](https://revora-six-sand.vercel.app/settlements/#settlement-05) | 5 | 100 | 20 | 80 | 0 | 2 | [Final receipt](https://www.okx.com/web3/explorer/xlayer/tx/0xd581a57986b0cd50374277db53242695b50eddd129628f4a7708b48550ada7d7) |

All five orders are settled with zero outstanding reserve. The total is **430 rUSD = 140 refunded + 290 withdrawn + 0 remaining**. After Settlement 02’s first refund, adjusted entitlements were 56, 12, 8 and 4 rUSD with 20 rUSD protected. In Settlement 05, the first 56 rUSD withdrawal left 44 rUSD in the vault and the full 20 rUSD reserve at block 77,746,977. The later 20 rUSD refund consumed that reserve. Settlement 03 refunded the entire 50 rUSD and required no beneficiary withdrawal. [First reserve-protected withdrawal](https://www.okx.com/web3/explorer/xlayer/tx/0xd60f69df4f2f03a753bc4e20ee74c85b3a4f9eb8ff889f72864f824aded0ad6e)

### Wallet balances checked on both RPCs

| Wallet | Native OKB |
| --- | ---: |
| Deployer | 0.00015638989269916 |
| Buyer | 0.0000156652009721 |
| Affiliate | 0.00002890252207521 |
| Creator | 0.000036667386722282 |
| Marketplace | 0.000036610746717562 |

The buyer had 710 unbacked rUSD after the five settlements and had used the one-time claim. The aggregate confirmed fees stayed below the 0.005 OKB ceiling.

## Reproduce the verification

```sh
forge build
node scripts/verify-mainnet.mjs
```

The verifier checks signed intent where recorded, receipt status, exact rUSD transfers, agreement and finalization events, payout recipient and circuit bits, historic refund allocation and reserve, block timestamps, and final state. The live application uses the independently verified receipt index and re-reads the corresponding order and events on X Layer. The earlier [fork preflight](evidence/xlayer-suite-fork-preflight.json) remains separate from the real mainnet records. The unsigned unsafe withdrawal remains a read-only call with no transaction hash.
