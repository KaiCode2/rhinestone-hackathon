'use client'

import { useAccount, useConnect, useDisconnect } from 'wagmi'
import { useRhinestoneAccount } from './rhinestoneProvider'


function App() {
  const account = useAccount()
  const { connectors, connect, status, error } = useConnect()
  const { disconnect } = useDisconnect()
  const { rhinestoneAccount, isLoading, error: rhinestoneError } = useRhinestoneAccount()

  return (
    <>
      <div>
        <h2>Account</h2>

        <div>
          status: {account.status}
          <br />
          addresses: {JSON.stringify(account.addresses)}
          <br />
          chainId: {account.chainId}
        </div>

        {account.status === 'connected' && (
          <button type="button" onClick={() => disconnect()}>
            Disconnect
          </button>
        )}
      </div>

      <div>
        <h2>Connect</h2>
        {connectors.map((connector) => (
          <button
            key={connector.uid}
            onClick={() => connect({ connector })}
            type="button"
          >
            {connector.name}
          </button>
        ))}
        <div>{status}</div>
        <div>{error?.message}</div>
      </div>

      <div>
        <h2>Rhinestone Account</h2>
        {isLoading && <div>Loading Rhinestone account...</div>}
        {rhinestoneError && <div>Error: {rhinestoneError}</div>}
        {rhinestoneAccount && (
          <div>
            <div>Rhinestone Account Address: {rhinestoneAccount.getAddress()}</div>
            <div>Account is ready to use!</div>
          </div>
        )}
        {!isLoading && !rhinestoneAccount && !rhinestoneError && account.status === 'connected' && (
          <div>No Rhinestone account available</div>
        )}
      </div>
    </>
  )
}

export default App
