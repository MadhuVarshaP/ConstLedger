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
  message?: string,
  userAddress?: string
): Promise<{ signature: string; message: string; address: string }> {
  const messageToSign = message || `Contract Hash: ${contractHash}`;

  // Try different signing methods that Stargazer might support
  const providerRequest = (
    provider as { request: (params: unknown) => Promise<string> }
  ).request;

  // Always get the active account from Stargazer to ensure it matches
  // Stargazer requires the address to match the currently active account
  let address: string;
  try {
    const accounts = await (
      provider as { request: (params: unknown) => Promise<string[]> }
    ).request({ method: "dag_accounts" });
    if (accounts && accounts.length > 0) {
      address = accounts[0];
    } else {
      throw new Error("No accounts found in Stargazer wallet");
    }
  } catch (error) {
    console.error("Failed to get accounts from Stargazer:", error);
    throw new Error(
      `Failed to get active account from Stargazer wallet: ${
        error instanceof Error ? error.message : "Unknown error"
      }`
    );
  }

  // Verify the address matches if one was provided
  if (userAddress && userAddress.toLowerCase() !== address.toLowerCase()) {
    console.warn(
      `Warning: Provided address (${userAddress}) does not match active Stargazer account (${address}). Using active account.`
    );
  }

  try {
    // Method 1: Try dag_signMessage with Stargazer format: [address, base64EncodedMessage]
    // According to Stargazer docs: dag_signMessage expects [userAddress, signatureRequestEncoded]
    const signatureRequest = {
      content: messageToSign,
      metadata: {
        contractHash: contractHash,
        timestamp: new Date().toISOString(),
      },
    };

    // Encode the signature request as Base64
    const signatureRequestEncoded =
      typeof window !== "undefined"
        ? window.btoa(JSON.stringify(signatureRequest))
        : Buffer.from(JSON.stringify(signatureRequest)).toString("base64");

    console.log("Signing message with Stargazer:", {
      address,
      message: messageToSign,
      contractHash,
    });

    const signature = await providerRequest({
      method: "dag_signMessage",
      params: [address, signatureRequestEncoded],
    });

    console.log("Message signed successfully with Stargazer");
    return {
      signature,
      message: messageToSign,
      address,
    };
  } catch (error) {
    console.error(
      "Failed to sign with dag_signMessage (base64 format):",
      error
    );
    // Method 2: Try with just the message (simpler format)
    try {
      console.log("Trying alternative signing method (plain message)...");
      const signature = await providerRequest({
        method: "dag_signMessage",
        params: [address, messageToSign],
      });
      console.log("Message signed successfully with plain message format");
      return { signature, message: messageToSign, address };
    } catch (error2) {
      console.error("Failed to sign with plain message format:", error2);
      // Method 3: Try personal_sign format (Ethereum-style)
      try {
        console.log("Trying personal_sign format...");
        const signature = await providerRequest({
          method: "personal_sign",
          params: [messageToSign, address],
        });
        console.log("Message signed successfully with personal_sign format");
        return { signature, message: messageToSign, address };
      } catch (error3) {
        console.error("All signing methods failed:", { error, error2, error3 });
        // If all methods fail, throw error with details
        throw new Error(
          `Stargazer wallet does not support message signing. Error: ${
            error instanceof Error ? error.message : "Unknown error"
          }`
        );
      }
    }
  }
}

/**
 * Send transaction directly via Stargazer wallet using dag_sendTransaction
 * This uses Stargazer's provider to sign and send the transaction on-chain
 * No backend private key needed - Stargazer handles signing and broadcasting
 */
export async function sendTransactionViaStargazer(
  provider: unknown,
  source: string,
  receiver: string,
  contractHash: string,
  amount: number = 0,
  fee: number = 0.000002
): Promise<string> {
  try {
    const providerRequest = (
      provider as { request: (params: unknown) => Promise<string> }
    ).request;

    // Construct transaction object according to Stargazer's format
    // Transaction format: { source, destination, amount: Number, fee?: Number }
    // Amount must be in lattice units (1 DAG = 1,000,000,000 lattice) as Number type
    const minAmount = amount > 0 ? amount : 0.00000001; // Minimum amount if zero

    // Convert DAG amount to lattice units (1 DAG = 1,000,000,000 lattice)
    const LATICE_UNITS_PER_DAG = 1000000000;
    const amountInLattice = Math.floor(minAmount * LATICE_UNITS_PER_DAG);

    // Convert fee to lattice units as well
    const feeInLattice = Math.floor(fee * LATICE_UNITS_PER_DAG);

    // Build transaction object matching the Transaction type format
    const transaction: {
      source: string;
      destination: string;
      amount: number;
      fee?: number;
    } = {
      source: source,
      destination: receiver,
      amount: amountInLattice, // Amount in lattice units as Number
      fee: feeInLattice, // Fee in lattice units as Number (optional)
    };

    // Add data field if contract hash is provided
    if (contractHash) {
      (transaction as Record<string, unknown>).data = contractHash;
    }

    console.log("Sending transaction via Stargazer:", transaction);

    // Send transaction via Stargazer - it handles signing and broadcasting
    const response = await providerRequest({
      method: "dag_sendTransaction",
      params: [transaction],
    });

    console.log("Transaction response:", response);

    if (!response) {
      throw new Error("No transaction hash returned from Stargazer");
    }

    console.log("Transaction sent successfully. Hash:", response);
    return response;
  } catch (error) {
    console.error("Failed to send transaction via Stargazer:", error);
    throw new Error(
      `Transaction failed: ${
        error instanceof Error ? error.message : "Unknown error"
      }`
    );
  }
}
