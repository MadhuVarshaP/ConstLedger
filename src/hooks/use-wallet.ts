"use client"

import { useStargazerWallet } from "@stardust-collective/web3-react-stargazer-connector"
import { useCallback } from "react"

export function useWallet() {
  const stargazerWallet = useStargazerWallet()

  const connect = useCallback(async () => {
    try {
      await stargazerWallet.activate()
    } catch (error) {
      console.error("Failed to connect wallet:", error)
      throw error
    }
  }, [stargazerWallet])

  const disconnect = useCallback(async () => {
    try {
      await stargazerWallet.deactivate()
    } catch (error) {
      console.error("Failed to disconnect wallet:", error)
    }
  }, [stargazerWallet])

  const formatAddress = (address: string | undefined) => {
    if (!address) return ""
    return `${address.slice(0, 6)}…${address.slice(-4)}`
  }

  const account = stargazerWallet.active ? stargazerWallet.account : undefined

  return {
    account,
    chainId: stargazerWallet.active ? stargazerWallet.chainId : undefined,
    isConnected: stargazerWallet.active,
    connect,
    disconnect,
    formatAddress: formatAddress(account),
  }
}

