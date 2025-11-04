import { NextRequest, NextResponse } from "next/server"
import { getContractById } from "@/lib/database"

/**
 * GET /api/contracts/:contractId/verify
 * Fetch all anchored events for a contract and return structured timeline
 */
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ contractId: string }> }
) {
  try {
    const { contractId } = await params

    // Get contract with all events
    const contract = await getContractById(contractId)
    if (!contract) {
      return NextResponse.json({ error: "Contract not found" }, { status: 404 })
    }

    // Build timeline from events
    const timeline = contract.events.map((event) => ({
      eventType: event.eventType,
      txHash: event.txHash,
      timestamp: event.timestamp,
      payload: event.payload,
    }))

    // Sort timeline by timestamp (oldest first)
    timeline.sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime())

    // Return structured verification data
    return NextResponse.json({
      success: true,
      contractId,
      contract: {
        contractId: contract.contractId,
        hash: contract.hash,
        parties: contract.parties,
        fileCid: contract.fileCid,
        status: contract.status,
        metadata: contract.metadata,
        signatures: contract.signatures,
        createdAt: contract.createdAt,
        updatedAt: contract.updatedAt,
      },
      timeline,
      verification: {
        totalEvents: timeline.length,
        eventTypes: [...new Set(timeline.map((e) => e.eventType))],
        allEventsAnchored: timeline.every((e) => e.txHash && !e.txHash.startsWith("MOCK-")),
        lastEvent: timeline[timeline.length - 1] || null,
      },
    })
  } catch (error) {
    console.error("Error verifying contract:", error)
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Internal server error" },
      { status: 500 }
    )
  }
}

