/* eslint-disable @typescript-eslint/no-explicit-any */
"use client"

import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import StatusBadge from "@/components/status-badge"
import { Eye, Download } from "lucide-react"
import { useState } from "react"

interface SBTTokensProps {
  onNavigate?: (page: any) => void
}

export default function SBTTokens({ onNavigate }: SBTTokensProps) {
  const [roleFilter, setRoleFilter] = useState("all")
  const [statusFilter, setStatusFilter] = useState("all")

  const sbtTokens = [
    {
      tokenId: "SBT-00123",
      contractId: "CT-20250715-001",
      role: "Creator",
      status: "active",
      issued: "15 Jul 2025",
    },
    {
      tokenId: "SBT-00124",
      contractId: "CT-20250810-004",
      role: "Partner",
      status: "fulfilled",
      issued: "10 Aug 2025",
    },
    {
      tokenId: "SBT-00125",
      contractId: "CT-20250901-005",
      role: "Creator",
      status: "pending",
      issued: "1 Sep 2025",
    },
  ]

  const filteredTokens = sbtTokens.filter((token) => {
    const roleMatch = roleFilter === "all" || token.role.toLowerCase() === roleFilter
    const statusMatch = statusFilter === "all" || token.status === statusFilter
    return roleMatch && statusMatch
  })

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-teal-50 to-cyan-50 p-8">
      {/* Subtle grid pattern */}
      <div className="absolute inset-0 bg-grid-pattern opacity-5 pointer-events-none" />

      <div className="relative max-w-6xl mx-auto space-y-8">
        <div className="space-y-2">
          <h2 className="text-4xl font-bold text-slate-900">My SBT Tokens</h2>
          <p className="text-slate-600">You hold {sbtTokens.length} Contract-SBT tokens</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          <Card className="bg-white/80 backdrop-blur-sm border border-emerald-200 p-6">
            <p className="text-sm font-semibold text-emerald-700 uppercase">Total Tokens</p>
            <p className="text-3xl font-bold text-emerald-900 mt-2">{sbtTokens.length}</p>
          </Card>
          <Card className="bg-white/80 backdrop-blur-sm border border-teal-200 p-6">
            <p className="text-sm font-semibold text-teal-700 uppercase">Creator Roles</p>
            <p className="text-3xl font-bold text-teal-900 mt-2">
              {sbtTokens.filter((t) => t.role === "Creator").length}
            </p>
          </Card>
          <Card className="bg-white/80 backdrop-blur-sm border border-cyan-200 p-6">
            <p className="text-sm font-semibold text-cyan-700 uppercase">Active</p>
            <p className="text-3xl font-bold text-cyan-900 mt-2">
              {sbtTokens.filter((t) => t.status === "active").length}
            </p>
          </Card>
        </div>

        <div className="space-y-4">
          <div className="flex gap-3 flex-wrap">
            <div>
              <label className="text-sm font-semibold text-slate-700 block mb-2">Role</label>
              <select
                value={roleFilter}
                onChange={(e) => setRoleFilter(e.target.value)}
                className="px-4 py-2 rounded-lg border border-emerald-300 bg-white text-slate-900 text-sm"
              >
                <option value="all">All Roles</option>
                <option value="creator">Creator</option>
                <option value="partner">Partner</option>
              </select>
            </div>
            <div>
              <label className="text-sm font-semibold text-slate-700 block mb-2">Status</label>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="px-4 py-2 rounded-lg border border-teal-300 bg-white text-slate-900 text-sm"
              >
                <option value="all">All Status</option>
                <option value="active">Active</option>
                <option value="fulfilled">Fulfilled</option>
                <option value="pending">Pending</option>
              </select>
            </div>
            <div className="flex-1 flex items-end">
              <Button
                variant="outline"
                className="gap-2 border-emerald-300 text-emerald-700 hover:bg-emerald-50 bg-transparent"
              >
                <Download className="w-4 h-4" />
                Export (CSV)
              </Button>
            </div>
          </div>
        </div>

        <Card className="bg-white/90 border-emerald-200 overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-gradient-to-r from-emerald-50 to-teal-50 border-b border-emerald-200">
                <th className="px-6 py-4 text-left font-semibold text-emerald-900">Token ID</th>
                <th className="px-6 py-4 text-left font-semibold text-emerald-900">Contract ID</th>
                <th className="px-6 py-4 text-left font-semibold text-emerald-900">Role</th>
                <th className="px-6 py-4 text-left font-semibold text-emerald-900">Status</th>
                <th className="px-6 py-4 text-left font-semibold text-emerald-900">Issued</th>
                <th className="px-6 py-4 text-center font-semibold text-emerald-900">Action</th>
              </tr>
            </thead>
            <tbody>
              {filteredTokens.map((token) => (
                <tr
                  key={token.tokenId}
                  className="border-b border-emerald-100 hover:bg-emerald-50/50 transition-colors"
                >
                  <td className="px-6 py-4 font-mono text-emerald-700 font-semibold">{token.tokenId}</td>
                  <td className="px-6 py-4 font-mono text-slate-600">{token.contractId}</td>
                  <td className="px-6 py-4 text-slate-700">{token.role}</td>
                  <td className="px-6 py-4">
                    <StatusBadge status={token.status} />
                  </td>
                  <td className="px-6 py-4 text-slate-600 text-xs">{token.issued}</td>
                  <td className="px-6 py-4 text-center">
                    <Button variant="ghost" size="sm" className="gap-1 text-emerald-700 hover:bg-emerald-100">
                      <Eye className="w-4 h-4" />
                      View
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      </div>
    </div>
  )
}
