import { NextRequest, NextResponse } from "next/server"
import { createAndSendTransaction } from "@/lib/constellation-transaction"

/**
 * POST /api/transactions/anchor
 * Anchor contract hash using real Constellation Network transaction
 * 
 * Uses private key from environment to construct and sign real transactions
 * Transaction format follows Constellation Network specifications
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { source, destination, contractHash, network } = body

    // Validate required fields
    if (!source || !destination || !contractHash) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 })
    }

    // Get private key from environment
    const privateKey = process.env.CONSTELLATION_PRIVATE_KEY

    if (!privateKey) {
      return NextResponse.json(
        {
          error:
            "Server configuration error: CONSTELLATION_PRIVATE_KEY not found in environment variables.",
        },
        { status: 500 }
      )
    }

    const networkType = network === "integrationnet" ? "integrationnet" : "mainnet"

    console.log("Creating real transaction on Constellation Network...")
    console.log("Network:", networkType)
    console.log("Source:", source)
    console.log("Destination:", destination)
    console.log("Contract Hash:", contractHash)

    // Create and send real transaction
    const txHash = await createAndSendTransaction(
      {
        source,
        destination,
        amount: 0, // No DAG transfer, just data anchoring
        fee: 0, // Minimal fee for data transaction
        data: contractHash, // Contract hash in transaction data field
      },
      privateKey,
      networkType
    )

    console.log("Transaction sent successfully. Hash:", txHash)

    return NextResponse.json({
      success: true,
      txHash,
      message: "Contract hash anchored successfully to Constellation Network",
      network: networkType,
      blockExplorer: getBlockExplorerUrl(networkType, txHash),
    })
  } catch (error) {
    console.error("Error anchoring transaction:", error)
    return NextResponse.json(
      {
        error: error instanceof Error ? error.message : "Internal server error",
        details: error instanceof Error ? error.stack : undefined,
      },
      { status: 500 }
    )
  }
}

/**
 * Get block explorer URL for transaction verification
 */
function getBlockExplorerUrl(
  network: "integrationnet" | "mainnet",
  txHash: string
): string {
  if (network === "integrationnet") {
    return `https://integrationnet.dagexplorer.io/transaction/${txHash}`
  } else {
    return `https://dagexplorer.io/transaction/${txHash}`
  }
}

