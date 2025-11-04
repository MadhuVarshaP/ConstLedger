"use client"

import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { useWallet } from "@/contexts/wallet-context"

export default function Settings() {
  const { account, isConnected, disconnect } = useWallet()

  return (
    <div className="p-8 space-y-8">
      <header>
        <h2 className="text-3xl font-bold text-foreground">Settings</h2>
        <p className="text-sm text-muted-foreground mt-2">Manage your wallet and preferences</p>
      </header>

      <Card className="p-8 space-y-6">
        <h3 className="text-lg font-semibold text-foreground">Wallet Connection</h3>

        <div>
          <label className="block text-sm font-medium text-foreground mb-2">Connected Wallet</label>
          {isConnected && account ? (
            <div className="flex gap-4">
              <Input value={account} disabled className="bg-muted/50 font-mono" />
              <Button variant="outline" onClick={disconnect}>
                Disconnect
              </Button>
            </div>
          ) : (
            <div className="flex gap-4">
              <Input value="Not connected" disabled className="bg-muted/50" />
              <Button variant="outline" disabled>
                Disconnect
              </Button>
            </div>
          )}
        </div>
      </Card>

      <Card className="p-8 space-y-6">
        <h3 className="text-lg font-semibold text-foreground">Profile Information</h3>

        <div className="grid grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-foreground mb-2">Display Name</label>
            <Input placeholder="Alice Creator" />
          </div>
          <div>
            <label className="block text-sm font-medium text-foreground mb-2">Email (Optional)</label>
            <Input type="email" placeholder="alice@example.com" />
          </div>
        </div>
      </Card>

      <Card className="p-8 space-y-6">
        <h3 className="text-lg font-semibold text-foreground">Notifications</h3>

        <div className="space-y-4">
          {[
            { label: "New contract signed", checked: true },
            { label: "Milestone completed", checked: false },
            { label: "Weekly summary", checked: true },
          ].map((notification) => (
            <label key={notification.label} className="flex items-center gap-3 cursor-pointer">
              <input
                type="checkbox"
                defaultChecked={notification.checked}
                className="w-4 h-4 rounded border-border bg-card"
              />
              <span className="text-sm text-foreground">{notification.label}</span>
            </label>
          ))}
        </div>
      </Card>

      <div className="flex gap-4">
        <Button>Save Changes</Button>
        <Button variant="outline">Cancel</Button>
      </div>
    </div>
  )
}
