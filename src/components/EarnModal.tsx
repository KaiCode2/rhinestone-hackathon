"use client"

import React from 'react'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { useRhinestoneAccount } from '@/app/rhinestoneProvider'
import { Market } from "@aave/react";
import { MarketDisplay } from './marketDisplay';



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

interface EarnModalProps {
    open: boolean
    onOpenChange: (open: boolean) => void
    token: Token | null
    aaveMarkets: Market[]
}

export function EarnModal({ open, onOpenChange, token, aaveMarkets }: EarnModalProps) {
    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-md">
                <DialogHeader>
                    <DialogTitle>
                        Earn with {token?.symbol || 'Token'}
                    </DialogTitle>
                </DialogHeader>
                <div className="py-4">
                    {token && (
                        <div className="mb-6 p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
                            <p className="text-sm font-semibold mb-2">Selected Token:</p>
                            <p className="text-sm">Symbol: {token.symbol}</p>
                            <p className="text-sm">Decimals: {token.decimals}</p>
                            <p className="text-sm">Total Balance: {token.formattedBalance}</p>
                        </div>
                    )}
                    
                    <div className="space-y-4">
                        <h3 className="text-lg font-semibold">Available Markets:</h3>
                        {aaveMarkets.map((market) => (
                            <MarketDisplay 
                                key={`${market.chain.chainId}:${market.address}`} 
                                market={market} 
                                token={token} 
                            />
                        ))}
                    </div>
                </div>
            </DialogContent>
        </Dialog>
    )
}
