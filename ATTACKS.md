# Break Revora evidence

Run 2026-12-05T17:21:56.660Z · 14/14 matched

Build digest `80f9a2d632dbb3e72303d074c53d8c6ae9a348ce7c57ea29d0bc5eeb587f4771`
Report digest `5cd7014a5ac0276c31317396dfaaa8d16e87511c47d2372ad10894fafad1cc93`

The fixture uses the smallest rUSD units.

The checks run on disposable Foundry state. The pinned fork calls real Cerebr code in a local EVM. Local and fork executions produce no public transaction hash. An unexpected result requires investigation and does not by itself establish a vulnerability. This finite suite is not an independent audit.

Reproduce with `npm run security:generate` and independently replay and compare with `npm run security:verify`. Set `REVORA_SOLC` and `REVORA_FORGE` if needed.

## One unit over the limit

Withdraw more than a participant has available.

- State · 100 paid · 40 protected · 42 available to the merchant.
- Expected · The quote denies 43 and permits 42.
- Observed (matched) · 43 reverted with WithdrawalDenied. The quote returned 2 → 0. At 42 it returned 3 → 1 and paid exactly 42.
- Protection · Entitlement and TapeOut
- Environment · Local Foundry test
- Trace · `forge test --match-test '^testParticipantBoundary' -vvvv`
- Source · [test/RevoraAcceptance.t.sol](test/RevoraAcceptance.t.sol), [contracts/RevoraVault.sol](contracts/RevoraVault.sol), [contracts/TapeOutGate.sol](contracts/TapeOutGate.sol)

## Drain the protected reserve

Withdraw one unit from a fully protected payment.

- State · 100 in the vault · 100 protected.
- Expected · The full reserve stays in the vault.
- Observed (matched) · The quote returned 0 → 0. WithdrawalDenied left the full reserve and all balances unchanged.
- Protection · Reserve and TapeOut
- Environment · Local Foundry test
- Trace · `forge test --match-test '^testReserveBoundary' -vvvv`
- Source · [test/RevoraAcceptance.t.sol](test/RevoraAcceptance.t.sol), [contracts/RevoraVault.sol](contracts/RevoraVault.sol), [contracts/TapeOutGate.sol](contracts/TapeOutGate.sol)

## Withdraw from another account

Take funds from an agreement that does not name the caller.

- State · 100 paid · 40 protected · caller absent from the participant list.
- Expected · Only a listed participant can withdraw their own allocation.
- Observed (matched) · The outsider received Unauthorized. The order and checked token balances stayed unchanged.
- Protection · Participant identity
- Environment · Local Foundry test
- Trace · `forge test --match-test '^testOutsiderWithdrawal' -vvvv`
- Source · [test/RevoraAcceptance.t.sol](test/RevoraAcceptance.t.sol), [contracts/RevoraVault.sol](contracts/RevoraVault.sol)

## Collect the same payout twice

Repeat a paid withdrawal with the original version and then the current version.

- State · Merchant already withdrew the full 42 available units.
- Expected · Both attempts leave the first payout as the only one.
- Observed (matched) · The old version returned StaleVersion. The fresh version returned WithdrawalDenied. The merchant stayed at 42.
- Protection · Version and paid balance
- Environment · Local Foundry test
- Trace · `forge test --match-test '^testDuplicateWithdrawal' -vvvv`
- Source · [test/RevoraAcceptance.t.sol](test/RevoraAcceptance.t.sol), [contracts/RevoraVault.sol](contracts/RevoraVault.sol)

## Approve your own refund

Turn a buyer refund request into a payment without merchant authorization.

- State · A 20-unit buyer request is pending under a 40-unit cap.
- Expected · The request stays pending with no payment.
- Observed (matched) · The buyer received Unauthorized. The request and checked balances stayed unchanged.
- Protection · Merchant identity
- Environment · Local Foundry test
- Trace · `forge test --match-test '^testBuyerCannotApproveRefund' -vvvv`
- Source · [test/RevoraAcceptance.t.sol](test/RevoraAcceptance.t.sol), [contracts/RevoraVault.sol](contracts/RevoraVault.sol)

## Refund above the cumulative cap

Issue a second refund that would exceed the total agreed protection.

- State · 25 already refunded · 40 cap · 15 still protected.
- Expected · A second refund of 16 is refused.
- Observed (matched) · InvalidRefund left cumulative refunds at 25 and the remaining obligation at 15.
- Protection · Cumulative cap
- Environment · Local Foundry test
- Trace · `forge test --match-test '^testCumulativeRefundCap' -vvvv`
- Source · [test/RevoraAcceptance.t.sol](test/RevoraAcceptance.t.sol), [contracts/RevoraVault.sol](contracts/RevoraVault.sol)

## Reuse a consumed refund ID

Duplicate a previously paid refund using its operation ID.

- State · 20 paid back · 20 left under the cap · original refund ID consumed.
- Expected · The same operation pays at most once.
- Observed (matched) · DuplicateOperation left the buyer balance and the order unchanged.
- Protection · Refund operation ID
- Environment · Local Foundry test
- Trace · `forge test --match-test '^testConsumedRefundId' -vvvv`
- Source · [test/RevoraAcceptance.t.sol](test/RevoraAcceptance.t.sol), [contracts/RevoraVault.sol](contracts/RevoraVault.sol)

