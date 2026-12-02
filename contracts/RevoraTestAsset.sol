// SPDX-License-Identifier: MIT
pragma solidity 0.8.28;

import {ERC20} from "@openzeppelin/contracts/token/ERC20/ERC20.sol";

/// @notice Public demonstration asset with no backing or redemption.
contract RevoraTestAsset is ERC20 {
    error AlreadyClaimed();

    uint256 public constant FAUCET_AMOUNT = 1_000e6;
    mapping(address => bool) public claimed;

    constructor() ERC20("Revora Test Dollar", "rUSD") {}

    function decimals() public pure override returns (uint8) {
        return 6;
    }

    function claim() external {
        if (claimed[msg.sender]) revert AlreadyClaimed();
        claimed[msg.sender] = true;
        _mint(msg.sender, FAUCET_AMOUNT);
    }
}
