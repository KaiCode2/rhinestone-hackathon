'use client'

import { useState } from 'react'
import { useAccount, useConnect, useDisconnect, useWalletClient } from 'wagmi'
import { useRhinestoneAccount } from '../app/rhinestoneProvider'
import { FundModal } from './FundModal'
import { Address, erc20Abi, parseUnits, zeroAddress } from 'viem'
import { Chain, SupportedTokens } from '@/lib/chains'
import { getTokenBalance } from '@/lib/chainUtils'
import { getViemChain } from '@/lib/publicClient'

export default function Nav() {
    const [isDropdownOpen, setIsDropdownOpen] = useState(false)
    const [isFundModalOpen, setIsFundModalOpen] = useState(false)
    const account = useAccount()
    const { data: walletClient } = useWalletClient()
    const { connectors, connect, status, error } = useConnect()
    const { disconnect } = useDisconnect()
    const { rhinestoneAccount, isLoading, error: rhinestoneError } = useRhinestoneAccount()

    const getMaxAmount = async (chain: Chain, token: Address) => {
        if (!account.address) {
            throw new Error('Account not connected');
        }
        return await getTokenBalance(chain, token, account.address as Address);
    }


    const handleConnect = () => {
        if (connectors.length > 0) {
            connect({ connector: connectors[0] })
        }
    }

    const handleDisconnect = () => {
        disconnect()
        setIsDropdownOpen(false)
    }

    const handleFundAccount = () => {
        setIsFundModalOpen(true)
        setIsDropdownOpen(false)
    }

    const handleFund = async (chainName: Chain, tokenAddress: Address, amount: number) => {
        // TODO: Implement actual fund functionality
        console.log('Funding account:', { chainName, tokenAddress, amount })
        // Here you would typically call your API to fund the account

        if (!walletClient || !rhinestoneAccount) {
            throw new Error('Wallet client not found')
        }

        const viemChain = getViemChain(chainName)
        await walletClient.switchChain({
            id: viemChain.id,
        })

        const token = SupportedTokens[chainName].find((token) => tokenAddress === token.address)
        if (!token) {
            throw new Error('Token not found')
        }
        const value = parseUnits(amount.toString(), token.decimals)

        let txHash: string | undefined
        if (tokenAddress == zeroAddress) {
            txHash = await walletClient.sendTransaction({
                chain: viemChain,
                to: rhinestoneAccount.getAddress(),
                value,
            })
        } else {
            txHash = await walletClient.writeContract({
                chain: viemChain,
                address: tokenAddress,
                abi: erc20Abi,
                functionName: "transfer",
                args: [rhinestoneAccount.getAddress(), value],
            })
        }

        console.log('Transaction hash:', txHash)
    }

    const formatAddress = (address: string) => {
        return `${address.slice(0, 6)}...${address.slice(-4)}`
    }

    return (
        <nav className="bg-white dark:bg-gray-800 shadow-lg border-b border-gray-200 dark:border-gray-700">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex justify-between items-center h-16">
                    {/* Logo/Brand */}
                    <div className="flex-shrink-0">
                        <h1 className="text-xl font-bold text-gray-900 dark:text-white">
                            Rhinestone App
                        </h1>
                    </div>

                    {/* Wallet Connection */}
                    <div className="relative">
                        {!account.isConnected ? (
                            <button
                                onClick={handleConnect}
                                disabled={status === 'pending'}
                                className="bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white px-4 py-2 rounded-lg font-medium transition-colors duration-200"
                            >
                                {status === 'pending' ? 'Connecting...' : 'Connect Wallet'}
                            </button>
                        ) : rhinestoneAccount ? (
                            <div className="relative">
                                <button
                                    onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                                    className="bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 text-gray-900 dark:text-white px-4 py-2 rounded-lg font-medium transition-colors duration-200 flex items-center space-x-2"
                                >
                                    <span>{formatAddress(rhinestoneAccount.getAddress())}</span>
                                    <svg
                                        className={`w-4 h-4 transition-transform duration-200 ${isDropdownOpen ? 'rotate-180' : ''
                                            }`}
                                        fill="none"
                                        stroke="currentColor"
                                        viewBox="0 0 24 24"
                                    >
                                        <path
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                            strokeWidth={2}
                                            d="M19 9l-7 7-7-7"
                                        />
                                    </svg>
                                </button>

                                {/* Dropdown Menu */}
                                {isDropdownOpen && (
                                    <div className="absolute right-0 mt-2 w-48 bg-white dark:bg-gray-700 rounded-lg shadow-lg border border-gray-200 dark:border-gray-600 z-50">
                                        <div className="py-1">
                                            <button
                                                onClick={handleFundAccount}
                                                className="w-full text-left px-4 py-2 text-sm text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-600 transition-colors duration-200"
                                            >
                                                Fund Account
                                            </button>
                                            <button
                                                onClick={handleDisconnect}
                                                className="w-full text-left px-4 py-2 text-sm text-red-600 dark:text-red-400 hover:bg-gray-100 dark:hover:bg-gray-600 transition-colors duration-200"
                                            >
                                                Disconnect
                                            </button>
                                        </div>
                                    </div>
                                )}
                            </div>
                        ) : isLoading ? (
                            <div className="bg-gray-100 dark:bg-gray-700 text-gray-900 dark:text-white px-4 py-2 rounded-lg font-medium">
                                Loading Account...
                            </div>
                        ) : (
                            <div className="bg-yellow-100 dark:bg-yellow-900 text-yellow-800 dark:text-yellow-200 px-4 py-2 rounded-lg font-medium">
                                No Rhinestone Account
                            </div>
                        )}
                    </div>
                </div>

                {/* Error Display */}
                {(error || rhinestoneError) && (
                    <div className="mt-2 p-3 bg-red-100 dark:bg-red-900 border border-red-300 dark:border-red-700 rounded-lg">
                        <p className="text-sm text-red-700 dark:text-red-200">
                            {error?.message || rhinestoneError}
                        </p>
                    </div>
                )}
            </div>

            {/* Click outside to close dropdown */}
            {isDropdownOpen && (
                <div
                    className="fixed inset-0 z-40"
                    onClick={() => setIsDropdownOpen(false)}
                />
            )}

            {/* Fund Account Modal */}
            <FundModal
                open={isFundModalOpen}
                onOpenChange={setIsFundModalOpen}
                supportedTokens={SupportedTokens}
                getMaxAmount={getMaxAmount}
                onFund={handleFund}
            />
        </nav>
    )
}
