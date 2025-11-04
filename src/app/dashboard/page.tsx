/* eslint-disable @typescript-eslint/no-explicit-any */
"use client"

import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import StatusBadge from "@/components/status-badge"
import { ArrowRight, Eye, FileSignature, CheckCircle2 } from "lucide-react"

interface DashboardProps {
  onNavigate: (page: any) => void
}

export default function Dashboard({ onNavigate }: DashboardProps) {
  const stats = [
    { label: "Active", value: "4", status: "active" },
    { label: "Pending", value: "2", status: "pending" },
    { label: "Completed", value: "1", status: "completed" },
  ]

  const recentContracts = [
    {
      id: "CT-20250715-001",
      title: "6-Month Content Subscription",
      counterpartyAddress: "0xB5D6E7F8A9B0C1D2E3F4A5B6C7D8E9F0A1B2C3D4",
      status: "active" as const,
      lastUpdated: "2025-08-30T14:22:00Z",
    },
    {
      id: "CT-20250801-002",
      title: "Service Provider Agreement",
      counterpartyAddress: "0xE4F5A6B7C8D9E0F1A2B3C4D5E6F7A8B9C0D1E2",
      status: "pending" as const,
      lastUpdated: "2025-08-01T10:15:00Z",
    },
    {
      id: "CT-20250720-003",
      title: "Rights Assignment – Video Clip",
      counterpartyAddress: "0xA1B2C3D4E5F6A7B8C9D0E1F2A3B4C5D6E7F8",
      status: "completed" as const,
      lastUpdated: "2025-07-25T16:45:00Z",
    },
  ]

  const formatDate = (timestamp: string) => {
    const date = new Date(timestamp)
    return date.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    })
  }

  const formatAddress = (address: string) => {
    return `${address.slice(0, 6)}…${address.slice(-4)}`
  }

  return (
    <div className="p-8 space-y-8">
      <header>
        <h2 className="text-3xl font-bold text-foreground">Welcome back</h2>
        <p className="text-sm text-muted-foreground mt-2">You have 4 active contracts. Here&apos;s the latest:</p>
      </header>

      <div className="grid grid-cols-3 gap-4">
        {stats.map((stat) => (
          <Card key={stat.label} className="p-6">
            <p className="text-xs font-semibold text-muted-foreground uppercase">{stat.label}</p>
            <p className="text-3xl font-bold text-foreground mt-2">{stat.value}</p>
          </Card>
        ))}
      </div>

      <div>
        <h3 className="text-lg font-semibold text-foreground mb-4">Recent Contracts</h3>
        <Card className="overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border bg-muted/50">
                <th className="px-6 py-4 text-left font-semibold text-foreground">Contract Title</th>
                <th className="px-6 py-4 text-left font-semibold text-foreground">Counterparty Address</th>
                <th className="px-6 py-4 text-left font-semibold text-foreground">Status</th>
                <th className="px-6 py-4 text-left font-semibold text-foreground">Last Updated</th>
                <th className="px-6 py-4 text-left font-semibold text-foreground">Actions</th>
              </tr>
            </thead>
            <tbody>
              {recentContracts.map((contract) => (
                <tr key={contract.id} className="border-b border-border hover:bg-muted/30 transition-colors">
                  <td className="px-6 py-4">
                    <div>
                      <p className="font-medium text-foreground">{contract.title}</p>
                      <p className="text-xs text-muted-foreground font-mono mt-1">{contract.id}</p>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <p className="font-mono text-xs text-foreground" title={contract.counterpartyAddress}>
                      {formatAddress(contract.counterpartyAddress)}
                    </p>
                  </td>
                  <td className="px-6 py-4">
                    <StatusBadge status={contract.status} />
                  </td>
                  <td className="px-6 py-4 text-muted-foreground text-xs">
                    {formatDate(contract.lastUpdated)}
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => onNavigate("contracts")}
                        className="h-8 px-2"
                        title="View Contract"
                      >
                        <Eye className="w-4 h-4" />
                      </Button>
                      {contract.status === "pending" && (
                        <Button
                          size="sm"
                          variant="ghost"
                          className="h-8 px-2"
                          title="Sign Contract"
                        >
                          <FileSignature className="w-4 h-4" />
                        </Button>
                      )}
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => onNavigate("verification")}
                        className="h-8 px-2"
                        title="Verify Contract"
                      >
                        <CheckCircle2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      </div>

      <div className="flex gap-4">
        <Button onClick={() => onNavigate("create")} className="gap-2">
          Create New Contract
          <ArrowRight className="w-4 h-4" />
        </Button>
        <Button variant="outline" onClick={() => onNavigate("contracts")}>
          View All Contracts
        </Button>
      </div>
    </div>
  )
}
