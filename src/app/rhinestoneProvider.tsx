'use client'

import { useAccount, useReconnect, useWalletClient } from 'wagmi'
import { RhinestoneAccount, RhinestoneSDK, walletClientToAccount } from '@rhinestone/sdk'
import { createContext, useContext, useEffect, useState, ReactNode } from 'react'

// Create the context
const RhinestoneContext = createContext<{
    rhinestoneAccount: RhinestoneAccount | null
    isLoading: boolean
    error: string | null
}>({
    rhinestoneAccount: null,
    isLoading: false,
    error: null,
})

// Hook to use the Rhinestone context
export function useRhinestoneAccount() {
    const context = useContext(RhinestoneContext)
    if (!context) {
        throw new Error('useRhinestoneAccount must be used within a RhinestoneProvider')
    }
    return context
}

export function RhinestoneProvider({ children }: { children: ReactNode }) {
    const { reconnect } = useReconnect()
    const { isConnected } = useAccount()
    const { data: walletClient } = useWalletClient()
    const [rhinestoneAccount, setRhinestoneAccount] = useState<RhinestoneAccount | null>(null)
    const [isLoading, setIsLoading] = useState(false)
    const [error, setError] = useState<string | null>(null)

    useEffect(() => {
        async function setupAccount() {
            console.log('isConnected', isConnected)
            console.log('walletClient', walletClient)
            if (isConnected && !walletClient) {
                reconnect()
                return
            }
            if (!isConnected || !walletClient) {
                setRhinestoneAccount(null)
                setIsLoading(false)
                setError(null)
                return
            }

            setIsLoading(true)
            setError(null)

            try {
                // wrap the wagmi client for the sdk
                const wrappedWalletClient = walletClientToAccount(walletClient)

                // Use the connected wallet client
                const rhinestone = new RhinestoneSDK({
                    apiKey: process.env.NEXT_PUBLIC_RHINESTONE_API_KEY,
                })

                const account = await rhinestone.createAccount({
                    owners: {
                        type: "ecdsa",
                        accounts: [wrappedWalletClient],
                    },
                })

                setRhinestoneAccount(account)
            } catch (err) {
                console.error('Failed to create Rhinestone account:', err)
                setError(err instanceof Error ? err.message : 'Failed to create Rhinestone account')
                setRhinestoneAccount(null)
            } finally {
                setIsLoading(false)
            }
        }

        setupAccount()
    }, [isConnected, walletClient])

    const value = {
        rhinestoneAccount,
        isLoading,
        error,
    }

    return (
        <RhinestoneContext.Provider value={value}>
            {children}
        </RhinestoneContext.Provider>
    )
}