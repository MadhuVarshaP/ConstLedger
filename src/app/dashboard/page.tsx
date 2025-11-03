/* eslint-disable @typescript-eslint/no-explicit-any */
"use client"

import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import StatusBadge from "@/components/status-badge"
import { ArrowRight } from "lucide-react"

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
      counterparty: "Bob Subscriber",
      status: "active",
      created: "15 Jul 2025",
      updated: "Milestone #2 completed 30 Aug",
    },
    {
      id: "CT-20250801-002",
      counterparty: "Eve Platform",
      status: "pending",
      created: "1 Aug 2025",
      updated: "—",
    },
  ]

  return (
    <div className="p-8 space-y-8">
      <header>
        <h2 className="text-3xl font-bold text-foreground">Welcome back, Alice</h2>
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
                <th className="px-6 py-4 text-left font-semibold text-foreground">Contract ID</th>
                <th className="px-6 py-4 text-left font-semibold text-foreground">Counterparty</th>
                <th className="px-6 py-4 text-left font-semibold text-foreground">Status</th>
                <th className="px-6 py-4 text-left font-semibold text-foreground">Created</th>
                <th className="px-6 py-4 text-left font-semibold text-foreground">Last Update</th>
              </tr>
            </thead>
            <tbody>
              {recentContracts.map((contract) => (
                <tr key={contract.id} className="border-b border-border hover:bg-muted/30 transition-colors">
                  <td className="px-6 py-4 font-mono text-primary">{contract.id}</td>
                  <td className="px-6 py-4">{contract.counterparty}</td>
                  <td className="px-6 py-4">
                    <StatusBadge status={contract.status} />
                  </td>
                  <td className="px-6 py-4 text-muted-foreground">{contract.created}</td>
                  <td className="px-6 py-4 text-muted-foreground text-xs">{contract.updated}</td>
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
