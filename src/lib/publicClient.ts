import { createPublicClient, http } from "viem";
import { Chain } from "./chains";
import { mainnet, base, arbitrum, optimism, polygon } from "viem/chains";

export function getViemChain(chain: Chain) {
  switch (chain) {
    case Chain.ETHEREUM:
      return mainnet;
    case Chain.BASE:
      return base;
  case Chain.ARBITRUM:
    return arbitrum;
  case Chain.POLYGON:
    return polygon;
  case Chain.OPTIMISM:
    return optimism;
  default:
    throw new Error(`Unsupported chain: ${chain}`);
  }
}

export function getPublicClient(chain: Chain) {
  let viemChain = getViemChain(chain);
  return createPublicClient({
    chain: viemChain,
    transport: http(),
  });
}
