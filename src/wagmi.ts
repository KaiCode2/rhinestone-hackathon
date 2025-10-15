import { cookieStorage, createConfig, createStorage, http } from 'wagmi'
import { arbitrum, base,optimism,  mainnet, polygon } from 'wagmi/chains'
import { baseAccount, injected, walletConnect } from 'wagmi/connectors'


export function getConfig() {
  return createConfig({
    chains: [mainnet, base, arbitrum, optimism, polygon],
    connectors: [
      injected(),
      baseAccount(),
      walletConnect({ projectId: process.env.NEXT_PUBLIC_WC_PROJECT_ID! }),
    ],
    storage: createStorage({
      storage: cookieStorage,
    }),
    ssr: true,
    transports: {
      [mainnet.id]: http(),
      [base.id]: http(),
      [arbitrum.id]: http(),
      [optimism.id]: http(),
      [polygon.id]: http(),
    },
  })
}

declare module 'wagmi' {
  interface Register {
    config: ReturnType<typeof getConfig>
  }
}
