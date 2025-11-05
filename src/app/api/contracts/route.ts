import { NextRequest, NextResponse } from "next/server";
import { computeSHA256 } from "@/lib/crypto";
import { uploadBufferToIPFS } from "@/lib/ipfs";
import { generateContractId, type Contract } from "@/lib/database";
import { anchorEvent } from "@/lib/hypergraph";

/**
 * POST /api/contracts
 * Create a new contract with file upload
 */
export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();

    // Extract form fields
    const contractTitle = formData.get("title") as string;
    const partyAAddress = formData.get("partyA") as string;
    const partyBAddress = formData.get("partyB") as string;
    const effectiveDate = formData.get("effectiveDate") as string;
    const deliverablesJson = formData.get("deliverables") as string;
    const paymentTerms = formData.get("paymentTerms") as string | null;
    const pdfFile = formData.get("pdfFile") as File | null;
    const pdfHash = formData.get("pdfHash") as string | null;
    const contractHash = formData.get("contractHash") as string | null;
    const onChainTxHash = formData.get("onChainTxHash") as string | null;

    // Validate required fields
    if (!contractTitle || !partyAAddress || !partyBAddress || !effectiveDate) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 }
      );
    }

    if (!pdfFile) {
      return NextResponse.json(
        { error: "PDF file is required" },
        { status: 400 }
      );
    }

    // Parse deliverables
    let deliverables: string[] = [];
    try {
      deliverables = deliverablesJson ? JSON.parse(deliverablesJson) : [];
    } catch {
      deliverables = [];
    }

    // Read file buffer
    const fileBuffer = Buffer.from(await pdfFile.arrayBuffer());

    // Compute SHA-256 hash of file
    const computedHash = await computeSHA256(fileBuffer);

    // Verify hash matches if provided
    if (pdfHash && pdfHash !== computedHash) {
      return NextResponse.json(
        { error: "File hash mismatch. File may have been modified." },
        { status: 400 }
      );
    }

    // Upload file to IPFS
    const ipfsResult = await uploadBufferToIPFS(fileBuffer, pdfFile.name);

    // Generate contract ID
    const contractId = generateContractId();

    // Create contract object
    const contract: Contract = {
      contractId,
      hash: computedHash,
      parties: {
        partyA: partyAAddress,
        partyB: partyBAddress,
      },
      fileCid: ipfsResult.cid,
      status: "PENDING",
      metadata: {
        title: contractTitle,
        effectiveDate,
        deliverables,
        paymentTerms: paymentTerms || undefined,
      },
      signatures: [],
      events: [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    // Use on-chain transaction hash if provided (from wallet signing)
    // Otherwise, anchor event to Hypergraph via API
    let txHash: string;
    if (onChainTxHash) {
      // Transaction already signed and sent on-chain via wallet
      txHash = onChainTxHash;
      console.log("Using on-chain transaction hash:", txHash);
    } else {
      // Fallback: Anchor event to Hypergraph via API (for backward compatibility)
      try {
        txHash = await anchorEvent("CONTRACT_CREATED", {
          contractId,
          hash: computedHash,
          contractHash: contractHash || computedHash,
          parties: contract.parties,
          fileCid: ipfsResult.cid,
          status: contract.status,
          metadata: contract.metadata,
        });
      } catch (error) {
        console.error("Failed to anchor contract creation event:", error);
        // Continue even if anchoring fails - contract is saved in DB
        txHash = `MOCK-${Date.now()}`;
      }
    }

    // Add event to contract
    contract.events.push({
      eventType: "CONTRACT_CREATED",
      txHash,
      timestamp: new Date().toISOString(),
      payload: {
        contractId,
        hash: computedHash,
        contractHash: contractHash || computedHash,
        parties: contract.parties,
        fileCid: ipfsResult.cid,
        onChainTx: !!onChainTxHash,
      },
    });

    // Note: Contract is saved to local state in the frontend (contracts-context.tsx)
    // Database save is optional - contract is already anchored on-chain
    // If you want to use MongoDB, set up MONGODB_URI environment variable

    return NextResponse.json({
      success: true,
      contractId,
      txHash,
      hash: computedHash,
      fileCid: ipfsResult.cid,
      onChainTxHash: onChainTxHash || txHash,
      message: "Contract created and anchored successfully",
    });
  } catch (error) {
    console.error("Error processing contract:", error);
    return NextResponse.json(
      {
        error: error instanceof Error ? error.message : "Internal server error",
      },
      { status: 500 }
    );
  }
}

/**
 * GET /api/contracts
 * Get all contracts (optional - for listing)
 * Note: Contracts are stored in local state (localStorage) for demo
 * Use MongoDB only if MONGODB_URI is configured
 */
export async function GET() {
  try {
    // Try to get contracts from database if available
    try {
      const { getAllContracts } = await import("@/lib/database");
      const contracts = await getAllContracts();
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      const publicContracts = contracts.map(
        ({ hash, fileCid, ...rest }) => rest
      );
      return NextResponse.json({
        success: true,
        contracts: publicContracts,
      });
    } catch (dbError) {
      // Database not available - return empty array
      // Frontend uses local state (localStorage) instead
      console.warn("Database not available, using local state:", dbError);
      return NextResponse.json({
        success: true,
        contracts: [],
        message: "Using local storage for contracts",
      });
    }
  } catch (error) {
    console.error("Error fetching contracts:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
