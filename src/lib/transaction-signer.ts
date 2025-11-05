/**
 * Transaction Signing Helper
 * Uses Stargazer for wallet connection and backend API for transaction construction
 * 
 * Flow:
 * 1. Stargazer: Wallet connection & signature of contract hash (metadata) - optional
 * 2. Backend API: Constructs and sends real transaction using constellation-transaction.ts
 */

/**
 * Sign contract hash metadata using Stargazer wallet
 * This creates a signature that proves the user approved the contract hash
 * Note: Stargazer may not support message signing, so this is optional
 */
export async function signContractHashWithStargazer(
  provider: unknown,
  contractHash: string,
  message?: string
): Promise<{ signature: string; message: string }> {
  const messageToSign = message || `Contract Hash: ${contractHash}`
  
  // Try different signing methods that Stargazer might support
  const providerRequest = (provider as { request: (params: unknown) => Promise<string> }).request
  
  try {
    // Method 1: Try dag_signMessage with proper format
    const signature = await providerRequest({
      method: "dag_signMessage",
      params: {
        message: messageToSign,
      },
    })

    return {
      signature,
      message: messageToSign,
    }
  } catch (error) {
    // Method 2: Try with array params
    try {
      const signature = await providerRequest({
        method: "dag_signMessage",
        params: [messageToSign],
      })
      return { signature, message: messageToSign }
    } catch {
      // Method 3: Try personal_sign format
      try {
        const accounts = await (provider as { request: (params: unknown) => Promise<string[]> }).request({ method: "dag_accounts" })
        if (accounts && accounts.length > 0) {
          const signature = await providerRequest({
            method: "personal_sign",
            params: [messageToSign, accounts[0]],
          })
          return { signature, message: messageToSign }
        }
      } catch {
        // If all methods fail, throw error
        throw new Error(
          `Stargazer wallet does not support message signing. Error: ${error instanceof Error ? error.message : "Unknown error"}`
        )
      }
    }
  }
  
  throw new Error("Failed to sign message with Stargazer")
}

/**
 * Send transaction directly via Stargazer wallet using dag_sendTransaction
 * This uses Stargazer's provider to sign and send the transaction on-chain
 * No backend private key needed - Stargazer handles signing and broadcasting
 */
export async function sendTransactionViaStargazer(
  provider: unknown,
  receiver: string,
  contractHash: string,
  amount: number = 0,
  fee: number = 0.000002,
  metadata?: Record<string, unknown>
): Promise<string> {
  try {
    const providerRequest = (provider as { request: (params: unknown) => Promise<{ hash: string }> }).request

    // Construct transaction object according to Stargazer's format
    const transaction = {
      receiver: receiver,
      amount: amount,
      fee: fee,
      data: {
        type: "ContractAnchor",
        contractHash: contractHash,
        ...(metadata ? { metadata } : {}),
      },
    }

    console.log("Sending transaction via Stargazer:", transaction)

    // Send transaction via Stargazer - it handles signing and broadcasting
    const response = await providerRequest({
      method: "dag_sendTransaction",
      params: [transaction],
    })

    if (!response || !response.hash) {
      throw new Error("No transaction hash returned from Stargazer")
    }

    console.log("Transaction sent successfully. Hash:", response.hash)
    return response.hash
  } catch (error) {
    console.error("Failed to send transaction via Stargazer:", error)
    throw new Error(
      `Transaction failed: ${error instanceof Error ? error.message : "Unknown error"}`
    )
  }
}
