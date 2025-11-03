/* eslint-disable @typescript-eslint/no-explicit-any */
"use client"

import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Download, FileText, Copy } from "lucide-react"
import { useState } from "react"

interface AuditReportProps {
  onNavigate?: (page: any) => void
}

export default function AuditReport({ onNavigate }: AuditReportProps) {
  const [selectedFormat, setSelectedFormat] = useState("pdf")
  const [selectedContract, setSelectedContract] = useState("CT-20250715-001")

  const contracts = [
    { id: "CT-20250715-001", name: "Content Subscription Agreement" },
    { id: "CT-20250810-004", name: "Partnership Agreement" },
    { id: "CT-20250901-005", name: "Milestone-Based Contract" },
  ]

  const auditEvents = [
    {
      event: "Contract Signed",
      timestamp: "15 Jul 2025 14:22 UTC",
      hash: "0xF4C8…9AAB",
      snapshot: "#1234567",
    },
    {
      event: "Milestone #1 Completed",
      timestamp: "30 Jul 2025 18:05 UTC",
      hash: "0xAA11…BB22",
      snapshot: "#1234570",
    },
    {
      event: "Milestone #2 Completed",
      timestamp: "30 Aug 2025 17:50 UTC",
      hash: "0xCC33…DD44",
      snapshot: "#1234585",
    },
  ]

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-blue-50 to-slate-50 p-8">
      {/* Dot pattern */}
      <div
        className="absolute inset-0 opacity-5 pointer-events-none"
        style={{
          backgroundImage: "radial-gradient(circle, rgba(99,102,241,0.3) 1px, transparent 1px)",
          backgroundSize: "20px 20px",
        }}
      />

      <div className="relative max-w-5xl mx-auto space-y-8">
        <div className="space-y-2">
          <h2 className="text-4xl font-bold text-indigo-950">Audit & Verification Report</h2>
          <p className="text-indigo-700">Generate comprehensive reports for contracts and SBT tokens</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Card className="bg-white/80 backdrop-blur-sm border-indigo-200 p-6">
            <label className="block text-sm font-semibold text-indigo-900 mb-3">Select Contract</label>
            <select
              value={selectedContract}
              onChange={(e) => setSelectedContract(e.target.value)}
              className="w-full px-4 py-3 rounded-lg border border-indigo-300 bg-white text-slate-900 font-medium"
            >
              {contracts.map((contract) => (
                <option key={contract.id} value={contract.id}>
                  {contract.id} - {contract.name}
                </option>
              ))}
            </select>
          </Card>

          <Card className="bg-white/80 backdrop-blur-sm border-blue-200 p-6">
            <label className="block text-sm font-semibold text-blue-900 mb-3">Export Format</label>
            <div className="flex gap-3">
              {["pdf", "csv", "json"].map((format) => (
                <button
                  key={format}
                  onClick={() => setSelectedFormat(format)}
                  className={`px-4 py-2 rounded-lg font-medium text-sm transition-all ${
                    selectedFormat === format ? "bg-blue-600 text-white" : "bg-blue-100 text-blue-900 hover:bg-blue-200"
                  }`}
                >
                  {format.toUpperCase()}
                </button>
              ))}
            </div>
          </Card>
        </div>

        <Card className="bg-white/90 border-indigo-300 overflow-hidden">
          <div className="bg-gradient-to-r from-indigo-100 to-blue-100 px-8 py-6 border-b border-indigo-200">
            <h3 className="font-semibold text-indigo-950 flex items-center gap-2 mb-1">
              <FileText className="w-5 h-5" />
              Contract {selectedContract} - Event Timeline
            </h3>
            <p className="text-sm text-indigo-700">Anchored events in chronological order</p>
          </div>

          <table className="w-full text-sm">
            <thead>
              <tr className="bg-slate-50 border-b border-indigo-200">
                <th className="px-8 py-4 text-left font-semibold text-indigo-950">Event</th>
                <th className="px-8 py-4 text-left font-semibold text-indigo-950">Timestamp</th>
                <th className="px-8 py-4 text-left font-semibold text-indigo-950">Hash</th>
                <th className="px-8 py-4 text-left font-semibold text-indigo-950">Snapshot</th>
              </tr>
            </thead>
            <tbody>
              {auditEvents.map((event, idx) => (
                <tr key={idx} className="border-b border-indigo-100 hover:bg-indigo-50/50 transition-colors">
                  <td className="px-8 py-4 font-medium text-indigo-900">{event.event}</td>
                  <td className="px-8 py-4 text-slate-600 font-mono text-xs">{event.timestamp}</td>
                  <td className="px-8 py-4">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-blue-700">{event.hash}</span>
                      <button className="text-blue-600 hover:text-blue-800">
                        <Copy className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                  <td className="px-8 py-4 font-mono text-indigo-700 font-semibold">{event.snapshot}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Button className="col-span-2 gap-2 bg-indigo-600 hover:bg-indigo-700 text-white py-6 text-base">
            <Download className="w-5 h-5" />
            Download {selectedFormat.toUpperCase()} Report
          </Button>
          <Button variant="outline" className="gap-2 border-indigo-300 text-indigo-700 py-6 text-base bg-transparent">
            Email Report
          </Button>
        </div>

        <Card className="bg-gradient-to-br from-blue-50 to-slate-50 border-blue-200 p-8">
          <h3 className="font-semibold text-blue-950 mb-3">Report Summary</h3>
          <ul className="space-y-2 text-sm text-blue-900">
            <li>✓ Total Events: {auditEvents.length}</li>
            <li>✓ Verification Period: 15 Jul 2025 - 30 Aug 2025</li>
            <li>✓ All hashes anchored on Constellation Network</li>
            <li>✓ Status: Verified and Immutable</li>
          </ul>
        </Card>
      </div>
    </div>
  )
}
