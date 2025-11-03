/* eslint-disable @typescript-eslint/no-explicit-any */
"use client"

import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import StatusBadge from "@/components/status-badge"
import { AlertCircle, Upload, Send } from "lucide-react"
import { useState } from "react"

interface DisputeHandlingProps {
  onNavigate?: (page: any) => void
}

export default function DisputeHandling({ onNavigate }: DisputeHandlingProps) {
  const [showDisputeForm, setShowDisputeForm] = useState(false)
  const [reason, setReason] = useState("")
  const [notifyPartner, setNotifyPartner] = useState(true)

  const milestone = {
    contractId: "CT-20250901-005",
    milestone: "#2",
    dueDate: "30 Sep 2025",
    partner: "Bob",
    overdueSince: "2 Oct 2025",
    status: "not_confirmed",
  }

  const pastDisputes = [{ id: "DISP-001", date: "2 Oct 2025 10:12 UTC", status: "submitted", hash: "0xD3E4…5566" }]

  return (
    <div className="min-h-screen bg-gradient-to-br from-red-50 via-orange-50 to-yellow-50 p-8">
      {/* Alert pattern with vertical lines */}
      <div
        className="absolute inset-0 opacity-5 pointer-events-none"
        style={{
          backgroundImage:
            "repeating-linear-gradient(90deg, transparent 0px, transparent 19px, rgba(239,68,68,0.1) 19px, rgba(239,68,68,0.1) 20px)",
        }}
      />

      <div className="relative max-w-4xl mx-auto space-y-8">
        <div className="space-y-2">
          <h2 className="text-4xl font-bold text-red-950">Dispute Management</h2>
          <p className="text-red-700">Handle milestone disputes and resolution tracking</p>
        </div>

        <Card className="bg-white/80 border-red-300 p-6 flex gap-4 items-start">
          <AlertCircle className="w-6 h-6 text-red-600 flex-shrink-0 mt-1" />
          <div className="flex-1">
            <h3 className="font-semibold text-red-950 mb-2">Milestone {milestone.milestone} - Overdue</h3>
            <p className="text-red-700 text-sm mb-3">
              Contract {milestone.contractId}: Milestone {milestone.milestone} was due on {milestone.dueDate}. Partner{" "}
              {milestone.partner} has not confirmed completion as of {milestone.overdueSince}.
            </p>
            <Button onClick={() => setShowDisputeForm(true)} className="gap-2 bg-red-600 hover:bg-red-700 text-white">
              Raise Dispute
            </Button>
          </div>
        </Card>

        {showDisputeForm && (
          <Card className="bg-white/90 border-orange-300 p-8 space-y-6">
            <h3 className="text-xl font-semibold text-orange-950">Raise a Dispute</h3>

            <div className="space-y-2">
              <label className="block text-sm font-semibold text-orange-900">Reason for Dispute</label>
              <textarea
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder="Describe why you're raising this dispute..."
                className="w-full px-4 py-3 rounded-lg border border-orange-300 bg-white text-slate-900 text-sm resize-none h-28"
              />
            </div>

            <div className="space-y-2">
              <label className="block text-sm font-semibold text-orange-900">Attach Proof</label>
              <div className="border-2 border-dashed border-orange-300 rounded-lg p-6 text-center hover:bg-orange-50 transition-colors cursor-pointer">
                <Upload className="w-6 h-6 text-orange-600 mx-auto mb-2" />
                <p className="text-sm text-orange-700">Click to upload or drag and drop</p>
                <p className="text-xs text-orange-600 mt-1">PDF, images, or documents</p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <input
                type="checkbox"
                id="notify"
                checked={notifyPartner}
                onChange={(e) => setNotifyPartner(e.target.checked)}
                className="w-4 h-4 border-orange-300 rounded"
              />
              <label htmlFor="notify" className="text-sm text-orange-900">
                Notify partner about this dispute
              </label>
            </div>

            <div className="flex gap-4">
              <Button className="flex-1 gap-2 bg-red-600 hover:bg-red-700 text-white">
                <Send className="w-4 h-4" />
                Submit Dispute
              </Button>
              <Button
                onClick={() => setShowDisputeForm(false)}
                variant="outline"
                className="border-orange-300 text-orange-700"
              >
                Cancel
              </Button>
            </div>
          </Card>
        )}

        <div className="space-y-4">
          <h3 className="text-xl font-semibold text-red-950">Dispute History</h3>
          <div className="space-y-3">
            {pastDisputes.map((dispute) => (
              <Card key={dispute.id} className="bg-white/80 border-yellow-300 p-6">
                <div className="flex items-start justify-between">
                  <div className="space-y-2">
                    <div className="flex items-center gap-3">
                      <span className="font-mono font-semibold text-red-900">{dispute.id}</span>
                      <StatusBadge status={dispute.status} />
                    </div>
                    <p className="text-sm text-red-700">{dispute.date}</p>
                    <p className="text-xs text-yellow-700 font-mono mt-2">Anchored: Hash {dispute.hash}</p>
                  </div>
                  <Button variant="outline" className="border-red-300 text-red-700 bg-transparent">
                    View Details
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
