    import { Market, useSupplyAPYHistory, chainId, TimeWindow, evmAddress, useSupply, bigDecimal, ChainId } from "@aave/react"
import { SupportedTokens, Chain, fromChainId } from '@/lib/chains'
import { Button } from '@/components/ui/button'
import { useRhinestoneAccount } from "@/app/rhinestoneProvider"
import { TokenSymbol } from "@rhinestone/sdk"
import { encodeFunctionData, erc20Abi, maxUint256, parseAbi } from "viem"
import { getViemChain } from "@/lib/publicClient"

interface Token {
    symbol: string
    name?: string
    chain?: string
    decimals: number
    balances: {
        locked: bigint
        unlocked: bigint
    }
    formattedBalance: string
}

interface MarketDisplayProps {
    market: Market
    token: Token | null
}

const poolAbi = [
    // supply(asset,address,uint256,address,uint16)
    {
        "type": "function", "name": "supply", "stateMutability": "nonpayable",
        "inputs": [
            { "name": "asset", "type": "address" },
            { "name": "amount", "type": "uint256" },
            { "name": "onBehalfOf", "type": "address" },
            { "name": "referralCode", "type": "uint16" }
        ],
        "outputs": []
    }
]

export function MarketDisplay({ market, token }: MarketDisplayProps) {
    const { rhinestoneAccount } = useRhinestoneAccount()
    // Only render if token exists
    if (!token || !rhinestoneAccount) {
        return null;
    }
    const [supply, supplying] = useSupply()

    const { data, loading, error } = useSupplyAPYHistory({
        chainId: market.chain.chainId,
        underlyingToken: evmAddress(SupportedTokens[fromChainId(market.chain.chainId)].find(t => t.symbol === token.symbol)?.address as string),
        market: market.address,
        window: TimeWindow.LastDay,
    });

    const handleDeposit = () => {
        // TODO: Implement deposit functionality
        console.log('Deposit clicked for market:', market.name);
        const tokenAddress = SupportedTokens[fromChainId(market.chain.chainId)].find(t => t.symbol === token.symbol)!.address
        const supplyMarket = market.supplyReserves.find((r) => r.underlyingToken.address.toLowerCase() === tokenAddress.toLowerCase())
        rhinestoneAccount.sendTransaction({
            targetChain: getViemChain(fromChainId(market.chain.chainId)),
            calls: [
                {
                    to: SupportedTokens[fromChainId(market.chain.chainId)].find(t => t.symbol === token.symbol)!.address,
                    data: encodeFunctionData({
                        abi: erc20Abi,
                        functionName: "approve",
                        args: [supplyMarket!.market.address, maxUint256],
                    }),
                },
                {
                    to: supplyMarket!.market.address,
                    data: encodeFunctionData({
                        abi: poolAbi,
                        functionName: "supply",
                        args: [tokenAddress, token.balances.unlocked / BigInt(2), rhinestoneAccount.getAddress() as string, 0],
                    }),
                }
            ],
            tokenRequests: [
                {
                    address: token.symbol as TokenSymbol,
                    amount: token.balances.unlocked / BigInt(2),
                }
            ]
        }).then(console.log)
    };

    return (
        <div className="p-4 bg-gray-50 dark:bg-gray-700 rounded-lg mb-4">
            <div className="flex justify-between items-center mb-2">
                <h3 className="text-lg font-semibold">{market.name}</h3>
                <Button onClick={handleDeposit} variant="outline" size="sm">
                    Deposit
                </Button>
            </div>

            {loading && (
                <p className="text-sm text-gray-500">Loading APY data...</p>
            )}

            {error && (
                <p className="text-sm text-red-500">Error loading APY data</p>
            )}

            {data && (
                <div className="space-y-1">
                    <p className="text-sm font-medium">Current APY: {data[0]?.avgRate?.formatted}%</p>
                    {/* {data.map((item, index) => (
                        <p key={index} className="text-sm text-green-600 dark:text-green-400">
                            {item.avgRate.formatted}
                        </p>
                    ))} */}
                </div>
            )}
        </div>
    )
}
