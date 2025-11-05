"use client"

import { createContext, useContext, useEffect, useState, useCallback, ReactNode } from "react"
import { useStargazerWallet } from "@stardust-collective/web3-react-stargazer-connector"
import { getNetworkConfig, isIntegrationNet } from "@/lib/constellation-config"

interface WalletContextType {
  account: string | undefined
  chainId: number | undefined
  isConnected: boolean
  networkConfig: ReturnType<typeof getNetworkConfig> | null
  isIntegrationNet: boolean
  balance: string | null
  balanceLoading: boolean
  formatAddress: string
  connect: () => Promise<void>
  disconnect: () => Promise<void>
  refreshBalance: () => Promise<void>
  provider: unknown // Stargazer provider for transaction signing
  signAndSendTransaction: (transaction: {
    recipient: string
    amount: number
    data: string
  }) => Promise<string> // Returns transaction hash
}

const WalletContext = createContext<WalletContextType | undefined>(undefined)

export function WalletProvider({ children }: { children: ReactNode }) {
  const stargazerWallet = useStargazerWallet()
  const [balance, setBalance] = useState<string | null>(null)
  const [balanceLoading, setBalanceLoading] = useState(false)

  // Verify chain ID when connected
  useEffect(() => {
    if (stargazerWallet.active && "provider" in stargazerWallet && stargazerWallet.provider) {
      const verifyChainId = async () => {
        try {
          const provider = stargazerWallet.provider
          const chainId: string | number = await provider.request({
            method: "dag_chainId",
            params: [],
          })

          console.log("=== Constellation Network Details ===")
          console.log("Raw Chain ID:", chainId)
          console.log("Chain ID Type:", typeof chainId)

          let chainIdNum: number
          if (typeof chainId === "string") {
            if (chainId.startsWith("0x") || /^[0-9a-fA-F]+$/.test(chainId)) {
              chainIdNum = parseInt(chainId, 16)
            } else {
              chainIdNum = parseInt(chainId, 10)
            }
          } else {
            chainIdNum = chainId
          }

          console.log("Parsed Chain ID (Number):", chainIdNum)

          const networkConfig = getNetworkConfig(chainIdNum)

          if (networkConfig) {
            console.log("✅ Network Detected:", networkConfig.name)
            console.log("   Chain ID:", networkConfig.id)
            console.log("   RPC URL:", networkConfig.rpcUrl)
            console.log("   Block Explorer:", networkConfig.blockExplorerUrl)
            console.log("   Native Currency:", networkConfig.nativeCurrency.symbol)
          } else {
            console.warn(`⚠️ Unknown chain ID: ${chainIdNum}`)
            console.warn(`   Expected IntegrationNet (chain ID 3 or 4) or Mainnet (chain ID 1)`)
          }

          const isIntegration = isIntegrationNet(chainIdNum)
          console.log("Is IntegrationNet:", isIntegration)

          if (!isIntegration && chainIdNum !== 1) {
            console.warn(
              `⚠️ Warning: Connected to chain ID ${chainIdNum}, but expected IntegrationNet (3 or 4). ` +
              `Please switch to IntegrationNet in your Stargazer wallet.`
            )
          }

          console.log("====================================")
        } catch (error) {
          console.error("❌ Failed to verify chain ID:", error)
        }
      }

      verifyChainId()
    }
  }, [stargazerWallet])

  // Fetch balance function
  const fetchBalance = useCallback(async () => {
    if (!stargazerWallet.active || !("provider" in stargazerWallet) || !stargazerWallet.provider || !stargazerWallet.account) {
      setBalance(null)
      return
    }

    setBalanceLoading(true)
    try {
      const provider = stargazerWallet.provider
      const account = stargazerWallet.account

      // Use dag_getBalance RPC method
      let balanceResult: string | number | object | null = null

      try {
        balanceResult = await provider.request({
          method: "dag_getBalance",
          params: [account],
        }) as string | number | object
      } catch {
        // Try alternative methods if needed
        try {
          balanceResult = await provider.request({
            method: "getBalance",
            params: [account],
          }) as string | number | object
        } catch {
          try {
            balanceResult = await provider.request({
              method: "dag_accountBalance",
              params: [account],
            }) as string | number | object
          } catch {
            throw new Error("All balance methods failed")
          }
        }
      }

      // Handle different balance formats
      let balanceDAG: number

      if (typeof balanceResult === "string") {
        balanceDAG = parseFloat(balanceResult)
        if (!balanceResult.includes(".") && balanceDAG > 1000000000000000000) {
          const balanceWei = BigInt(balanceResult)
          balanceDAG = Number(balanceWei) / Math.pow(10, 18)
        }
      } else if (typeof balanceResult === "number") {
        if (balanceResult > 1000000000000000000) {
          balanceDAG = balanceResult / Math.pow(10, 18)
        } else {
          balanceDAG = balanceResult
        }
      } else if (typeof balanceResult === "object" && balanceResult !== null) {
        const balanceObj = balanceResult as Record<string, unknown>
        const balanceValue = (balanceObj.balance as string | number) || (balanceObj.value as string | number)
        if (typeof balanceValue === "string") {
          balanceDAG = parseFloat(balanceValue)
        } else if (typeof balanceValue === "number") {
          balanceDAG = balanceValue
        } else {
          throw new Error(`Unexpected balance value type: ${typeof balanceValue}`)
        }
      } else {
        throw new Error(`Unexpected balance format: ${typeof balanceResult}`)
      }

      // Format balance
      let formattedBalance: string
      if (Number.isInteger(balanceDAG)) {
        formattedBalance = balanceDAG.toString()
      } else {
        formattedBalance = balanceDAG.toFixed(4).replace(/\.?0+$/, "")
      }

      if (formattedBalance && formattedBalance !== "NaN" && formattedBalance !== "Infinity") {
        setBalance(formattedBalance)
      } else {
        setBalance(null)
      }
    } catch (error) {
      console.error("Failed to fetch balance:", error)
      setBalance(null)
    } finally {
      setBalanceLoading(false)
    }
  }, [stargazerWallet])

  // Fetch balance when account changes
  useEffect(() => {
    if (stargazerWallet.active && "account" in stargazerWallet && stargazerWallet.account) {
      fetchBalance()
    } else {
      setBalance(null)
    }
  }, [stargazerWallet.active, stargazerWallet, fetchBalance])

  const formatAddress = (address: string | undefined) => {
    if (!address) return ""
    return `${address.slice(0, 6)}…${address.slice(-4)}`
  }

  const account = stargazerWallet.active && "account" in stargazerWallet ? stargazerWallet.account : undefined
  const chainId = stargazerWallet.active && "chainId" in stargazerWallet ? stargazerWallet.chainId : undefined
  const networkConfig = chainId ? getNetworkConfig(chainId) : null

  const connect = async () => {
    try {
      await stargazerWallet.activate()
    } catch (error) {
      console.error("Failed to connect wallet:", error)
      throw error
    }
  }

  const disconnect = async () => {
    try {
      await stargazerWallet.deactivate()
    } catch (error) {
      console.error("Failed to disconnect wallet:", error)
    }
  }

  /**
   * Sign and send transaction directly via Stargazer wallet
   * Uses Stargazer's provider to sign and send the transaction on-chain
   * No backend private key needed - Stargazer handles signing and broadcasting
   */
  const signAndSendTransaction = async (transaction: {
    recipient: string
    amount: number
    data: string // Contract hash
  }): Promise<string> => {
    if (!stargazerWallet.active || !("provider" in stargazerWallet) || !stargazerWallet.provider) {
      throw new Error("Wallet not connected")
    }

    if (!account) {
      throw new Error("Wallet account not available")
    }

    const provider = stargazerWallet.provider

    try {
      // Use Stargazer's direct transaction sending method
      // Stargazer handles signing and broadcasting automatically
      const { sendTransactionViaStargazer } = await import("@/lib/transaction-signer")
      
      // Determine network from chainId
      const networkType = chainId && isIntegrationNet(chainId) ? "integrationnet" : "mainnet"
      
      const txHash = await sendTransactionViaStargazer(
        provider,
        account, // source: sender's DAG address
        transaction.recipient, // destination: receiver's address
        transaction.data, // contractHash
        transaction.amount,
        0.000002, // Minimal fee for data transaction
        networkType
      )

      return txHash
    } catch (error) {
      console.error("Failed to sign and send transaction:", error)
      throw new Error(
        `Transaction failed: ${error instanceof Error ? error.message : "Unknown error"}`
      )
    }
  }

  const provider = stargazerWallet.active && "provider" in stargazerWallet ? stargazerWallet.provider : undefined

  const value: WalletContextType = {
    account,
    chainId,
    isConnected: stargazerWallet.active,
    networkConfig,
    isIntegrationNet: chainId ? isIntegrationNet(chainId) : false,
    balance,
    balanceLoading,
    formatAddress: formatAddress(account),
    connect,
    disconnect,
    refreshBalance: fetchBalance,
    provider,
    signAndSendTransaction,
  }

  return <WalletContext.Provider value={value}>{children}</WalletContext.Provider>
}

export function useWallet() {
  const context = useContext(WalletContext)
  if (context === undefined) {
    throw new Error("useWallet must be used within a WalletProvider")
  }
  return context
}

