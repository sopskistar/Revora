// SPDX-License-Identifier: MIT
pragma solidity 0.8.28;

import {ERC20} from "@openzeppelin/contracts/token/ERC20/ERC20.sol";
import {RevoraVault} from "../contracts/RevoraVault.sol";
import {RevoraTestAsset} from "../contracts/RevoraTestAsset.sol";
import {Allocation} from "../contracts/Allocation.sol";
import {ITapeOut, TapeOutGate} from "../contracts/TapeOutGate.sol";

interface Vm {
    function prank(address sender) external;
    function warp(uint256 timestamp) external;
    function expectRevert(bytes4 selector) external;
    function expectPartialRevert(bytes4 selector) external;
    function envOr(string calldata name, string calldata defaultValue) external returns (string memory);
    function createSelectFork(string calldata url, uint256 blockNumber) external returns (uint256);
    function skip(bool skipTest) external;
}

contract LocalProcessor is ITapeOut {
    uint8 public mode;

    function setMode(uint8 value) external {
        mode = value;
    }

    function circuitInfo(uint256) external pure returns (uint32, uint32, uint32, uint32) {
        return (2, 1, 0, 2);
    }

    function netlist(uint256) external pure returns (bytes memory) {
        return hex"0000000300000200000004000004";
    }

    function eval(uint256 id, bytes calldata input) external view returns (bytes memory) {
        require(id == 1 && input.length == 1 && uint8(input[0]) < 4);
        require(mode != 1, "processor unavailable");
        if (mode == 2) return hex"02";
        if (mode == 3) return hex"01";
        if (mode == 4) return hex"0100";
        return abi.encodePacked(input[0] == 0x03 ? bytes1(0x01) : bytes1(0x00));
    }
}

contract TaxedAsset is ERC20 {
    constructor(address buyer) ERC20("Tax fixture", "TAX") {
        _mint(buyer, 100);
    }

    function _update(address from, address to, uint256 amount) internal override {
        if (from != address(0) && to != address(0)) {
            super._update(from, address(0), 1);
            --amount;
        }
        super._update(from, to, amount);
    }
}

