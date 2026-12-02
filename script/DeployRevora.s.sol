// SPDX-License-Identifier: MIT
pragma solidity 0.8.28;

import {IERC20} from "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import {RevoraVault} from "../contracts/RevoraVault.sol";
import {RevoraTestAsset} from "../contracts/RevoraTestAsset.sol";
import {ITapeOut} from "../contracts/TapeOutGate.sol";

interface DeployVm {
    function startBroadcast() external;
    function stopBroadcast() external;
    function envOr(string calldata key, address defaultValue) external returns (address);
}

contract DeployRevora {
    DeployVm private constant vm = DeployVm(address(uint160(uint256(keccak256("hevm cheat code")))));
    address private constant PROCESSOR = 0xB04EB79D1A5EECaabAAfF7B77d7c27578EE693FF;

    function run() external returns (RevoraVault vault, IERC20 paymentAsset) {
        address selectedAsset = vm.envOr("REVORA_PAYMENT_ASSET", address(0));
        vm.startBroadcast();
        paymentAsset =
            selectedAsset == address(0) ? IERC20(new RevoraTestAsset()) : IERC20(selectedAsset);
        vault = new RevoraVault(paymentAsset, ITapeOut(PROCESSOR));
        vm.stopBroadcast();
    }
}
