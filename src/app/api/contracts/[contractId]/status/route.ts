import { NextRequest, NextResponse } from "next/server"
import { getContractById, saveContract, addContractEvent } from "@/lib/database"
import { anchorEvent } from "@/lib/hypergraph"

type ContractStatus = "PENDING" | "ACTIVE" | "COMPLETED" | "CANCELLED"

/**
 * POST /api/contracts/:contractId/status
 * Update contract status
 */
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ contractId: string }> }
) {
  try {
    const { contractId } = await params
    const body = await request.json()

    const { status, reason } = body

    // Validate status
    const validStatuses: ContractStatus[] = ["PENDING", "ACTIVE", "COMPLETED", "CANCELLED"]
    if (!status || !validStatuses.includes(status)) {
      return NextResponse.json(
        { error: `Invalid status. Must be one of: ${validStatuses.join(", ")}` },
        { status: 400 }
      )
    }

    // Get contract
    const contract = await getContractById(contractId)
    if (!contract) {
      return NextResponse.json({ error: "Contract not found" }, { status: 404 })
    }

    // Validate status transition
    if (contract.status === "COMPLETED" && status !== "COMPLETED") {
      return NextResponse.json(
        { error: "Cannot change status of a completed contract" },
        { status: 400 }
      )
    }

    if (contract.status === "CANCELLED" && status !== "CANCELLED") {
      return NextResponse.json(
        { error: "Cannot change status of a cancelled contract" },
        { status: 400 }
      )
    }

    // Update status
    const previousStatus = contract.status
    contract.status = status
    contract.updatedAt = new Date().toISOString()

    // Save contract
    await saveContract(contract)

    // Anchor STATUS_UPDATED event to Hypergraph
    let txHash: string
    try {
      txHash = await anchorEvent("STATUS_UPDATED", {
        contractId,
        previousStatus,
        newStatus: status,
        reason: reason || undefined,
      })
    } catch (error) {
      console.error("Failed to anchor status update event:", error)
      txHash = `MOCK-${Date.now()}`
    }

    // Add event to contract
    await addContractEvent(contractId, "STATUS_UPDATED", txHash, {
      previousStatus,
      newStatus: status,
      reason: reason || undefined,
    })

    return NextResponse.json({
      success: true,
      txHash,
      status: contract.status,
      previousStatus,
      message: "Contract status updated successfully",
    })
  } catch (error) {
    console.error("Error updating contract status:", error)
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Internal server error" },
      { status: 500 }
    )
  }
}

