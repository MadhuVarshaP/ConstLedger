"use client"

import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import StatusBadge from "@/components/status-badge"
import { Copy, ExternalLink, Share2 } from "lucide-react"
import { useState } from "react"

interface SBTDetailProps {
  tokenId?: string
}

export default function SBTDetail({ tokenId = "SBT-00123" }: SBTDetailProps) {
  const [copied, setCopied] = useState(false)

  const token = {
    tokenId: "SBT-00123",
    contractId: "CT-20250715-001",
    role: "Creator",
    roleName: "Alice",
    partner: "Bob (0xB5D6…E7F8)",
    issued: "15 Jul 2025 14:22 UTC",
    status: "active",
    termsHash: "0xF4C8…9AAB",
    rights: "6-Month Content Subscription",
    fee: "$5,000",
    snapshotId: "#1234567",
  }

  const handleCopyHash = () => {
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-50 via-orange-50 to-rose-50 p-8">
      {/* Subtle diagonal pattern */}
      <div
        className="absolute inset-0 opacity-3 pointer-events-none"
        style={{
          backgroundImage:
            "repeating-linear-gradient(45deg, rgba(168,85,247,0.1) 0px, rgba(168,85,247,0.1) 1px, transparent 1px, transparent 35px)",
        }}
      />

      <div className="relative max-w-4xl mx-auto space-y-8">
        <div className="flex items-start justify-between">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <h1 className="text-4xl font-bold text-amber-950">Token {token.tokenId}</h1>
              <StatusBadge status={token.status} />
            </div>
            <p className="text-amber-700">Linked to {token.contractId}</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Card className="bg-white/80 backdrop-blur-sm border-amber-200 p-8 space-y-6">
            <div>
              <p className="text-xs font-semibold text-amber-700 uppercase tracking-wide">Contract ID</p>
              <p className="text-lg font-mono text-amber-900 mt-1">{token.contractId}</p>
            </div>
            <div>
              <p className="text-xs font-semibold text-orange-700 uppercase tracking-wide">Role</p>
              <p className="text-lg font-semibold text-orange-900 mt-1">
                {token.role} ({token.roleName})
              </p>
            </div>
            <div>
              <p className="text-xs font-semibold text-rose-700 uppercase tracking-wide">Partner</p>
              <p className="text-lg font-mono text-rose-900 mt-1">{token.partner}</p>
            </div>
            <div>
              <p className="text-xs font-semibold text-amber-700 uppercase tracking-wide">Issued Date</p>
              <p className="text-lg text-amber-900 mt-1">{token.issued}</p>
            </div>
          </Card>

          <Card className="bg-white/80 backdrop-blur-sm border-orange-200 p-8 space-y-6">
            <div>
              <p className="text-xs font-semibold text-orange-700 uppercase tracking-wide">Rights</p>
              <p className="text-lg text-orange-900 mt-1">{token.rights}</p>
            </div>
            <div>
              <p className="text-xs font-semibold text-rose-700 uppercase tracking-wide">Fee</p>
              <p className="text-lg font-semibold text-rose-900 mt-1">{token.fee}</p>
            </div>
            <div>
              <p className="text-xs font-semibold text-amber-700 uppercase tracking-wide">Status</p>
              <div className="mt-2">
                <StatusBadge status={token.status} />
              </div>
            </div>
          </Card>
        </div>

        <Card className="bg-gradient-to-br from-purple-50 to-pink-50 border-purple-300 p-8">
          <div className="space-y-4">
            <div>
              <p className="text-sm font-semibold text-purple-900 mb-2">Anchored on Constellation</p>
              <p className="text-xs text-purple-700">Verifiable blockchain anchoring for immutability and trust</p>
            </div>
            <div className="space-y-3 mt-4 pt-4 border-t border-purple-200">
              <div className="flex items-center justify-between">
                <span className="text-sm text-purple-800 font-mono">Hash: {token.termsHash}</span>
                <Button
                  onClick={handleCopyHash}
                  variant="ghost"
                  size="sm"
                  className="gap-2 text-purple-700 hover:bg-purple-100"
                >
                  <Copy className="w-4 h-4" />
                  {copied ? "Copied!" : "Copy"}
                </Button>
              </div>
              <div className="text-sm text-purple-800">
                Snapshot <span className="font-mono font-semibold">{token.snapshotId}</span>
              </div>
              <Button className="w-full gap-2 bg-purple-600 hover:bg-purple-700 text-white mt-2">
                <ExternalLink className="w-4 h-4" />
                View on Explorer
              </Button>
            </div>
          </div>
        </Card>

        <div className="flex gap-4">
          <Button className="flex-1 gap-2 bg-amber-600 hover:bg-amber-700 text-white">View Contract Details</Button>
          <Button variant="outline" className="gap-2 border-orange-300 text-orange-700 bg-transparent">
            <Share2 className="w-4 h-4" />
            Share
          </Button>
          <Button variant="outline" className="gap-2 border-rose-300 text-rose-700 bg-transparent">
            Export Metadata
          </Button>
        </div>
      </div>
    </div>
  )
}
