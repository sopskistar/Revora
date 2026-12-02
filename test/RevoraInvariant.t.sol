// SPDX-License-Identifier: MIT
pragma solidity 0.8.28;

import {VaultFixture} from "./RevoraVault.t.sol";
import {RevoraVault} from "../contracts/RevoraVault.sol";

contract RevoraInvariantTest is VaultFixture {
    uint256 private orderId;
    uint256 private actions;

    function setUp() public override {
        super.setUp();
        orderId = _create(10_001, 4_023);
        _fund(orderId, 10_001);
    }

    function targetContracts() external view returns (address[] memory targets) {
        targets = new address[](1);
        targets[0] = address(this);
    }

    struct FuzzSelector {
        address addr;
        bytes4[] selectors;
    }

    function targetSelectors() external view returns (FuzzSelector[] memory targets) {
        targets = new FuzzSelector[](1);
        bytes4[] memory selectors = new bytes4[](5);
        selectors[0] = this.actWithdraw.selector;
        selectors[1] = this.actRefund.selector;
        selectors[2] = this.actRequest.selector;
        selectors[3] = this.actDismiss.selector;
        selectors[4] = this.actCloseAndSettle.selector;
        targets[0] = FuzzSelector(address(this), selectors);
    }

    function actWithdraw(uint8 participant, uint64 seed) external {
        RevoraVault.Order memory order = vault.getOrder(orderId);
        if (order.status == RevoraVault.Status.Settled) return;
        uint256 index = participant % order.terms.count;
        uint64 available = vault.getBalances(orderId).available[index];
        if (available != 0) _withdraw(orderId, order.terms.participants[index], 1 + seed % available);
    }

    function actRefund(uint64 seed) external {
        RevoraVault.Order memory order = vault.getOrder(orderId);
        if (order.status != RevoraVault.Status.Funded) return;
        bool pending = order.requestId != bytes32(0);
        if (!pending && block.timestamp >= order.terms.refundBy) return;
        uint64 remaining = pending ? order.requested : order.terms.cap - order.refunded;
        if (remaining != 0) _refund(orderId, 1 + seed % remaining, bytes32(++actions));
    }

    function actRequest(uint64 seed) external {
        RevoraVault.Order memory order = vault.getOrder(orderId);
        if (
            order.status != RevoraVault.Status.Funded || order.requestId != bytes32(0)
                || block.timestamp >= order.terms.refundBy || order.refunded == order.terms.cap
        ) return;
        uint64 remaining = order.terms.cap - order.refunded;
        bytes32 requestId = bytes32(++actions);
        vm.prank(BUYER);
        vault.requestRefund(orderId, 1 + seed % remaining, requestId, order.version);
    }

    function actDismiss(bool merchant) external {
        RevoraVault.Order memory order = vault.getOrder(orderId);
        if (order.requestId == bytes32(0)) return;
        vm.prank(merchant ? MERCHANT : BUYER);
        vault.dismissRequest(orderId, order.version);
    }

    function actCloseAndSettle(bool advanceTime) external {
        RevoraVault.Order memory order = vault.getOrder(orderId);
        if (advanceTime && block.timestamp < order.terms.refundBy) vm.warp(order.terms.refundBy);
        if (
            order.status == RevoraVault.Status.Funded && order.requestId == bytes32(0)
                && (block.timestamp >= order.terms.refundBy || order.refunded == order.terms.cap)
        ) vault.closeProtection(orderId, order.version);
        if (order.status == RevoraVault.Status.ProtectionClosed && vault.getBalances(orderId).vault == 0)
        {
            vault.settle(orderId, order.version);
        }
    }

    function invariantOrderRemainsSolventAndConservesEveryUnit() external view {
        _check(orderId);
    }
}
