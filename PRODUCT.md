# Revora product scope

Revenue flows both ways.

Revora is settlement infrastructure for digital-product marketplaces that share revenue among merchants, affiliates, creators and marketplace operators. A buyer's payment is held in an order vault. Participants can withdraw the portion of their entitlement that leaves enough funds for merchant-authorized refunds. Each buyer can read the committed maximum and deadline before paying.

## Jobs and acceptance criteria

| User | Job | Acceptance |
| --- | --- | --- |
| Merchant | Publish a bounded settlement agreement and authorize refunds | Builder validates the split, identifies the buyer, previews reserve effects, gives a reusable checkout link and shows actual payment and refund history |
| Buyer | Fund an agreed order and verify protection | Checkout shows asset, amount, cap, deadline and authorizer. Wallet funds the order. The receipt shows funding and any refund |
| Participant | Understand and withdraw earnings | Workspace shows original, adjusted, reserved, paid and immediately available amounts, and attempts above the safe maximum are rejected |
| Developer or judge | Reconcile and independently verify results | Inspector shows policy, order history, balances, processor, circuit, evidence and explorer links |

## Canonical example

A purchase of 100 is allocated 70, 15, 10 and 5. A 40-unit protected cap leaves 42, 9, 6 and 3 available. Refunding 20 adjusts entitlements to 56, 12, 8 and 4 and leaves 20 protected. Before expiry, the original safe withdrawal limits remain fixed, minus any withdrawals. After all 60 units are withdrawn, the last 20 remains available to refund. With a 100-unit cap all earnings stay reserved during the active window.

## Policy and boundaries

Initial policy is a fixed cap and deadline, with merchant authorization and payment from the named buyer. Approval and execution occur together. A buyer can record a refund request during the window. A pending onchain request requires resolution before reserve release. Approved amounts are paid immediately. Terms, request treatment and any separate marketplace obligations must be visible before checkout. Document details before implementing the state transitions.

Use a single reviewed payment token per deployment. Use a clearly labeled demonstration asset in the public demo. Revora is infrastructure, with no marketplace storefront, fiat rails, lending, cross-chain functions, general-purpose dispute service or in-vault fee deductions.
