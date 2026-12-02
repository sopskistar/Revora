// SPDX-License-Identifier: MIT
pragma solidity 0.8.28;

library Allocation {
    uint256 internal constant BASIS = 10_000;

    /// @dev Highest averages, with ties given to the lower committed index.
    function split(uint64 amount, uint16[4] memory shares, uint8 count)
        internal
        pure
        returns (uint64[4] memory allocated)
    {
        uint256 assigned;
        for (uint256 i; i < count; ++i) {
            allocated[i] = uint64(uint256(amount) * shares[i] / BASIS);
            assigned += allocated[i];
        }

        // The initial floors are exactly the priorities >= BASIS / amount.
        // Fewer than count units remain and are assigned in priority order.
        for (; assigned < amount; ++assigned) {
            uint256 winner;
            for (uint256 i = 1; i < count; ++i) {
                uint256 left = uint256(shares[i]) * (uint256(allocated[winner]) + 1);
                uint256 right = uint256(shares[winner]) * (uint256(allocated[i]) + 1);
                if (left > right) winner = i;
            }
            ++allocated[winner];
        }
    }
}
