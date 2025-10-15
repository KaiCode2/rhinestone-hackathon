"use client"

import React, { useState } from 'react'
import { Portfolio } from '@rhinestone/sdk'
import { formatUnits } from 'viem'
import { Button } from '@/components/ui/button'
import { EarnModal } from '@/components/EarnModal'
import { Market } from '@aave/client'

interface TokenBalances {
    locked: bigint
    unlocked: bigint
}

interface Token {
    symbol: string
    name?: string
    chain?: string
    decimals: number
    balances: TokenBalances
    formattedBalance: string
}

interface PortfolioComponentProps {
    portfolio: Portfolio
    aaveMarkets?: Market[]
}

export function PortfolioComponent({ portfolio, aaveMarkets }: PortfolioComponentProps) {
    const [selectedToken, setSelectedToken] = useState<Token | null>(null)
    const [isEarnModalOpen, setIsEarnModalOpen] = useState(false)

    console.log('aaveMarkets', aaveMarkets)

    const nonZeroBalances = portfolio.filter((token) => token.balances.locked !== BigInt(0) || token.balances.unlocked !== BigInt(0)).map((token) => {

        const balanceValue = token.balances.locked + token.balances.unlocked
        const decimals = token.decimals
        const symbol = token.symbol

        return {
            ...token, // Include all token properties first
            formattedBalance: formatUnits(balanceValue, decimals)
        }
    })
        .sort((a, b) => parseFloat(b.formattedBalance) - parseFloat(a.formattedBalance))

    const handleEarnClick = (token: Token) => {
        setSelectedToken(token)
        setIsEarnModalOpen(true)
    }

    if (nonZeroBalances.length === 0) {
        return (
            <div className="w-full max-w-2xl bg-white dark:bg-gray-800 rounded-lg border shadow-sm">
                <div className="p-6">
                    <h3 className="text-2xl font-semibold text-center mb-4">Portfolio</h3>
                    <div className="text-center text-gray-500 dark:text-gray-400 py-8">
                        <p className="text-lg">No tokens found</p>
                        <p className="text-sm">Your portfolio is empty or all balances are zero.</p>
                    </div>
                </div>
            </div>
        )
    }

    return (
        <div className="w-full max-w-4xl bg-white dark:bg-gray-800 rounded-lg border shadow-sm">
            <div className="p-6">
                <h3 className="text-2xl font-semibold text-center mb-2">Portfolio</h3>
                <p className="text-center text-gray-500 dark:text-gray-400 text-sm mb-6">
                    Showing {nonZeroBalances.length} token{nonZeroBalances.length !== 1 ? 's' : ''} with non-zero balances
                </p>
                <div className="space-y-4">
                    {nonZeroBalances.map((token) => {
                        const lockedBalance = formatUnits(token.balances.locked, token.decimals)
                        const unlockedBalance = formatUnits(token.balances.unlocked, token.decimals)
                        const totalBalance = parseFloat(lockedBalance) + parseFloat(unlockedBalance)

                        return (
                            <div
                                key={`${token.symbol}`}
                                className="flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
                            >
                                <div className="flex items-center space-x-4">
                                    <div className="flex flex-col">
                                        <div className="flex items-center space-x-2">
                                            <span className="font-semibold text-lg">{token.symbol}</span>
                                        </div>
                                    </div>
                                </div>
                                <div className="text-right">
                                    <div className="font-mono text-lg font-semibold">
                                        {totalBalance.toLocaleString(undefined, {
                                            minimumFractionDigits: 2,
                                            maximumFractionDigits: 6
                                        })}
                                    </div>
                                    <div className="text-xs text-gray-500 dark:text-gray-400 font-mono">
                                        <div>Unlocked: {parseFloat(unlockedBalance).toFixed(4)}</div>
                                        <div>Locked: {parseFloat(lockedBalance).toFixed(4)}</div>
                                    </div>
                                </div>
                                <div className="ml-4">
                                    <Button
                                        onClick={() => handleEarnClick(token)}
                                        variant="outline"
                                        size="sm"
                                    >
                                        Earn
                                    </Button>
                                </div>
                            </div>
                        )
                    })}
                </div>
            </div>

            <EarnModal
                open={isEarnModalOpen}
                onOpenChange={setIsEarnModalOpen}
                token={selectedToken}
                aaveMarkets={aaveMarkets || []}
            />
        </div>
    )
}
