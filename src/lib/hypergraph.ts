/**
 * Hypergraph Anchoring Helper
 * Anchors events to Constellation Hypergraph L1
 * 
 * Network Architecture:
 * - DAG L1 receives transactions via POST /transactions
 * - Global L0 finalizes state
 * - Pending transactions can be queried via GET /transactions/:hash
 * - Address lastRef can be queried for address validation
 */

const INTEGRATIONNET_L1_URL = "https://l1-lb-integrationnet.constellationnetwork.io"
const MAINNET_L1_URL = "https://l1-lb-mainnet.constellationnetwork.io"

export interface AnchorEventPayload {
  eventType: string
  [key: string]: unknown
}

export interface AnchorResponse {
  hash: string
  [key: string]: unknown
}

export interface TransactionStatus {
  hash: string
  status: "pending" | "confirmed" | "failed"
  [key: string]: unknown
}

export interface AddressLastRef {
  address: string
  lastRef: string
  [key: string]: unknown
}

/**
 * Anchor an event to Hypergraph
 * @param eventType - Type of event (e.g., "CONTRACT_CREATED", "SIGNATURE_ADDED", "STATUS_UPDATED")
 * @param payload - Event payload data
 * @param network - Network to use ("integrationnet" or "mainnet")
 * @returns Transaction hash from Hypergraph
 */
export async function anchorEvent(
  eventType: string,
  payload: Record<string, unknown>,
  network: "integrationnet" | "mainnet" = "integrationnet"
): Promise<string> {
  const baseUrl = network === "integrationnet" ? INTEGRATIONNET_L1_URL : MAINNET_L1_URL

  const txPayload: AnchorEventPayload = {
    eventType,
    ...payload,
    timestamp: new Date().toISOString(),
  }

  try {
    // Use dynamic import for axios to avoid SSR issues
    const axios = (await import("axios")).default

    const response = await axios.post<AnchorResponse>(
      `${baseUrl}/transactions`,
      {
        edge: {
          data: txPayload,
        },
      },
      {
        headers: {
          "Content-Type": "application/json",
        },
      }
    )

    if (!response.data?.hash) {
      throw new Error("No hash returned from Hypergraph")
    }

    return response.data.hash
  } catch (error) {
    console.error("Failed to anchor event to Hypergraph:", error)
    throw new Error(`Hypergraph anchoring failed: ${error instanceof Error ? error.message : "Unknown error"}`)
  }
}

/**
 * Query transaction status by hash
 * @param txHash - Transaction hash to query
 * @param network - Network to use ("integrationnet" or "mainnet")
 * @returns Transaction status information
 */
export async function getTransactionStatus(
  txHash: string,
  network: "integrationnet" | "mainnet" = "integrationnet"
): Promise<TransactionStatus> {
  const baseUrl = network === "integrationnet" ? INTEGRATIONNET_L1_URL : MAINNET_L1_URL

  try {
    const axios = (await import("axios")).default

    const response = await axios.get<TransactionStatus>(`${baseUrl}/transactions/${txHash}`, {
      headers: {
        "Content-Type": "application/json",
      },
    })

    return response.data
  } catch (error) {
    console.error("Failed to query transaction status:", error)
    throw new Error(
      `Failed to query transaction: ${error instanceof Error ? error.message : "Unknown error"}`
    )
  }
}

/**
 * Get last reference for an address
 * @param address - Constellation address to query
 * @param network - Network to use ("integrationnet" or "mainnet")
 * @returns Address lastRef information
 */
export async function getAddressLastRef(
  address: string,
  network: "integrationnet" | "mainnet" = "integrationnet"
): Promise<AddressLastRef> {
  const baseUrl = network === "integrationnet" ? INTEGRATIONNET_L1_URL : MAINNET_L1_URL

  try {
    const axios = (await import("axios")).default

    // Note: Adjust the endpoint path based on actual API documentation
    // Common patterns: /address/:address/lastRef or /addresses/:address/lastRef
    const response = await axios.get<AddressLastRef>(`${baseUrl}/address/${address}/lastRef`, {
      headers: {
        "Content-Type": "application/json",
      },
    })

    return response.data
  } catch (error) {
    console.error("Failed to query address lastRef:", error)
    throw new Error(
      `Failed to query address lastRef: ${error instanceof Error ? error.message : "Unknown error"}`
    )
  }
}

/**
 * Wait for transaction confirmation
 * @param txHash - Transaction hash to wait for
 * @param network - Network to use
 * @param maxWaitTime - Maximum time to wait in milliseconds (default: 30000)
 * @param pollInterval - Polling interval in milliseconds (default: 2000)
 * @returns Transaction status when confirmed
 */
export async function waitForTransactionConfirmation(
  txHash: string,
  network: "integrationnet" | "mainnet" = "integrationnet",
  maxWaitTime: number = 30000,
  pollInterval: number = 2000
): Promise<TransactionStatus> {
  const startTime = Date.now()

  while (Date.now() - startTime < maxWaitTime) {
    try {
      const status = await getTransactionStatus(txHash, network)
      
      // Check if transaction is confirmed (adjust based on actual API response structure)
      if (status.status === "confirmed") {
        return status
      }

      if (status.status === "failed") {
        throw new Error("Transaction failed")
      }

      // Wait before polling again
      await new Promise((resolve) => setTimeout(resolve, pollInterval))
    } catch (error) {
      // If transaction not found yet, continue polling
      if (error instanceof Error && error.message.includes("404")) {
        await new Promise((resolve) => setTimeout(resolve, pollInterval))
        continue
      }
      throw error
    }
  }

  throw new Error("Transaction confirmation timeout")
}

