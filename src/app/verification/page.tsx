"use client"

import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { useState } from "react"
import StatusBadge from "@/components/status-badge"

export default function Verification() {
  const [contractId, setContractId] = useState("CT-20250715-001")
  const [isSearched, setIsSearched] = useState(false)

  const result = {
    hash: "0xF4C8…9AAB",
    creator: "Alice (0xA1B2…C3D4)",
    partner: "Bob (0xB5D6…E7F8)",
    created: "15 Jul 2025 14:22 UTC",
    status: "active",
    milestones: ["#1 Completed", "#2 Completed", "#3 Pending"],
    snapshotId: "Global L0 #1234567",
  }

  return (
    <div className="p-8 space-y-8">
      <header>
        <h2 className="text-3xl font-bold text-foreground">Verification</h2>
        <p className="text-sm text-muted-foreground mt-2">Verify contract existence and status publicly</p>
      </header>

      <Card className="p-8 space-y-6">
        <div>
          <label className="block text-sm font-medium text-foreground mb-2">Contract ID or Token ID</label>
          <div className="flex gap-4">
            <Input
              placeholder="CT-20250715-001 or SBT-0x1234…5678"
              value={contractId}
              onChange={(e) => setContractId(e.target.value)}
            />
            <Button onClick={() => setIsSearched(true)}>Verify</Button>
          </div>
        </div>
      </Card>

      {isSearched && (
        <Card className="p-8 space-y-6 border-l-4 border-l-primary">
          <h3 className="text-lg font-semibold text-foreground">Result</h3>

          <div className="grid grid-cols-2 gap-6">
            <div>
              <p className="text-xs font-semibold text-muted-foreground uppercase">Hash</p>
              <p className="text-sm font-mono text-foreground mt-2">{result.hash}</p>
            </div>
            <div>
              <p className="text-xs font-semibold text-muted-foreground uppercase">Created</p>
              <p className="text-sm text-foreground mt-2">{result.created}</p>
            </div>
            <div>
              <p className="text-xs font-semibold text-muted-foreground uppercase">Creator</p>
              <p className="text-sm text-foreground mt-2">{result.creator}</p>
            </div>
            <div>
              <p className="text-xs font-semibold text-muted-foreground uppercase">Status</p>
              <div className="mt-2">
                <StatusBadge status={result.status} />
              </div>
            </div>
            <div>
              <p className="text-xs font-semibold text-muted-foreground uppercase">Partner</p>
              <p className="text-sm text-foreground mt-2">{result.partner}</p>
            </div>
            <div>
              <p className="text-xs font-semibold text-muted-foreground uppercase">Snapshot</p>
              <p className="text-sm text-foreground mt-2">{result.snapshotId}</p>
            </div>
          </div>

          <div>
            <p className="text-xs font-semibold text-muted-foreground uppercase mb-2">Milestones</p>
            <div className="flex flex-wrap gap-2">
              {result.milestones.map((milestone, i) => (
                <span
                  key={i}
                  className="px-3 py-1 rounded-full bg-muted/50 text-xs text-foreground border border-border"
                >
                  {milestone}
                </span>
              ))}
            </div>
          </div>

          <Button variant="outline">Open in Explorer</Button>
        </Card>
      )}
    </div>
  )
}
