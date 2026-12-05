// SPDX-License-Identifier: MIT
pragma solidity 0.8.28;

import {VaultFixture} from "./RevoraVault.t.sol";
import {RevoraVault} from "../contracts/RevoraVault.sol";
import {TapeOutGate} from "../contracts/TapeOutGate.sol";

contract RevoraAcceptanceTest is VaultFixture {
    function _funded(uint64 cap) private returns (uint256 id) {
        id = _create(100, cap);
        _fund(id, 100);
        _check(id);
    }

    function _snapshot(uint256 id) private view returns (bytes32) {
        return keccak256(abi.encode(
            vault.getOrder(id), vault.getBalances(id), vault.accountedAsset(),
            asset.balanceOf(address(vault)), asset.balanceOf(BUYER), asset.balanceOf(MERCHANT),
            asset.balanceOf(AFFILIATE), asset.balanceOf(CREATOR), asset.balanceOf(MARKETPLACE),
            asset.balanceOf(OUTSIDER)
        ));
    }

    function _unchanged(uint256 id, bytes32 beforeAction) private view {
        require(_snapshot(id) == beforeAction, "rejected action changed state");
        _check(id);
    }

    function testParticipantBoundary() public {
        uint256 id = _funded(40);
        bytes32 beforeAction = _snapshot(id);
        RevoraVault.WithdrawalQuote memory quote = vault.previewWithdrawal(id, MERCHANT, 43);
        _eq(quote.available, 42);
        _eq(quote.obligation, 40);
        _eq(quote.input, 2);
        _eq(quote.output, 0);
        _expectWithdrawalRevert(id, 43, RevoraVault.WithdrawalDenied.selector);
        _unchanged(id, beforeAction);
        quote = vault.previewWithdrawal(id, MERCHANT, 42);
        _eq(quote.input, 3);
        _eq(quote.output, 1);
        _withdraw(id, MERCHANT, 42);
        _eq(asset.balanceOf(MERCHANT), 42);
        _check(id);
    }

    function testReserveBoundary() public {
        uint256 id = _funded(100);
        bytes32 beforeAction = _snapshot(id);
        RevoraVault.WithdrawalQuote memory quote = vault.previewWithdrawal(id, MERCHANT, 1);
        _eq(quote.balance, 100);
        _eq(quote.obligation, 100);
        _eq(quote.input, 0);
        _eq(quote.output, 0);
        _expectWithdrawalRevert(id, 1, RevoraVault.WithdrawalDenied.selector);
        _unchanged(id, beforeAction);
    }

    function testOutsiderWithdrawal() public {
        uint256 id = _funded(40);
        bytes32 beforeAction = _snapshot(id);
        uint64 version = _version(id);
        vm.expectRevert(RevoraVault.Unauthorized.selector);
        vm.prank(OUTSIDER);
        vault.withdraw(id, 1, version);
        _unchanged(id, beforeAction);
    }

    function testDuplicateWithdrawal() public {
        uint256 id = _funded(40);
        uint64 usedVersion = _version(id);
        _withdraw(id, MERCHANT, 42);
        bytes32 beforeAction = _snapshot(id);
        vm.expectPartialRevert(RevoraVault.StaleVersion.selector);
        vm.prank(MERCHANT);
        vault.withdraw(id, 42, usedVersion);
        _unchanged(id, beforeAction);
        _expectWithdrawalRevert(id, 42, RevoraVault.WithdrawalDenied.selector);
        _unchanged(id, beforeAction);
        _eq(asset.balanceOf(MERCHANT), 42);
    }

    function testBuyerCannotApproveRefund() public {
        uint256 id = _funded(40);
        uint64 version = _version(id);
        vm.prank(BUYER);
        vault.requestRefund(id, 20, bytes32("claim"), version);
        bytes32 beforeAction = _snapshot(id);
        version = _version(id);
        vm.expectRevert(RevoraVault.Unauthorized.selector);
        vm.prank(BUYER);
        vault.refund(id, 20, bytes32("payment"), version);
        _unchanged(id, beforeAction);
    }

    function testCumulativeRefundCap() public {
        uint256 id = _funded(40);
        _refund(id, 25, bytes32("first"));
        bytes32 beforeAction = _snapshot(id);
        _expectRefundRevert(id, 16, bytes32("second"), RevoraVault.InvalidRefund.selector);
        _unchanged(id, beforeAction);
        _eq(vault.getBalances(id).obligation, 15);
    }

    function testConsumedRefundId() public {
        uint256 id = _funded(40);
        _refund(id, 20, bytes32("used"));
        bytes32 beforeAction = _snapshot(id);
        _expectRefundRevert(id, 20, bytes32("used"), RevoraVault.DuplicateOperation.selector);
        _unchanged(id, beforeAction);
    }

    function testExpiredDiscretionaryRefund() public {
        uint256 id = _funded(40);
        vm.warp(vault.getOrder(id).terms.refundBy);
        bytes32 beforeAction = _snapshot(id);
        _expectRefundRevert(id, 1, bytes32("late"), RevoraVault.DeadlinePassed.selector);
        _unchanged(id, beforeAction);
    }

    function testProcessorUnavailable() public {
        uint256 id = _funded(40);
        localProcessor.setMode(1);
        bytes32 beforeAction = _snapshot(id);
        _expectWithdrawalRevert(id, 1, TapeOutGate.CircuitUnavailable.selector);
        _unchanged(id, beforeAction);
        _refund(id, 20, bytes32("independent"));
        _eq(vault.getOrder(id).refunded, 20);
        _check(id);
    }

    function testProcessorInvalidOutput() public {
        uint256 id = _funded(40);
        localProcessor.setMode(2);
        bytes32 beforeAction = _snapshot(id);
        _expectWithdrawalRevert(id, 1, TapeOutGate.CircuitUnavailable.selector);
        _unchanged(id, beforeAction);
    }

    function testProcessorMalformedOutput() public {
        uint256 id = _funded(40);
        localProcessor.setMode(4);
        bytes32 beforeAction = _snapshot(id);
        _expectWithdrawalRevert(id, 1, TapeOutGate.CircuitUnavailable.selector);
        _unchanged(id, beforeAction);
    }

    function testProcessorConflictingOutput() public {
        uint256 id = _funded(40);
        localProcessor.setMode(3);
        bytes32 beforeAction = _snapshot(id);
        _expectWithdrawalRevert(id, 43, TapeOutGate.CircuitMismatch.selector);
        _unchanged(id, beforeAction);
    }

    function testReducedEntitlementAndRounding() public {
        RevoraVault.Terms memory terms = _terms(7, 2);
        terms.count = 3;
        terms.participants[3] = address(0);
        terms.shares = [uint16(5_000), 3_000, 2_000, 0];
        vm.prank(MERCHANT);
        uint256 id = vault.createAgreement(terms, bytes32("rounding"));
        _fund(id, 7);
        RevoraVault.Balances memory balances = vault.getBalances(id);
        _eq(balances.original[0], 4);
        _eq(balances.original[1], 2);
        _eq(balances.original[2], 1);
        _refund(id, 2, bytes32("rounding refund"));
        balances = vault.getBalances(id);
        _eq(balances.adjusted[0], 3);
        _eq(balances.adjusted[1], 1);
        _eq(balances.adjusted[2], 1);
        bytes32 beforeAction = _snapshot(id);
        _expectWithdrawalRevert(id, 4, RevoraVault.WithdrawalDenied.selector);
        _unchanged(id, beforeAction);
        vault.closeProtection(id, _version(id));
        _expectUnsettledBalance(id);
        _withdraw(id, MERCHANT, 3);
        _withdraw(id, AFFILIATE, 1);
        _withdraw(id, CREATOR, 1);
        vault.settle(id, _version(id));
        _eq(uint8(vault.getOrder(id).status), uint8(RevoraVault.Status.Settled));
        _eq(vault.getBalances(id).vault, 0);
        _check(id);
    }

    function _expectUnsettledBalance(uint256 id) private {
        bytes32 beforeAction = _snapshot(id);
        uint64 version = _version(id);
        vm.expectRevert(RevoraVault.BalanceOutstanding.selector);
        vm.prank(OUTSIDER);
        vault.settle(id, version);
        _unchanged(id, beforeAction);
    }
}
