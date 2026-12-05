import { keccak256, toHex } from 'viem';

export const settlementReference = (id) => keccak256(toHex(id === '02'
  ? 'Revora canonical demonstration v1: order'
  : `Revora mainnet verification v1: settlement ${id}`));
