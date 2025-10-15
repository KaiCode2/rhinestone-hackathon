import { Address } from "viem";

export enum Chain {
    ETHEREUM = "Ethereum",
    BASE = "Base",
    ARBITRUM = "Arbitrum",
    POLYGON = "Polygon",
    OPTIMISM = "Optimism",
}

export function fromChainId(chainId: number) {
    switch (chainId) {
        case 1:
            return Chain.ETHEREUM
        case 8453:
            return Chain.BASE
        case 42161:
            return Chain.ARBITRUM
        case 137:
            return Chain.POLYGON
        case 10:
            return Chain.OPTIMISM
        default:
            return Chain.ETHEREUM
    }
}

export const SupportedTokens = {
    [Chain.ETHEREUM]: [
        { symbol: "ETH", address: "0x0000000000000000000000000000000000000000" as Address, decimals: 18 },
        { symbol: "WETH", address: "0xC02aaA39b223FE8D0A0e5C4F27eAD9083C756Cc2" as Address, decimals: 18 },
        { symbol: "USDC", address: "0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48" as Address, decimals: 6 },
    ],
    [Chain.BASE]: [
        { symbol: "ETH", address: "0x0000000000000000000000000000000000000000" as Address, decimals: 18 },
        { symbol: "WETH", address: "0x4200000000000000000000000000000000000006" as Address, decimals: 18 },
        { symbol: "USDC", address: "0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913" as Address, decimals: 6 },
    ],
    [Chain.ARBITRUM]: [
        { symbol: "ETH", address: "0x0000000000000000000000000000000000000000" as Address, decimals: 18 },
        { symbol: "WETH", address: "0x82aF49447D8a07e3bd95BD0d56f35241523fBab1" as Address, decimals: 18 },
        { symbol: "USDC", address: "0xaf88d065e77c8cC2239327C5EDb3A432268e5831" as Address, decimals: 6 },
    ],
    [Chain.POLYGON]: [
        { symbol: "WETH", address: "0x7ceb23fd6bc0add59e62ac25578270cff1b9f619" as Address, decimals: 18 },
        { symbol: "USDC", address: "0x3c499c542cef5e3811e1192ce70d8cc03d5c3359" as Address, decimals: 6 },
    ],
    [Chain.OPTIMISM]: [
        { symbol: "ETH", address: "0x0000000000000000000000000000000000000000" as Address, decimals: 18 },
        { symbol: "WETH", address: "0x4200000000000000000000000000000000000006" as Address, decimals: 18 },
        { symbol: "USDC", address: "0x7f5c764cbc14f9669b88837ca1490cca17c31607" as Address, decimals: 6 },
    ],
}
