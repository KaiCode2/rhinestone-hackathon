'use client'

import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { type ReactNode, useState } from 'react'
import { type State, WagmiProvider } from 'wagmi'

import { getConfig } from '@/wagmi'
import { RhinestoneProvider } from './rhinestoneProvider'
import { AaveClient, AaveProvider } from "@aave/react";

export const client = AaveClient.create();

export function Providers(props: {
  children: ReactNode
  initialState?: State
}) {
  const [config] = useState(() => getConfig())
  const [queryClient] = useState(() => new QueryClient())

  return (
    <WagmiProvider config={config} initialState={props.initialState}>
      <QueryClientProvider client={queryClient}>
        <RhinestoneProvider>
          <AaveProvider client={client}>
            {props.children}
          </AaveProvider>
        </RhinestoneProvider>
      </QueryClientProvider>
    </WagmiProvider>
  )
}
