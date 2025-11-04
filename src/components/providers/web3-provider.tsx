"use client"

import { Web3ReactProvider } from "@web3-react/core"
import { ReactNode } from "react"
import { stargazerConnector, stargazerHooks } from "@/lib/stargazer-connector"

interface Web3ProviderProps {
  children: ReactNode
}

export default function Web3Provider({ children }: Web3ProviderProps) {
  // Type assertion needed due to AbstractConnector compatibility with v8
  return (
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    <Web3ReactProvider connectors={[[stargazerConnector as any, stargazerHooks]]}>
      {children}
    </Web3ReactProvider>
  )
}

