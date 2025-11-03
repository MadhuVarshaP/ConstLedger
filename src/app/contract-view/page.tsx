"use client"

import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import StatusBadge from "@/components/status-badge"
import { CheckCircle, Clock, AlertCircle } from "lucide-react"
import { Dispatch, SetStateAction } from "react"
import type { PageType } from "@/app/page"

interface ContractViewProps {
  onNavigate: Dispatch<SetStateAction<PageType>>
}

export default function ContractView({ onNavigate }: ContractViewProps) {
  const contract = {
    id: "CT-20250715-001",
    status: "active",
    creator: "Alice",
    creatorWallet: "0xA1B2…C3D4",
    partner: "Bob",
    partnerWallet: "0xB5D6…E7F8",
    fee: "$5,000",
    hash: "0xF4C8…9AAB",
    timestamp: "15 Jul 2025 14:22 UTC",
  }

  const milestones = [
    { id: 1, description: "Month 1 Content", dueDate: "30 Jul 2025", status: "completed", completed: "30 Jul 2025" },
    {
      id: 2,
      description: "Month 2 Content",
      dueDate: "30 Aug 2025",
      status: "pending-confirmation",
      completed: "30 Aug 2025",
    },
    { id: 3, description: "Month 3 Content", dueDate: "30 Sep 2025", status: "pending", completed: null },
  ]

  const getMilestoneIcon = (status: string) => {
    switch (status) {
      case "completed":
        return <CheckCircle className="w-5 h-5 text-green-600" />
      case "pending-confirmation":
        return <AlertCircle className="w-5 h-5 text-yellow-600" />
      default:
        return <Clock className="w-5 h-5 text-gray-400" />
    }
  }

  return (
    <div className="p-8 space-y-8">
      <header className="flex items-start justify-between">
        <div>
          <div className="flex items-center gap-4">
            <h2 className="text-3xl font-bold text-foreground">{contract.id}</h2>
            <StatusBadge status={contract.status} />
          </div>
          <p className="text-sm text-muted-foreground mt-2">
            {contract.creator} ↔ {contract.partner}
          </p>
        </div>
      </header>

      <div className="grid grid-cols-4 gap-4">
        <Card className="p-6">
          <p className="text-xs font-semibold text-muted-foreground uppercase">Fee</p>
          <p className="text-2xl font-bold text-foreground mt-2">{contract.fee}</p>
        </Card>
        <Card className="p-6">
          <p className="text-xs font-semibold text-muted-foreground uppercase">Creator</p>
          <p className="text-sm font-mono text-foreground mt-2">{contract.creatorWallet}</p>
        </Card>
        <Card className="p-6">
          <p className="text-xs font-semibold text-muted-foreground uppercase">Partner</p>
          <p className="text-sm font-mono text-foreground mt-2">{contract.partnerWallet}</p>
        </Card>
        <Card className="p-6">
          <p className="text-xs font-semibold text-muted-foreground uppercase">Status</p>
          <p className="text-sm font-medium text-foreground mt-2 capitalize">{contract.status}</p>
        </Card>
      </div>

      <div>
        <h3 className="text-lg font-semibold text-foreground mb-4">Milestones</h3>
        <Card className="overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border bg-muted/50">
                <th className="px-6 py-4 text-left font-semibold text-foreground">#</th>
                <th className="px-6 py-4 text-left font-semibold text-foreground">Description</th>
                <th className="px-6 py-4 text-left font-semibold text-foreground">Due Date</th>
                <th className="px-6 py-4 text-left font-semibold text-foreground">Status</th>
                <th className="px-6 py-4 text-left font-semibold text-foreground">Action</th>
              </tr>
            </thead>
            <tbody>
              {milestones.map((milestone) => (
                <tr key={milestone.id} className="border-b border-border hover:bg-muted/30 transition-colors">
                  <td className="px-6 py-4 font-semibold text-foreground">{milestone.id}</td>
                  <td className="px-6 py-4">{milestone.description}</td>
                  <td className="px-6 py-4 text-muted-foreground">{milestone.dueDate}</td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      {getMilestoneIcon(milestone.status)}
                      <span className="capitalize text-xs">{milestone.status.replace("-", " ")}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    {milestone.status === "pending-confirmation" && (
                      <Button size="sm" variant="outline">
                        Confirm
                      </Button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      </div>

      <Card className="p-6 border-l-4 border-l-primary">
        <h4 className="font-semibold text-foreground mb-4">Verification</h4>
        <div className="space-y-2 text-sm">
          <p>
            <span className="text-muted-foreground">Hash:</span>{" "}
            <span className="font-mono text-primary">{contract.hash}</span>
          </p>
          <p>
            <span className="text-muted-foreground">Anchored:</span> {contract.timestamp}
          </p>
          <Button size="sm" variant="outline" className="mt-4 bg-transparent">
            View on Explorer
          </Button>
        </div>
      </Card>

      <div className="flex gap-4">
        <Button>Mark Milestone Complete</Button>
        <Button variant="outline">Download Contract PDF</Button>
      </div>
    </div>
  )
}
