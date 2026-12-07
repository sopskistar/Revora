# Revora mainnet demo narration

Production script. Target runtime 2:48. One natural, confident professional male narrator. Read the opening in the first five seconds, then aim for about 135–150 words per minute. Leave room for receipt and chart holds. Pair with the [storyboard and sources](MAINNET-STORYBOARD.md).

### 0:00–0:05 · The problem

Revora protects customer refunds before shared revenue is withdrawn.

### 0:05–0:31 · Why ReturnSplit became Revora

When everyone earns from a sale, why should the merchant cover the entire refund? That question started ReturnSplit. The problem shows up in real payment workflows. Some Stripe Connect reversals depend on the recipient’s balance. Adyen recommends explicit splits for partial refunds. Simple Affiliate can recover a paid commission through later earnings. We wanted each order to carry its own refund protection.

### 0:31–0:52 · How the reserve works

The merchant sets the split, refund cap and window before checkout. As soon as the buyer pays, the vault protects the committed amount. Participants can withdraw earnings only while the reserve stays covered. When the merchant approves an eligible refund, the vault sends funds back and recalculates each share.

### 0:52–1:16 · Agreement #1

Here’s Agreement One on X Layer. The buyer paid one hundred demo rUSD. The first refund reduced the merchant’s entitlement from seventy to fifty-six, and the other shares fell with it. The completed ledger shows forty returned to the buyer, sixty withdrawn by participants, and zero left in the vault.

### 1:16–1:42 · Agreement #5

Agreement Five shows why the timing matters. On a hundred-unit payment, the first withdrawal was fifty-six. That left forty-four in the vault, including the full twenty-unit reserve. An eligible twenty-unit refund went back to the buyer after that withdrawal. The final record balances at twenty refunded, eighty withdrawn, and zero remaining.

### 1:42–2:04 · What TapeOut authorizes

X Layer gives anyone a way to check the order and its receipts. On withdrawal, the vault passes two checks to TapeOut’s Cerebr circuit one. Is the amount within the participant’s entitlement? Does the remaining vault still cover the refund? Solidity also enforces both limits and calculates the balances.

### 2:04–2:26 · Mainnet and security evidence

Two X Layer RPCs independently verified five completed settlements, fifty successful transactions and ten TapeOut authorizations. The activity uses unbacked demonstration rUSD. Break Revora shows fourteen defensive cases on local and fork environments, including an attempted withdrawal that would leave the refund reserve short.

### 2:26–2:48 · Who it’s for

Revora is built for creator marketplaces, affiliate platforms and digital stores that share proceeds. We’ll reach marketplaces through direct outreach and developer integrations, and test a usage-based settlement fee with pilot partners. The value is simple. Keep the buyer’s refund funded and give everyone a ledger they can verify.

Split the revenue. Share the refund.