abstract contract VaultFixture {
    Vm internal constant vm = Vm(address(uint160(uint256(keccak256("hevm cheat code")))));
    address internal constant MERCHANT = address(0x701);
    address internal constant BUYER = address(0x702);
    address internal constant AFFILIATE = address(0x703);
    address internal constant CREATOR = address(0x704);
    address internal constant MARKETPLACE = address(0x705);
    address internal constant OUTSIDER = address(0x706);

    RevoraVault internal vault;
    RevoraTestAsset internal asset;
    LocalProcessor internal localProcessor;

    function setUp() public virtual {
        asset = new RevoraTestAsset();
        localProcessor = new LocalProcessor();
        vault = new RevoraVault(asset, localProcessor);
        _prepareBuyer();
    }

    function _prepareBuyer() internal {
        vm.prank(BUYER);
        asset.claim();
        vm.prank(BUYER);
        asset.approve(address(vault), type(uint256).max);
    }

    function _terms(uint64 payment, uint64 cap) internal view returns (RevoraVault.Terms memory terms) {
        terms.buyer = BUYER;
        terms.payment = payment;
        terms.cap = cap;
        terms.fundBy = uint64(block.timestamp + 1 days);
        terms.refundBy = uint64(block.timestamp + 7 days);
        terms.count = 4;
        terms.participants = [MERCHANT, AFFILIATE, CREATOR, MARKETPLACE];
        terms.shares = [uint16(7_000), 1_500, 1_000, 500];
        terms.title = "Digital creator kit";
    }

    function _expectInvalidTerms(RevoraVault.Terms memory terms) internal {
        vm.expectRevert(RevoraVault.InvalidTerms.selector);
        vault.createAgreement(terms, bytes32("invalid"));
    }

    function _create(uint64 payment, uint64 cap) internal returns (uint256) {
        RevoraVault.Terms memory terms = _terms(payment, cap);
        bytes32 referenceId = bytes32(vault.orderCount() + uint256(bytes32("agreement")));
        vm.prank(MERCHANT);
        return vault.createAgreement(terms, referenceId);
    }

    function _fund(uint256 id, uint64 amount) internal {
        vm.prank(BUYER);
        vault.fund(id, amount);
    }

    function _refund(uint256 id, uint64 amount, bytes32 refundId) internal {
        uint64 version = _version(id);
        vm.prank(MERCHANT);
        vault.refund(id, amount, refundId, version);
    }

    function _expectRefundRevert(uint256 id, uint64 amount, bytes32 refundId, bytes4 selector) internal {
        uint64 version = _version(id);
        vm.expectRevert(selector);
        vm.prank(MERCHANT);
        vault.refund(id, amount, refundId, version);
    }

    function _expectWithdrawalRevert(uint256 id, uint64 amount, bytes4 selector) internal {
        uint64 version = _version(id);
        vm.expectPartialRevert(selector);
        vm.prank(MERCHANT);
        vault.withdraw(id, amount, version);
    }

    function _withdraw(uint256 id, address account, uint64 amount) internal {
        uint64 version = _version(id);
        vm.prank(account);
        vault.withdraw(id, amount, version);
    }

    function _version(uint256 id) internal view returns (uint64) {
        return vault.getOrder(id).version;
    }

    function _check(uint256 id) internal view {
        RevoraVault.Order memory order = vault.getOrder(id);
        RevoraVault.Balances memory balances = vault.getBalances(id);
        _eq(order.terms.payment, uint256(order.refunded) + order.withdrawn + balances.vault);
        require(balances.vault >= balances.obligation, "refund insolvent");
        require(order.refunded <= order.terms.cap, "refund cap exceeded");
        uint256 adjusted;
        uint256 reserve;
        uint256 available;
        for (uint256 i; i < 4; ++i) {
            adjusted += balances.adjusted[i];
            reserve += balances.reserved[i];
            available += balances.available[i];
            _eq(
                balances.adjusted[i],
                uint256(balances.reserved[i]) + balances.available[i] + order.paid[i]
            );
        }
        _eq(adjusted, order.terms.payment - order.refunded);
        _eq(reserve, balances.obligation);
        _eq(available, balances.vault - balances.obligation);
        _eq(asset.balanceOf(address(vault)), vault.accountedAsset());
    }

    function _eq(uint256 actual, uint256 expected) internal pure {
        require(actual == expected, "incorrect amount or state");
    }
}

