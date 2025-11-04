"use client"

import { Button } from "@/components/ui/button"
import { useWallet } from "@/hooks/use-wallet"
import { Wallet, LogOut } from "lucide-react"

export default function WalletConnect() {
  const { isConnected, connect, disconnect, account, formatAddress } = useWallet()

  if (isConnected && account) {
    return (
      <div className="flex items-center gap-2 w-fit">
        <div className="flex-1 px-2 py-1.5 rounded bg-background/50 border border-border w-fit">
          <p className="text-xs font-mono text-foreground truncate" title={account}>
            {formatAddress}
          </p>
        </div>
        <Button size="sm" variant="outline" onClick={disconnect} className="p-2">
          <LogOut className="w-4 h-4" />
        </Button>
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

