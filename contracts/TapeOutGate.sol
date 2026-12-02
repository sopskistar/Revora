// SPDX-License-Identifier: MIT
pragma solidity 0.8.28;

interface ITapeOut {
    function eval(uint256 circuitId, bytes calldata input) external view returns (bytes memory);
    function netlist(uint256 circuitId) external view returns (bytes memory);
    function circuitInfo(uint256 circuitId) external view returns (uint32, uint32, uint32, uint32);
}

abstract contract TapeOutGate {
    error InvalidProcessor();
    error CircuitUnavailable();
    error CircuitMismatch(uint8 input, uint8 output);

    address public constant X_LAYER_PROCESSOR = 0xB04EB79D1A5EECaabAAfF7B77d7c27578EE693FF;
    uint256 public constant CIRCUIT_ID = 1;
    bytes32 public constant NETLIST_HASH = keccak256(hex"0000000300000200000004000004");
    ITapeOut public immutable processor;

    constructor(ITapeOut circuitProcessor) {
        if (
            address(circuitProcessor).code.length == 0
                || (block.chainid == 196 && address(circuitProcessor) != X_LAYER_PROCESSOR)
        ) revert InvalidProcessor();

        processor = circuitProcessor;
        (uint32 inputs, uint32 outputs, uint32 stateBits, uint32 gates) =
            circuitProcessor.circuitInfo(CIRCUIT_ID);
        if (
            inputs != 2 || outputs != 1 || stateBits != 0 || gates != 2
                || keccak256(circuitProcessor.netlist(CIRCUIT_ID)) != NETLIST_HASH
        ) revert InvalidProcessor();

        for (uint8 input; input < 4; ++input) _evaluateWithdrawal(input);
    }

    function _evaluateWithdrawal(uint8 input) internal view returns (uint8 output) {
        // A bounded static call prevents upstream writes and limits the cost of an unavailable processor.
        (bool success, bytes memory result) = address(processor).staticcall{gas: 100_000}(
            abi.encodeCall(ITapeOut.eval, (CIRCUIT_ID, abi.encodePacked(input)))
        );
        if (!success || result.length != 96) revert CircuitUnavailable();

        (uint256 offset, uint256 length, bytes32 packed) =
            abi.decode(result, (uint256, uint256, bytes32));
        output = uint8(packed[0]);
        if (offset != 32 || length != 1 || packed != bytes32(bytes1(output)) || output > 1) {
            revert CircuitUnavailable();
        }
        if (output != (input == 3 ? 1 : 0)) revert CircuitMismatch(input, output);
    }
}
