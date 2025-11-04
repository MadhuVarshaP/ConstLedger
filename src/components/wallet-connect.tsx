"use client"

import { Button } from "@/components/ui/button"
import { useWallet } from "@/contexts/wallet-context"
import { Wallet, LogOut, Copy, Check } from "lucide-react"
import { useEffect, useState } from "react"

export default function WalletConnect() {
  const { isConnected, connect, disconnect, account, formatAddress, balance, balanceLoading } = useWallet()
  const [copied, setCopied] = useState(false)

  // Debug: Log balance changes
  useEffect(() => {
    if (isConnected) {
      console.log("WalletConnect - Balance state:", balance)
      console.log("WalletConnect - Balance loading:", balanceLoading)
      console.log("WalletConnect - Account:", account)
    }
  }, [balance, balanceLoading, account, isConnected])

  const handleCopy = async () => {
    if (!account) return
    try {
      await navigator.clipboard.writeText(account)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch (error) {
      console.error("Failed to copy address:", error)
    }
  }

  if (isConnected && account) {
    return (
      <div className="space-y-2">
        <div className="flex items-center gap-2 w-fit">
          <div className="px-2 py-1.5 rounded bg-background/50 border border-border">
            <div className="flex items-center gap-2">
              <p className="text-xs font-mono text-foreground truncate" title={account}>
                {formatAddress}
              </p>
              <button
                onClick={handleCopy}
                className="p-0.5 hover:bg-muted rounded transition-colors"
                title="Copy full address"
              >
                {copied ? (
                  <Check className="w-3 h-3 text-green-600" />
                ) : (
                  <Copy className="w-3 h-3 text-muted-foreground" />
                )}
              </button>
            </div>
            {balanceLoading ? (
              <p className="text-xs text-muted-foreground mt-1">Loading...</p>
            ) : balance !== null && balance !== undefined ? (
              <p className="text-xs text-muted-foreground mt-1">
                {balance} DAG
              </p>
            ) : null}
          </div>
          <Button size="sm" variant="outline" onClick={disconnect} className="p-2">
            <LogOut className="w-4 h-4" />
          </Button>
        </div>
      </div>
    )
  }

  return (
    <Button onClick={connect} size="sm" className="w-fit">
      <Wallet className="w-3 h-3 mr-2" />
      Connect Stargazer
    </Button>
  )
}