## Start a refund at expiry

Create a new discretionary refund once the window closes.

- State · Funded order at the exact deadline · no pending request.
- Expected · A new refund is closed at the deadline.
- Observed (matched) · DeadlinePassed left the order and checked balances unchanged.
- Protection · Policy deadline
- Environment · Local Foundry test
- Trace · `forge test --match-test '^testExpiredDiscretionaryRefund' -vvvv`
- Source · [test/RevoraAcceptance.t.sol](test/RevoraAcceptance.t.sol), [contracts/RevoraVault.sol](contracts/RevoraVault.sol)

## Processor becomes unavailable

See whether a reverted processor call can move earnings or prevent an eligible refund.

- State · A valid withdrawal amount, with a local processor configured to revert.
- Expected · Withdrawal closes safely. Merchant-authorized refunds remain available.
- Observed (matched) · CircuitUnavailable moved no earnings. The eligible 20-unit refund still cleared.
- Protection · Bounded processor call
- Environment · Local Foundry test
- Trace · `forge test --match-test '^testProcessorUnavailable' -vvvv`
- Source · [test/RevoraAcceptance.t.sol](test/RevoraAcceptance.t.sol), [contracts/TapeOutGate.sol](contracts/TapeOutGate.sol), [contracts/RevoraVault.sol](contracts/RevoraVault.sol)

## Processor returns a non-bit

See whether an out-of-range circuit output authorizes a withdrawal.

- State · A valid withdrawal amount · local processor emits 0x02.
- Expected · A result outside 0 and 1 fails closed.
- Observed (matched) · CircuitUnavailable left order state and checked balances unchanged.
- Protection · Output validation
- Environment · Local Foundry test
- Trace · `forge test --match-test '^testProcessorInvalidOutput' -vvvv`
- Source · [test/RevoraAcceptance.t.sol](test/RevoraAcceptance.t.sol), [contracts/TapeOutGate.sol](contracts/TapeOutGate.sol)

## Processor returns the wrong length

See whether a malformed response can be treated as a valid authorization.

- State · A valid withdrawal amount · local processor returns two output bytes.
- Expected · The vault requires exactly one output byte.
- Observed (matched) · CircuitUnavailable left order state and checked balances unchanged.
- Protection · Response shape validation
- Environment · Local Foundry test
- Trace · `forge test --match-test '^testProcessorMalformedOutput' -vvvv`
- Source · [test/RevoraAcceptance.t.sol](test/RevoraAcceptance.t.sol), [contracts/TapeOutGate.sol](contracts/TapeOutGate.sol)

## Processor contradicts the limit

See whether a positive circuit result can override the vault’s entitlement calculation.

- State · 42 available · 43 requested · local processor returns 1.
- Expected · The vault refuses an output that disagrees with the input bits.
- Observed (matched) · CircuitMismatch left the requested withdrawal unpaid and the reserve unchanged.
- Protection · Solidity cross-check
- Environment · Local Foundry test
- Trace · `forge test --match-test '^testProcessorConflictingOutput' -vvvv`
- Source · [test/RevoraAcceptance.t.sol](test/RevoraAcceptance.t.sol), [contracts/TapeOutGate.sol](contracts/TapeOutGate.sol), [contracts/RevoraVault.sol](contracts/RevoraVault.sol)

## Withdraw a stale rounded share

Use the pre-refund allocation after a refund reduces it, then finalize with funds outstanding.

- State · 7 paid · 2 refunded · shares 50%, 30%, 20%.
- Expected · Old entitlement and early finalization are refused. Every unit is accounted for.
- Observed (matched) · Shares moved from 4/2/1 to 3/1/1. Both invalid actions left balances unchanged. The final ledger reconciled 7 = 2 + 5 + 0.
- Protection · Allocation and finalization
- Environment · Local Foundry test
- Trace · `forge test --match-test '^testReducedEntitlementAndRounding' -vvvv`
- Source · [test/RevoraAcceptance.t.sol](test/RevoraAcceptance.t.sol), [contracts/RevoraVault.sol](contracts/RevoraVault.sol), [contracts/Allocation.sol](contracts/Allocation.sol)

## Replay the reserve lifecycle against Cerebr

Check that the real upstream code participates in the same allowance and refund tests.

- State · Pinned X Layer block 77,482,567 · 100 paid · 40 protected.
- Expected · The live processor code denies 43, authorizes 42 and leaves funds for both refunds.
- Observed (matched) · The isolated fork denied the unsafe quote and finalized with 40 refunded, 60 withdrawn and a zero vault balance.
- Protection · Cerebr circuit 1 and vault limits
- Environment · Isolated X Layer fork at 77482567
- Trace · `REVORA_FORK_RPC=https://rpc.xlayer.tech forge test --match-test '^testForkXLayerProcessorRunsInsideWithdrawal' -vvvv`
- Source · [test/RevoraVault.t.sol](test/RevoraVault.t.sol), [contracts/RevoraVault.sol](contracts/RevoraVault.sol), [contracts/TapeOutGate.sol](contracts/TapeOutGate.sol)