contract RevoraVaultTest is VaultFixture {
    function testCanonicalWithdrawalsThenRefundsAndFinalSettlement() public {
        uint256 id = _create(100, 40);
        _fund(id, 100);
        RevoraVault.Balances memory balances = vault.getBalances(id);
        _eq(balances.vault, 100);
        _eq(balances.obligation, 40);
        _eq(balances.original[0], 70);
        _eq(balances.original[1], 15);
        _eq(balances.original[2], 10);
        _eq(balances.original[3], 5);
        _eq(balances.available[0], 42);
        _eq(balances.available[1], 9);
        _eq(balances.available[2], 6);
        _eq(balances.available[3], 3);
        _eq(balances.reserved[0], 28);

        RevoraVault.WithdrawalQuote memory denied = vault.previewWithdrawal(id, MERCHANT, 43);
        _eq(denied.input, 2);
        _eq(denied.output, 0);
        _expectWithdrawalRevert(id, 43, RevoraVault.WithdrawalDenied.selector);

        _withdraw(id, MERCHANT, 42);
        _withdraw(id, AFFILIATE, 9);
        _withdraw(id, CREATOR, 6);
        _withdraw(id, MARKETPLACE, 3);
        _check(id);

        _refund(id, 20, bytes32("partial"));
        balances = vault.getBalances(id);
        _eq(balances.vault, 20);
        _eq(balances.obligation, 20);
        _eq(balances.adjusted[0], 56);
        _eq(balances.adjusted[1], 12);
        _eq(balances.adjusted[2], 8);
        _eq(balances.adjusted[3], 4);
        _eq(balances.available[0], 0);
        _check(id);

        _refund(id, 20, bytes32("remainder"));
        vault.closeProtection(id, _version(id));
        vault.settle(id, _version(id));
        _eq(uint8(vault.getOrder(id).status), uint8(RevoraVault.Status.Settled));
        _eq(asset.balanceOf(BUYER), asset.FAUCET_AMOUNT() - 60);
        _eq(asset.balanceOf(MERCHANT), 42);
        _check(id);
    }

    function testCanonicalRefundBeforeWithdrawalsPreservesAvailability() public {
        uint256 id = _create(100, 40);
        _fund(id, 100);
        _refund(id, 20, bytes32("early"));
        RevoraVault.Balances memory balances = vault.getBalances(id);
        _eq(balances.available[0], 42);
        _eq(balances.available[1], 9);
        _eq(balances.available[2], 6);
        _eq(balances.available[3], 3);
        _withdraw(id, CREATOR, 2);
        _withdraw(id, CREATOR, 4);
        _check(id);
    }

    function testFullyRefundableOrderRejectsAllWithdrawalAndPaysFullRefund() public {
        uint256 id = _create(100, 100);
        _fund(id, 100);
        RevoraVault.WithdrawalQuote memory denied = vault.previewWithdrawal(id, MERCHANT, 1);
        _eq(denied.input, 0);
        _eq(denied.output, 0);
        _expectWithdrawalRevert(id, 1, RevoraVault.WithdrawalDenied.selector);
        _refund(id, 100, bytes32("full"));
        vault.closeProtection(id, _version(id));
        vault.settle(id, _version(id));
        _eq(asset.balanceOf(BUYER), asset.FAUCET_AMOUNT());
        _check(id);
    }

    function testAgreementRejectsInvalidInputsAndDuplicateReference() public {
        RevoraVault.Terms memory terms = _terms(100, 40);
        terms.count = 0;
        _expectInvalidTerms(terms);
        terms = _terms(100, 40);
        terms.buyer = address(0);
        _expectInvalidTerms(terms);
        terms = _terms(100, 40);
        terms.participants[1] = terms.participants[0];
        _expectInvalidTerms(terms);
        terms = _terms(100, 40);
        terms.participants[1] = address(0);
        _expectInvalidTerms(terms);
        terms = _terms(100, 40);
        terms.shares[3] += 1;
        _expectInvalidTerms(terms);
        terms = _terms(0, 0);
        _expectInvalidTerms(terms);
        terms = _terms(100, 101);
        _expectInvalidTerms(terms);
        terms = _terms(100, 40);
        terms.refundBy = terms.fundBy - 1;
        _expectInvalidTerms(terms);
        terms = _terms(100, 40);
        terms.fundBy = uint64(block.timestamp);
        _expectInvalidTerms(terms);
        terms = _terms(100, 40);
        terms.title = "";
        _expectInvalidTerms(terms);

        _create(100, 40);
        vm.expectRevert(RevoraVault.DuplicateOperation.selector);
        vm.prank(MERCHANT);
        vault.createAgreement(_terms(100, 40), bytes32("agreement"));
    }

    function testRejectsIncorrectExpiredUnauthorizedAndDuplicateFunding() public {
        uint256 id = _create(100, 40);
        vm.expectRevert(RevoraVault.Unauthorized.selector);
        vault.fund(id, 100);
        vm.expectRevert(RevoraVault.IncorrectPayment.selector);
        _fund(id, 99);
        _fund(id, 100);
        vm.expectRevert(RevoraVault.InvalidStatus.selector);
        _fund(id, 100);
        id = _create(100, 40);
        vm.warp(vault.getOrder(id).terms.fundBy);
        vm.expectRevert(RevoraVault.DeadlinePassed.selector);
        _fund(id, 100);
    }

    function testFundingBalanceAndTokenBehavior() public {
        uint64 insufficient = uint64(asset.FAUCET_AMOUNT() + 1);
        uint256 id = _create(insufficient, 0);
        vm.expectPartialRevert(bytes4(keccak256("ERC20InsufficientBalance(address,uint256,uint256)")));
        _fund(id, insufficient);
        _eq(uint8(vault.getOrder(id).status), uint8(RevoraVault.Status.AwaitingPayment));

        vm.expectRevert(RevoraVault.InvalidAsset.selector);
        new RevoraVault(ERC20(OUTSIDER), localProcessor);

        TaxedAsset taxed = new TaxedAsset(BUYER);
        vault = new RevoraVault(taxed, localProcessor);
        vm.prank(BUYER);
        taxed.approve(address(vault), type(uint256).max);
        id = _create(100, 40);
        vm.expectRevert(RevoraVault.UnsupportedTransfer.selector);
        _fund(id, 100);
        _eq(taxed.balanceOf(BUYER), 100);
        _eq(vault.accountedAsset(), 0);
    }

    function testPendingClaimSurvivesExpiryUntilMerchantResolvesIt() public {
        uint256 id = _create(100, 40);
        _fund(id, 100);
        bytes32 requestId = bytes32("request");
        uint64 version = _version(id);
        vm.prank(BUYER);
        vault.requestRefund(id, 20, requestId, version);
        vm.warp(vault.getOrder(id).terms.refundBy);

        version = _version(id);
        vm.expectRevert(RevoraVault.PendingRequest.selector);
        vault.closeProtection(id, version);
        _expectRefundRevert(id, 21, bytes32("excess"), RevoraVault.InvalidRefund.selector);
        _refund(id, 20, bytes32("approved"));
        _eq(vault.getBalances(id).obligation, 20);
        _expectRefundRevert(id, 1, bytes32("late"), RevoraVault.DeadlinePassed.selector);

        vault.closeProtection(id, _version(id));
        version = _version(id);
        vm.expectRevert(RevoraVault.BalanceOutstanding.selector);
        vault.settle(id, version);
        _eq(vault.getBalances(id).obligation, 0);
        _withdraw(id, MERCHANT, 56);
        _withdraw(id, AFFILIATE, 12);
        _withdraw(id, CREATOR, 8);
        _withdraw(id, MARKETPLACE, 4);
        vault.settle(id, _version(id));
        _check(id);
    }

    function testRejectsStaleUnauthorizedAndDuplicateActions() public {
        uint256 id = _create(100, 40);
        uint64 version = _version(id);
        _expectRefundRevert(id, 1, bytes32("early"), RevoraVault.InvalidStatus.selector);
        _fund(id, 100);
        vm.expectPartialRevert(RevoraVault.StaleVersion.selector);
        vm.prank(MERCHANT);
        vault.withdraw(id, 1, version);
        version = _version(id);
        vm.expectRevert(RevoraVault.Unauthorized.selector);
        vault.refund(id, 1, bytes32("outside"), version);
        vm.expectRevert(RevoraVault.Unauthorized.selector);
        vault.withdraw(id, 1, version);
        vm.expectRevert(RevoraVault.ProtectionActive.selector);
        vault.closeProtection(id, version);
        vm.expectRevert(RevoraVault.InvalidStatus.selector);
        vault.settle(id, version);
        _expectRefundRevert(id, 41, bytes32("over-cap"), RevoraVault.InvalidRefund.selector);
        _refund(id, 2, bytes32("repeat"));
        _expectRefundRevert(id, 2, bytes32("repeat"), RevoraVault.DuplicateOperation.selector);

        version = _version(id);
        vm.prank(BUYER);
        vault.requestRefund(id, 1, bytes32("claim"), version);
        version = _version(id);
        vm.prank(BUYER);
        vault.dismissRequest(id, version);
        version = _version(id);
        vm.expectRevert(RevoraVault.DuplicateOperation.selector);
        vm.prank(BUYER);
        vault.requestRefund(id, 1, bytes32("claim"), version);
        bytes32 commitment = vault.getOrder(id).policy;
        _withdraw(id, MERCHANT, 1);
        require(vault.getOrder(id).policy == commitment, "policy changed");
    }

    function testTapeOutFailureAndBadResultsCannotMoveEarningsButRefundsContinue() public {
        uint256 id = _create(100, 40);
        _fund(id, 100);
        localProcessor.setMode(1);
        _expectWithdrawalRevert(id, 1, TapeOutGate.CircuitUnavailable.selector);
        localProcessor.setMode(2);
        _expectWithdrawalRevert(id, 1, TapeOutGate.CircuitUnavailable.selector);
        localProcessor.setMode(3);
        _expectWithdrawalRevert(id, 43, TapeOutGate.CircuitMismatch.selector);
        _refund(id, 20, bytes32("unblocked"));
        _eq(asset.balanceOf(MERCHANT), 0);
        _check(id);
    }

    function testIndependentOrderBalancesAndPagination() public {
        uint256 first = _create(100, 40);
        uint256 second = _create(200, 130);
        _fund(first, 100);
        _fund(second, 200);
        _withdraw(first, MERCHANT, 42);
        _refund(second, 120, bytes32("second refund"));
        _eq(vault.getBalances(first).vault, 58);
        _eq(vault.getBalances(second).vault, 80);
        _eq(vault.accountedAsset(), 138);
        _eq(asset.balanceOf(address(vault)), 138);
        (uint256[] memory ids, uint256 total) = vault.ordersFor(MERCHANT, true, 0);
        _eq(total, 2);
        _eq(ids[0], second);
        (ids, total) = vault.ordersFor(AFFILIATE, false, 1);
        _eq(total, 2);
        _eq(ids[0], first);
    }

    function testFuzzConservationAndSolvencyThroughSequentialOperations(
        uint16 rawAmount,
        uint16 rawCap,
        uint16 rawFirstRefund,
        uint64 salt
    ) public {
        uint64 total = uint64(rawAmount) + 1;
        uint64 cap = uint64(rawCap) % (total + 1);
        uint64 refundAmount = uint64(rawFirstRefund) % (cap + 1);
        uint256 id = _create(total, cap);
        _fund(id, total);
        _check(id);
        for (uint256 i; i < 4; ++i) {
            uint64 max = vault.getBalances(id).available[i];
            uint64 amount = uint64(uint256(keccak256(abi.encode(salt, i)))) % (max + 1);
            if (amount != 0) _withdraw(id, vault.getOrder(id).terms.participants[i], amount);
            _check(id);
        }
        if (refundAmount != 0) _refund(id, refundAmount, bytes32("part"));
        _check(id);
        if (cap > refundAmount) _refund(id, cap - refundAmount, bytes32("last"));
        _check(id);
        vault.closeProtection(id, _version(id));
        for (uint256 i; i < 4; ++i) {
            uint64 available = vault.getBalances(id).available[i];
            if (available != 0) _withdraw(id, vault.getOrder(id).terms.participants[i], available);
            _check(id);
        }
        vault.settle(id, _version(id));
        _eq(vault.accountedAsset(), 0);
    }

    function testFuzzRoundingMonotoneAtFullPrecision(uint64 amount, uint16 a, uint16 b, uint16 c)
        public
        pure
    {
        if (amount == type(uint64).max) --amount;
        uint16[4] memory split;
        split[0] = a % 9_997 + 1;
        split[1] = b % (9_998 - split[0]) + 1;
        split[2] = c % (9_999 - split[0] - split[1]) + 1;
        split[3] = 10_000 - split[0] - split[1] - split[2];
        uint64[4] memory before = Allocation.split(amount, split, 4);
        uint64[4] memory afterAmounts = Allocation.split(amount + 1, split, 4);
        uint256 sum;
        for (uint256 i; i < 4; ++i) {
            require(afterAmounts[i] >= before[i], "allocation decreased");
            sum += before[i];
        }
        _eq(sum, amount);
    }

    function testForkXLayerProcessorRunsInsideWithdrawal() public {
        string memory rpc = vm.envOr("REVORA_FORK_RPC", string(""));
        if (bytes(rpc).length == 0) {
            vm.skip(true);
            return;
        }
        vm.createSelectFork(rpc, 77_482_567);
        _eq(block.chainid, 196);
        asset = new RevoraTestAsset();
        vault = new RevoraVault(asset, ITapeOut(0xB04EB79D1A5EECaabAAfF7B77d7c27578EE693FF));
        _prepareBuyer();
        testCanonicalWithdrawalsThenRefundsAndFinalSettlement();
    }
}
