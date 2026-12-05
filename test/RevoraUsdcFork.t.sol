// SPDX-License-Identifier: MIT
pragma solidity 0.8.28;

import {IERC20Metadata} from "@openzeppelin/contracts/token/ERC20/extensions/IERC20Metadata.sol";
import {VaultFixture} from "./RevoraVault.t.sol";
import {RevoraVault} from "../contracts/RevoraVault.sol";
import {ITapeOut} from "../contracts/TapeOutGate.sol";

contract RevoraUsdcForkTest is VaultFixture {
    function setUp() public override {}

    function testForkNativeUsdcApproveFundRefundWithdraw() public {
        string memory rpc = vm.envOr("REVORA_FORK_RPC", string(""));
        if (bytes(rpc).length == 0) {
            vm.skip(true);
            return;
        }
        vm.createSelectFork(rpc, 77_482_567);
        _eq(block.chainid, 196);

        IERC20Metadata usdc = IERC20Metadata(0xB6CEceAB302E2E4948951eE7843FC24E92933061);
        address holder = address(bytes20(hex"c6640f520158f151e42b7cf359fedb29d383734c"));
        uint256 originalBuyerBalance = usdc.balanceOf(holder);
        require(originalBuyerBalance >= 1e6, "pinned holder balance insufficient");
        _eq(usdc.decimals(), 6);
        require(keccak256(bytes(usdc.symbol())) == keccak256("USDC"), "unexpected token symbol");

        vault = new RevoraVault(usdc, ITapeOut(0xB04EB79D1A5EECaabAAfF7B77d7c27578EE693FF));
        RevoraVault.Terms memory terms = _terms(1e6, 400_000);
        terms.buyer = holder;
        vm.prank(MERCHANT);
        uint256 id = vault.createAgreement(terms, bytes32("USDC fork test"));
        vm.prank(holder);
        require(usdc.approve(address(vault), terms.payment), "approval failed");
        vm.prank(holder);
        vault.fund(id, terms.payment);
        _eq(usdc.balanceOf(address(vault)), 1e6);
        _eq(usdc.allowance(holder, address(vault)), 0);
        _refund(id, 200_000, bytes32("partial"));
        _eq(usdc.balanceOf(holder), originalBuyerBalance - 800_000);

        uint256 merchantBefore = usdc.balanceOf(MERCHANT);
        _withdraw(id, MERCHANT, 420_000);
        _eq(usdc.balanceOf(MERCHANT), merchantBefore + 420_000);
        _eq(usdc.balanceOf(address(vault)), 380_000);
        _eq(vault.getBalances(id).obligation, 200_000);
        _eq(vault.accountedAsset(), usdc.balanceOf(address(vault)));
    }
}
