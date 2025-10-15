'use client'

import { useAccount, useConnect, useDisconnect } from 'wagmi'
import { useRhinestoneAccount } from './rhinestoneProvider'
import { useEffect, useState } from 'react'
import { Portfolio } from '@rhinestone/sdk'
import { PortfolioComponent } from '@/components/PortfolioComponent'
import { chainId, useAaveMarkets } from '@aave/react'
import { evmAddress } from '@aave/react'


function App() {
  const account = useAccount()
  const { connectors, connect, status, error } = useConnect()
  const { disconnect } = useDisconnect()
  const { rhinestoneAccount, isLoading, error: rhinestoneError } = useRhinestoneAccount()
  const { data, loading, error: aaveError } = useAaveMarkets({
    chainIds: [chainId(8453), chainId(10), chainId(42161), chainId(137)],
    user: rhinestoneAccount?.getAddress() ? evmAddress(rhinestoneAccount?.getAddress() as string) : undefined,
  });
  const [portfolio, setPortfolio] = useState<Portfolio | null>(null)

  useEffect(() => {
    console.log('rhinestoneAccount', rhinestoneAccount)
    if (!rhinestoneAccount) {
      return
    }
    rhinestoneAccount.getPortfolio().then((result) => {
      console.log('result', result)
      setPortfolio(result)
    }).catch((err) => {
      console.error('Error getting portfolio', err)
    })
  }, [rhinestoneAccount])

  return (
    <div className="bg-background">
      <div className="flex flex-col items-center justify-center h-screen">
        {portfolio && <PortfolioComponent portfolio={portfolio} aaveMarkets={data} />}
      </div>
    </div>
  )
}

export default App
