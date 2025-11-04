import { NextRequest, NextResponse } from "next/server"
import { getContractById, saveContract, addContractEvent } from "@/lib/database"
import { verifySignature } from "@/lib/crypto"
import { anchorEvent } from "@/lib/hypergraph"

/**
 * POST /api/contracts/:contractId/sign
 * Sign a contract with signature verification
 */
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ contractId: string }> }
) {
  try {
    const { contractId } = await params
    const body = await request.json()

    const { signerAddress, signature, message } = body

    // Validate required fields
    if (!signerAddress || !signature || !message) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 })
    }

    // Get contract
    const contract = await getContractById(contractId)
    if (!contract) {
      return NextResponse.json({ error: "Contract not found" }, { status: 404 })
    }

    // Verify signer is a party to the contract
    const isPartyA = signerAddress.toLowerCase() === contract.parties.partyA.toLowerCase()
    const isPartyB = signerAddress.toLowerCase() === contract.parties.partyB.toLowerCase()

    if (!isPartyA && !isPartyB) {
      return NextResponse.json(
        { error: "Signer address is not a party to this contract" },
        { status: 403 }
      )
    }

    // Check if already signed
    const alreadySigned = contract.signatures.some(
      (sig) => sig.signerAddress.toLowerCase() === signerAddress.toLowerCase()
    )

    if (alreadySigned) {
      return NextResponse.json({ error: "Address has already signed this contract" }, { status: 400 })
    }

    // Verify signature
    const isValidSignature = await verifySignature(message, signature, signerAddress)

    if (!isValidSignature) {
      return NextResponse.json({ error: "Invalid signature" }, { status: 400 })
    }

    // Add signature to contract
    const newSignature = {
      signerAddress,
      signature,
      timestamp: new Date().toISOString(),
      signedAt: new Date().toISOString(),
    }

    contract.signatures.push(newSignature)

    // Update status if both parties have signed
    if (contract.signatures.length >= 2) {
      contract.status = "ACTIVE"
    }

    contract.updatedAt = new Date().toISOString()

    // Save contract
    await saveContract(contract)

    // Anchor SIGNATURE_ADDED event to Hypergraph
    let txHash: string
    try {
      txHash = await anchorEvent("SIGNATURE_ADDED", {
        contractId,
        signerAddress,
        signatureCount: contract.signatures.length,
        newStatus: contract.status,
      })
    } catch (error) {
      console.error("Failed to anchor signature event:", error)
      txHash = `MOCK-${Date.now()}`
    }

    // Add event to contract
    await addContractEvent(contractId, "SIGNATURE_ADDED", txHash, {
      signerAddress,
      signatureCount: contract.signatures.length,
      newStatus: contract.status,
    })

    return NextResponse.json({
      success: true,
      txHash,
      signatureCount: contract.signatures.length,
      status: contract.status,
      message: "Contract signed successfully",
    })
  } catch (error) {
    console.error("Error signing contract:", error)
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Internal server error" },
      { status: 500 }
    )
  }
}

