// SPDX-License-Identifier: MIT
pragma solidity 0.8.28;

import {IERC20} from "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import {SafeERC20} from "@openzeppelin/contracts/token/ERC20/utils/SafeERC20.sol";
import {ReentrancyGuard} from "@openzeppelin/contracts/utils/ReentrancyGuard.sol";
import {Allocation} from "./Allocation.sol";
import {ITapeOut, TapeOutGate} from "./TapeOutGate.sol";

/// @notice One exact-transfer asset. Refund approval and payment are atomic.
contract RevoraVault is ReentrancyGuard, TapeOutGate {
    using SafeERC20 for IERC20;

    enum Status {
        Missing,
        AwaitingPayment,
        Funded,
        ProtectionClosed,
        Settled
    }

    struct Terms {
        address buyer;
        uint64 payment;
        uint64 cap;
        uint64 fundBy;
        uint64 refundBy;
        uint8 count;
        address[4] participants;
        uint16[4] shares;
        string title;
    }

    struct Order {
        Terms terms;
        address merchant;
        bytes32 policy;
        Status status;
        uint64 version;
        uint64 fundedAt;
        uint64 refunded;
        uint64 withdrawn;
        uint64 requested;
        bytes32 requestId;
        uint64[4] paid;
    }

    struct Balances {
        uint64 vault;
        uint64 obligation;
        uint64[4] original;
        uint64[4] adjusted;
        uint64[4] reserved;
        uint64[4] available;
    }

    struct WithdrawalQuote {
        uint64 version;
        uint64 available;
        uint64 balance;
        uint64 obligation;
        uint8 input;
        uint8 output;
    }

    error InvalidAsset();
    error InvalidTerms();
    error InvalidOperationId();
    error DuplicateOperation();
    error InvalidStatus();
    error Unauthorized();
    error DeadlinePassed();
    error StaleVersion(uint64 actual);
    error IncorrectPayment();
    error InvalidRefund();
    error PendingRequest();
    error MissingRequest();
    error ProtectionActive();
    error BalanceOutstanding();
    error UnsupportedTransfer();
    error AssetUnderfunded();
    error WithdrawalDenied(uint64 requested, uint64 available, uint64 obligation);

    event AgreementCreated(
        uint256 indexed orderId, address indexed merchant, address indexed buyer, bytes32 policy
    );
    event OrderFunded(uint256 indexed orderId, address indexed buyer, uint64 amount, uint64 version);
    event RefundRequested(
        uint256 indexed orderId, bytes32 indexed requestId, uint64 amount, uint64 version
    );
    event RefundRequestResolved(
        uint256 indexed orderId,
        bytes32 indexed requestId,
        address indexed actor,
        uint64 approved,
        uint64 version
    );
    event Refunded(
        uint256 indexed orderId, bytes32 indexed refundId, uint64 amount, uint64 total, uint64 version
    );
    event Withdrawal(
        uint256 indexed orderId,
        address indexed participant,
        uint64 amount,
        uint64 version,
        uint8 circuitInput,
        uint8 circuitOutput
    );
    event ProtectionClosed(uint256 indexed orderId, uint64 version);
    event Settled(uint256 indexed orderId, uint64 version);

    uint16 public constant POLICY_VERSION = 1;
    IERC20 public immutable asset;
    uint256 public orderCount;
    uint256 public accountedAsset;

    mapping(uint256 => Order) private orders;
    mapping(address => mapping(bytes32 => uint256)) public orderForReference;
    mapping(uint256 => mapping(bytes32 => bool)) public usedRequest;
    mapping(uint256 => mapping(bytes32 => bool)) public usedRefund;
    mapping(address => uint256[]) private merchantOrders;
    mapping(address => uint256[]) private participantOrders;

    constructor(IERC20 paymentAsset, ITapeOut circuitProcessor) TapeOutGate(circuitProcessor) {
        if (address(paymentAsset).code.length == 0) revert InvalidAsset();
        asset = paymentAsset;
    }

    function createAgreement(Terms calldata terms, bytes32 referenceId)
        external
        nonReentrant
        returns (uint256 id)
    {
        if (referenceId == bytes32(0)) revert InvalidOperationId();
        if (orderForReference[msg.sender][referenceId] != 0) revert DuplicateOperation();
        _validateTerms(terms);

        id = ++orderCount;
        Order storage order = orders[id];
        order.terms = terms;
        order.merchant = msg.sender;
        order.status = Status.AwaitingPayment;
        order.version = 1;
        order.policy = keccak256(
            abi.encode(
                POLICY_VERSION, block.chainid, address(this), address(asset), id, msg.sender, terms
            )
        );
        orderForReference[msg.sender][referenceId] = id;
        merchantOrders[msg.sender].push(id);
        for (uint256 i; i < terms.count; ++i) participantOrders[terms.participants[i]].push(id);

        emit AgreementCreated(id, msg.sender, terms.buyer, order.policy);
    }

    function fund(uint256 id, uint64 amount) external nonReentrant {
        Order storage order = orders[id];
        if (order.status != Status.AwaitingPayment) revert InvalidStatus();
        if (msg.sender != order.terms.buyer) revert Unauthorized();
        if (block.timestamp >= order.terms.fundBy) revert DeadlinePassed();
        if (amount != order.terms.payment) revert IncorrectPayment();

        uint256 beforeBalance = asset.balanceOf(address(this));
        uint256 beforeBuyer = asset.balanceOf(msg.sender);
        if (beforeBalance < accountedAsset) revert AssetUnderfunded();
        order.status = Status.Funded;
        order.fundedAt = uint64(block.timestamp);
        uint64 version = ++order.version;
        accountedAsset += amount;
        asset.safeTransferFrom(msg.sender, address(this), amount);
        if (
            asset.balanceOf(address(this)) != beforeBalance + amount
                || asset.balanceOf(msg.sender) + amount != beforeBuyer
        ) revert UnsupportedTransfer();

        emit OrderFunded(id, msg.sender, amount, version);
    }

    function requestRefund(uint256 id, uint64 amount, bytes32 requestId, uint64 expectedVersion)
        external
        nonReentrant
    {
        Order storage order = orders[id];
        if (order.status != Status.Funded) revert InvalidStatus();
        if (msg.sender != order.terms.buyer) revert Unauthorized();
        _checkVersion(order, expectedVersion);
        if (requestId == bytes32(0)) revert InvalidOperationId();
        if (usedRequest[id][requestId]) revert DuplicateOperation();
        if (block.timestamp >= order.terms.refundBy) revert DeadlinePassed();
        if (order.requestId != bytes32(0)) revert PendingRequest();
        if (amount == 0 || amount > order.terms.cap - order.refunded) revert InvalidRefund();

        usedRequest[id][requestId] = true;
        order.requested = amount;
        order.requestId = requestId;
        emit RefundRequested(id, requestId, amount, ++order.version);
    }

    function dismissRequest(uint256 id, uint64 expectedVersion) external nonReentrant {
        Order storage order = orders[id];
        if (order.status != Status.Funded) revert InvalidStatus();
        if (msg.sender != order.merchant && msg.sender != order.terms.buyer) revert Unauthorized();
        _checkVersion(order, expectedVersion);
        bytes32 requestId = order.requestId;
        if (requestId == bytes32(0)) revert MissingRequest();
        _clearRequest(order);
        emit RefundRequestResolved(id, requestId, msg.sender, 0, ++order.version);
    }

    function refund(uint256 id, uint64 amount, bytes32 refundId, uint64 expectedVersion)
        external
        nonReentrant
    {
        Order storage order = orders[id];
        if (order.status != Status.Funded) revert InvalidStatus();
        if (msg.sender != order.merchant) revert Unauthorized();
        if (refundId == bytes32(0)) revert InvalidOperationId();
        if (usedRefund[id][refundId]) revert DuplicateOperation();
        _checkVersion(order, expectedVersion);
        if (amount == 0 || amount > order.terms.cap - order.refunded) revert InvalidRefund();

        bytes32 requestId = order.requestId;
        if (requestId == bytes32(0)) {
            if (block.timestamp >= order.terms.refundBy) revert DeadlinePassed();
        } else {
            if (amount > order.requested) revert InvalidRefund();
            _clearRequest(order);
        }

        usedRefund[id][refundId] = true;
        order.refunded += amount;
        uint64 version = ++order.version;
        _pay(order.terms.buyer, amount);
        if (requestId != bytes32(0)) {
            emit RefundRequestResolved(id, requestId, msg.sender, amount, version);
        }
        emit Refunded(id, refundId, amount, order.refunded, version);
    }

    function previewWithdrawal(uint256 id, address participant, uint64 amount)
        external
        view
        returns (WithdrawalQuote memory)
    {
        Order storage order = orders[id];
        uint256 index = _participant(order, participant);
        return _quote(order, index, amount);
    }

    function withdraw(uint256 id, uint64 amount, uint64 expectedVersion) external nonReentrant {
        Order storage order = orders[id];
        _checkVersion(order, expectedVersion);
        uint256 index = _participant(order, msg.sender);
        WithdrawalQuote memory quote = _quote(order, index, amount);
        if (quote.input != 3 || quote.output != 1) {
            revert WithdrawalDenied(amount, quote.available, quote.obligation);
        }

        order.paid[index] += amount;
        order.withdrawn += amount;
        uint64 version = ++order.version;
        _pay(msg.sender, amount);
        emit Withdrawal(id, msg.sender, amount, version, quote.input, quote.output);
    }

    function closeProtection(uint256 id, uint64 expectedVersion) external nonReentrant {
        Order storage order = orders[id];
        if (order.status != Status.Funded) revert InvalidStatus();
        _checkVersion(order, expectedVersion);
        if (order.requestId != bytes32(0)) revert PendingRequest();
        if (order.refunded < order.terms.cap && block.timestamp < order.terms.refundBy) {
            revert ProtectionActive();
        }

        order.status = Status.ProtectionClosed;
        emit ProtectionClosed(id, ++order.version);
    }

    function settle(uint256 id, uint64 expectedVersion) external nonReentrant {
        Order storage order = orders[id];
        if (order.status != Status.ProtectionClosed) revert InvalidStatus();
        _checkVersion(order, expectedVersion);
        if (_balance(order) != 0) revert BalanceOutstanding();
        order.status = Status.Settled;
        emit Settled(id, ++order.version);
    }

    function getOrder(uint256 id) external view returns (Order memory) {
        return orders[id];
    }

    function getBalances(uint256 id) external view returns (Balances memory result) {
        Order storage order = orders[id];
        Terms storage terms = order.terms;
        result.original = Allocation.split(terms.payment, terms.shares, terms.count);
        if (order.status < Status.Funded) return result;

        result.vault = _balance(order);
        result.obligation = _obligation(order);
        result.adjusted = Allocation.split(terms.payment - order.refunded, terms.shares, terms.count);
        uint64[4] memory limit = Allocation.split(
            terms.payment - order.refunded - result.obligation, terms.shares, terms.count
        );
        for (uint256 i; i < terms.count; ++i) {
            result.reserved[i] = result.adjusted[i] - limit[i];
            result.available[i] = limit[i] - order.paid[i];
        }
    }

    function ordersFor(address account, bool asMerchant, uint256 offset)
        external
        view
        returns (uint256[] memory ids, uint256 total)
    {
        uint256[] storage list = asMerchant ? merchantOrders[account] : participantOrders[account];
        total = list.length;
        uint256 length = offset >= total ? 0 : total - offset;
        if (length > 25) length = 25;
        ids = new uint256[](length);
        for (uint256 i; i < length; ++i) ids[i] = list[total - offset - i - 1];
    }

    function _validateTerms(Terms calldata terms) private view {
        uint256 titleLength = bytes(terms.title).length;
        if (
            terms.buyer == address(0) || terms.buyer == address(this) || terms.payment == 0
                || terms.cap > terms.payment || terms.fundBy <= block.timestamp
                || terms.refundBy < terms.fundBy || terms.count == 0 || terms.count > 4
                || titleLength == 0 || titleLength > 96
        ) revert InvalidTerms();

        uint256 sum;
        for (uint256 i; i < 4; ++i) {
            address participant = terms.participants[i];
            uint16 share = terms.shares[i];
            if (i >= terms.count) {
                if (participant != address(0) || share != 0) revert InvalidTerms();
                continue;
            }
            if (participant == address(0) || participant == address(this) || share == 0) {
                revert InvalidTerms();
            }
            for (uint256 j; j < i; ++j) {
                if (terms.participants[j] == participant) revert InvalidTerms();
            }
            sum += share;
        }
        if (sum != Allocation.BASIS) revert InvalidTerms();
    }

    function _quote(Order storage order, uint256 index, uint64 amount)
        private
        view
        returns (WithdrawalQuote memory quote)
    {
        if (order.status != Status.Funded && order.status != Status.ProtectionClosed) {
            revert InvalidStatus();
        }
        quote.version = order.version;
        quote.balance = _balance(order);
        quote.obligation = _obligation(order);
        uint64 pool = order.terms.payment - order.refunded - quote.obligation;
        quote.available =
            Allocation.split(pool, order.terms.shares, order.terms.count)[index] - order.paid[index];
        if (amount != 0 && amount <= quote.available) quote.input = 1;
        if (amount <= quote.balance && quote.balance - amount >= quote.obligation) quote.input |= 2;
        quote.output = _evaluateWithdrawal(quote.input);
    }

    function _participant(Order storage order, address account) private view returns (uint256) {
        for (uint256 i; i < order.terms.count; ++i) {
            if (account == order.terms.participants[i]) return i;
        }
        revert Unauthorized();
    }

    function _balance(Order storage order) private view returns (uint64) {
        return order.terms.payment - order.refunded - order.withdrawn;
    }

    function _obligation(Order storage order) private view returns (uint64) {
        return order.status == Status.Funded ? order.terms.cap - order.refunded : 0;
    }

    function _pay(address receiver, uint64 amount) private {
        uint256 beforeBalance = asset.balanceOf(address(this));
        uint256 beforeReceiver = asset.balanceOf(receiver);
        if (beforeBalance < accountedAsset) revert AssetUnderfunded();
        accountedAsset -= amount;
        asset.safeTransfer(receiver, amount);
        if (
            asset.balanceOf(address(this)) + amount != beforeBalance
                || asset.balanceOf(receiver) != beforeReceiver + amount
        ) revert UnsupportedTransfer();
    }

    function _clearRequest(Order storage order) private {
        delete order.requested;
        delete order.requestId;
    }

    function _checkVersion(Order storage order, uint64 expected) private view {
        if (order.version != expected) revert StaleVersion(order.version);
    }
}
