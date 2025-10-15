"use client"

import type React from "react"

import { useState, useMemo, useEffect } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Chain, SupportedTokens } from "@/lib/chains"
import { Address, formatUnits } from "viem"

interface FundModalProps {
    open: boolean
    onOpenChange: (open: boolean) => void
    supportedTokens: typeof SupportedTokens
    getMaxAmount: (chain: Chain, token: Address) => Promise<bigint>
    onFund: (chain: Chain, token: Address, amount: number) => void
}

export function FundModal({ open, onOpenChange, supportedTokens, getMaxAmount, onFund }: FundModalProps) {
    const [selectedChain, setSelectedChain] = useState<Chain>(Chain.ETHEREUM)
    const [selectedToken, setSelectedToken] = useState<string>("")
    const [amount, setAmount] = useState<string>("")
    const [maxAmount, setMaxAmount] = useState<number>(0)
    const [isLoadingMaxAmount, setIsLoadingMaxAmount] = useState(false)

    // Get available chains
    const chains = useMemo(() => Object.keys(supportedTokens), [supportedTokens])

    // Get available tokens for selected chain
    const availableTokens = useMemo(() => {
        if (!selectedChain) return []
        return supportedTokens[selectedChain as Chain] || []
    }, [selectedChain, supportedTokens])

    // Get max amount for selected token
    useEffect(() => {
        const fetchMaxAmount = async () => {
            if (!selectedChain || !selectedToken) {
                setMaxAmount(0)
                return
            }

            const token = availableTokens.find((t) => t.symbol === selectedToken)
            if (!token) {
                setMaxAmount(0)
                return
            }

            setIsLoadingMaxAmount(true)
            try {
                const balance = await getMaxAmount(selectedChain as Chain, token.address)
                console.log('Balance:', balance)
                const amount = formatUnits(balance, token.decimals)
                setMaxAmount(Number(amount))
            } catch (error) {
                console.error('Error fetching max amount:', error)
                setMaxAmount(0)
            } finally {
                setIsLoadingMaxAmount(false)
            }
        }

        fetchMaxAmount()
    }, [selectedChain, selectedToken, availableTokens, getMaxAmount])

    // Validate if fund button should be enabled
    const isFundEnabled = useMemo(() => {
        if (!selectedChain || !selectedToken || !amount) return false
        const numAmount = Number.parseFloat(amount)
        if (isNaN(numAmount) || numAmount <= 0) return false
        if (numAmount > maxAmount) return false
        return true
    }, [selectedChain, selectedToken, amount, maxAmount])

    // Reset token and amount when chain changes
    const handleChainChange = (chain: Chain) => {
        setSelectedChain(chain)
        setSelectedToken("")
        setAmount("")
    }

    // Reset amount when token changes
    const handleTokenChange = (token: string) => {
        setSelectedToken(token)
        setAmount("")
    }

    const handleAmountChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const value = e.target.value
        // Allow empty string, numbers, and decimal points
        if (value === "" || /^\d*\.?\d*$/.test(value)) {
            setAmount(value)
        }
    }

    const handleMaxClick = () => {
        if (maxAmount > 0) {
            setAmount(maxAmount.toString())
        }
    }

    const handleFund = () => {
        if (isFundEnabled) {
            onFund(selectedChain, supportedTokens[selectedChain].find((t) => t.symbol === selectedToken)?.address as Address, Number.parseFloat(amount))
            // Reset form
            setSelectedChain(Chain.ETHEREUM)
            setSelectedToken("")
            setAmount("")
            onOpenChange(false)
        }
    }

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-md">
                <DialogHeader>
                    <DialogTitle>Fund Account</DialogTitle>
                </DialogHeader>
                <div className="flex flex-col gap-6 py-4">
                    <div className="flex flex-col gap-2">
                        <Label htmlFor="chain">Chain</Label>
                        <Select value={selectedChain} onValueChange={handleChainChange}>
                            <SelectTrigger id="chain">
                                <SelectValue placeholder="Select a chain" />
                            </SelectTrigger>
                            <SelectContent>
                                {chains.map((chain) => (
                                    <SelectItem key={chain} value={chain}>
                                        {chain}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>

                    <div className="flex flex-col gap-2">
                        <Label htmlFor="token">Token</Label>
                        <Select value={selectedToken} onValueChange={handleTokenChange} disabled={!selectedChain}>
                            <SelectTrigger id="token">
                                <SelectValue placeholder="Select a token" />
                            </SelectTrigger>
                            <SelectContent>
                                {availableTokens.map((token) => (
                                    <SelectItem key={token.symbol} value={token.symbol}>
                                        {token.symbol}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>

                    <div className="flex flex-col gap-2">
                        <div className="flex items-center justify-between">
                            <Label htmlFor="amount">Amount</Label>
                            {isLoadingMaxAmount ? (
                                <span className="text-sm text-gray-500">Loading...</span>
                            ) : maxAmount > 0 ? (
                                <button
                                    type="button"
                                    onClick={handleMaxClick}
                                    className="text-sm font-medium text-primary hover:underline"
                                >
                                    Max: {maxAmount.toFixed(6)}
                                </button>
                            ) : <span className="text-sm text-gray-500">No balance</span>}
                        </div>
                        <Input
                            id="amount"
                            type="text"
                            placeholder="Enter amount"
                            value={amount}
                            onChange={handleAmountChange}
                            disabled={!selectedToken}
                        />
                        {amount && Number.parseFloat(amount) > maxAmount && (
                            <p className="text-sm text-destructive">Amount exceeds maximum of {maxAmount.toFixed(6)}</p>
                        )}
                    </div>

                    <div className="flex justify-end">
                        <Button onClick={handleFund} disabled={!isFundEnabled}>
                            Fund
                        </Button>
                    </div>
                </div>
            </DialogContent>
        </Dialog>
    )
}
