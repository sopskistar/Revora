#!/usr/bin/env python3
"""Reproduce Revora's read-only proof on the registered X Layer processor."""
import argparse
import json
import subprocess

FACTORY = "0x1f09DAeFA827f02CBb40967cc91b259763760761"
PROCESSOR = "0xB04EB79D1A5EECaabAAfF7B77d7c27578EE693FF"
BEACON = "0xf70d1ed4f62CF3780157B0b421b7E2F45bD0991C"
CIRCUIT = 1
NETLIST = bytes.fromhex("0000000300000200000004000004")


def word(value):
    return f"{value:064x}"


def rpc(url, method, params):
    request = {"jsonrpc": "2.0", "id": 1, "method": method, "params": params}
    result = subprocess.run(
        ["curl", "-fsS", "--max-time", "15", "-H", "Content-Type: application/json",
         "--data-binary", json.dumps(request), url],
        capture_output=True, text=True, check=True,
    )
    response = json.loads(result.stdout)
    if "error" in response:
        raise RuntimeError(response["error"])
    return response["result"]


def decoded_bytes(result):
    encoded = bytes.fromhex(result[2:])
    if len(encoded) < 64 or int.from_bytes(encoded[:32]) != 32:
        raise ValueError("Invalid ABI bytes offset")
    length = int.from_bytes(encoded[32:64])
    if len(encoded) != 64 + (length + 31) // 32 * 32:
        raise ValueError("Invalid ABI bytes length")
    return encoded[64:64 + length]


def evaluate(netlist, value):
    signals = [0, 1, value & 1, (value >> 1) & 1]
    if len(netlist) % 7:
        raise ValueError("Truncated NAND record")
    for offset in range(0, len(netlist), 7):
        if netlist[offset] != 0:
            raise ValueError("Non-NAND record")
        left = int.from_bytes(netlist[offset + 1:offset + 4])
        right = int.from_bytes(netlist[offset + 4:offset + 7])
        signals.append(1 ^ (signals[left] & signals[right]))
    return signals[-1]


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--rpc", default="https://rpc.xlayer.tech")
    parser.add_argument("--block", default="0x49e4a47")
    args = parser.parse_args()
    chain_id = int(rpc(args.rpc, "eth_chainId", []), 16)
    if chain_id != 196:
        raise ValueError(f"Expected X Layer chain ID 196, received {chain_id}")
    block = rpc(args.rpc, "eth_getBlockByNumber", [args.block, False])
    block_tag = block["number"]

    def call(to, data):
        return rpc(args.rpc, "eth_call", [{"to": to, "data": data}, block_tag])

    registered = int(call(FACTORY, "0x5f5a364f" + PROCESSOR[2:].lower().zfill(64)), 16)
    info = call(PROCESSOR, "0x084d60f1" + word(CIRCUIT))
    widths = [int(info[i:i + 64], 16) for i in range(2, len(info), 64)]
    netlist = decoded_bytes(call(PROCESSOR, "0x3fc4be56" + word(CIRCUIT)))
    if registered != 1 or widths != [2, 1, 0, 2] or netlist != NETLIST:
        raise ValueError("Unexpected processor registration, circuit metadata or netlist")

    vectors = []
    for value in range(4):
        data = "0x934d06ea" + word(CIRCUIT) + word(64) + word(1) + f"{value:02x}" + "00" * 31
        result = decoded_bytes(call(PROCESSOR, data))
        local = evaluate(netlist, value)
        if result != bytes([local]) or local != int(value == 3):
            raise ValueError(f"Truth table mismatch for input {value}")
        vectors.append({"input": f"0x{value:02x}", "output": "0x" + result.hex()})

    gas = rpc(args.rpc, "eth_estimateGas", [{"to": PROCESSOR, "data": data}, block_tag])
    print(json.dumps({
        "network": "X Layer mainnet",
        "chainId": chain_id,
        "block": int(block_tag, 16),
        "blockHash": block["hash"],
        "blockTimestampUnix": int(block["timestamp"], 16),
        "factory": FACTORY,
        "processor": PROCESSOR,
        "factoryRegistered": bool(registered),
        "circuitId": CIRCUIT,
        "circuitInfo": dict(zip(("inputs", "outputs", "stateBits", "gates"), widths)),
        "beacon": BEACON,
        "beaconImplementation": "0x" + call(BEACON, "0x5c60da1b")[-40:],
        "netlist": "0x" + netlist.hex(),
        "vectors": vectors,
        "evalTransactionGasEstimate": int(gas, 16),
        "evidenceType": "read-only RPC calls pinned to an X Layer mainnet block",
    }, indent=2))


if __name__ == "__main__":
    main()
