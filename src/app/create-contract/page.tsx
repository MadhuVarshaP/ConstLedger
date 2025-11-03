"use client"

import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Dispatch, SetStateAction } from "react"
import type { PageType } from "@/app/page"

interface CreateContractProps {
  onNavigate: Dispatch<SetStateAction<PageType>>
}

export default function CreateContract({ onNavigate }: CreateContractProps) {
  return (
    <div className="p-8 space-y-8">
      <header>
        <h2 className="text-3xl font-bold text-foreground">Create Contract</h2>
        <p className="text-sm text-muted-foreground mt-2">Select a template and define the terms</p>
      </header>

      <div className="grid grid-cols-3 gap-4">
        {["6-Month Content Subscription", "Rights Assignment – Video Clip", "Service Provider Agreement"].map(
          (template) => (
            <Card
              key={template}
              className="p-6 cursor-pointer hover:border-primary/50 hover:bg-muted/30 transition-all"
            >
              <p className="font-semibold text-foreground text-sm">{template}</p>
              <p className="text-xs text-muted-foreground mt-2">Click to select</p>
            </Card>
          ),
        )}
      </div>

      <Card className="p-8 space-y-6">
        <h3 className="text-lg font-semibold text-foreground">Contract Details</h3>

        <div className="grid grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-foreground mb-2">Creator</label>
            <Input placeholder="Alice" disabled className="bg-muted/50" />
          </div>
          <div>
            <label className="block text-sm font-medium text-foreground mb-2">Partner Wallet</label>
            <Input placeholder="0xB5D6…E7F8" />
          </div>
          <div>
            <label className="block text-sm font-medium text-foreground mb-2">Start Date</label>
            <Input type="date" defaultValue="2025-09-01" />
          </div>
          <div>
            <label className="block text-sm font-medium text-foreground mb-2">End Date</label>
            <Input type="date" defaultValue="2026-02-28" />
          </div>
          <div>
            <label className="block text-sm font-medium text-foreground mb-2">Fee ($)</label>
            <Input placeholder="5000" type="number" />
          </div>
          <div>
            <label className="block text-sm font-medium text-foreground mb-2">Milestones</label>
            <Input placeholder="3" type="number" />
          </div>
        </div>

        <div className="p-4 rounded-lg bg-muted/50 border border-border">
          <p className="text-xs font-mono text-muted-foreground">Terms Hash: 0xF4C8…9AAB</p>
        </div>

        <div className="flex gap-4">
          <Button>Proceed to Signatories</Button>
          <Button variant="outline">Cancel</Button>
        </div>
      </Card>
    </div>
  )
}
