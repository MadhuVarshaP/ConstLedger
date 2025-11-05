/**
 * Constellation Transaction Construction
 * Manually constructs transactions according to Constellation Network specs
 * Based on: https://docs.constellationnetwork.io/network-apis/integration-guides/transaction-signing
 */

import crypto from "crypto"

const INTEGRATIONNET_L1_URL = "https://l1-lb-integrationnet.constellationnetwork.io"
const MAINNET_L1_URL = "https://l1-lb-mainnet.constellationnetwork.io"

export interface TransactionParams {
  source: string
  destination: string
  amount: number
  fee: number
  data?: string
  parent?: { hash: string; ordinal: number }
  salt?: string
}

/**
 * Get L1 endpoint URL
 */
function getL1Url(network: "integrationnet" | "mainnet"): string {
  return network === "integrationnet" ? INTEGRATIONNET_L1_URL : MAINNET_L1_URL
}

/**
 * Get last reference for an address
 */
export async function getAddressLastRef(
  address: string,
  network: "integrationnet" | "mainnet" = "integrationnet"
): Promise<{ hash: string; ordinal: number }> {
  try {
    const axios = (await import("axios")).default
    const baseUrl = getL1Url(network)

    const response = await axios.get(`${baseUrl}/address/${address}/lastRef`, {
      headers: { "Content-Type": "application/json" },
    })

    const lastRef = response.data
    if (typeof lastRef === "string") {
      const [hash, ordinal] = lastRef.split(":")
      return { hash: hash || "", ordinal: parseInt(ordinal || "0", 10) }
    }
    return {
      hash: lastRef?.hash || lastRef?.lastRef || "",
      ordinal: lastRef?.ordinal || 0,
    }
  } catch (error) {
    console.warn("Failed to get last reference, using empty:", error)
    return { hash: "", ordinal: 0 }
  }
}

/**
 * Derive public key from private key using secp256k1
 */
async function getPublicKeyFromPrivateKey(privateKeyHex: string): Promise<string> {
  try {
    const secp256k1 = await import("secp256k1")
    
    // Remove 0x prefix if present
    const cleanKey = privateKeyHex.startsWith("0x") ? privateKeyHex.slice(2) : privateKeyHex
    const privateKey = Buffer.from(cleanKey, "hex")

    // Get public key (uncompressed, 65 bytes with 04 prefix)
    const publicKey = secp256k1.publicKeyCreate(privateKey, false) // false = uncompressed
    return Buffer.from(publicKey).toString("hex")
  } catch {
    // Fallback: use crypto ECDH
    const cleanKey = privateKeyHex.startsWith("0x") ? privateKeyHex.slice(2) : privateKeyHex
    const privateKey = Buffer.from(cleanKey, "hex")
    const ecdh = crypto.createECDH("secp256k1")
    ecdh.setPrivateKey(privateKey)
    const publicKey = ecdh.getPublicKey("hex", "uncompressed")
    return publicKey
  }
}

/**
 * Sign transaction using ECDSA secp256k1
 * Per Constellation spec: SHA-512 hash of transaction hash, then ECDSA sign
 */
async function signTransaction(transactionHash: Buffer, privateKeyHex: string): Promise<string> {
  try {
    const secp256k1 = await import("secp256k1")
    
    const cleanKey = privateKeyHex.startsWith("0x") ? privateKeyHex.slice(2) : privateKeyHex
    const privateKey = Buffer.from(cleanKey, "hex")

    // Compute SHA-512 hash of transaction hash (per Constellation spec)
    const sha512Hash = crypto.createHash("sha512").update(transactionHash).digest()

    // Sign using secp256k1
    const signatureObj = secp256k1.ecdsaSign(sha512Hash, privateKey)
    
    // Convert to hex format
    const signature = Buffer.from(signatureObj.signature).toString("hex")
    return signature
  } catch (error) {
    // Fallback: use crypto signing
    console.warn("Using crypto fallback for signing:", error)
    const cleanKey = privateKeyHex.startsWith("0x") ? privateKeyHex.slice(2) : privateKeyHex
    const privateKey = Buffer.from(cleanKey, "hex")

    const sha512Hash = crypto.createHash("sha512").update(transactionHash).digest()

    const sign = crypto.createSign("SHA256")
    sign.update(sha512Hash)
    sign.end()
    const signature = sign.sign({ key: privateKey, dsaEncoding: "der" }, "hex")
    return signature
  }
}

/**
 * Create and send transaction to Constellation Network
 * Uses manual transaction construction per Constellation docs
 */
export async function createAndSendTransaction(
  params: TransactionParams,
  privateKey: string,
  network: "integrationnet" | "mainnet" = "integrationnet"
): Promise<string> {
  try {
    const axios = (await import("axios")).default
    const baseUrl = getL1Url(network)

    // Get last reference if not provided
    const parent = params.parent || (await getAddressLastRef(params.source, network))

    // Create transaction value object
    const transactionValue = {
      source: params.source,
      destination: params.destination,
      amount: params.amount,
      fee: params.fee,
      parent: parent.hash ? { hash: parent.hash, ordinal: parent.ordinal } : undefined,
      salt: params.salt || Math.floor(Math.random() * 1000000).toString(),
      ...(params.data ? { data: params.data } : {}),
    }

    // Normalize transaction (remove undefined/null values, sort keys)
    const normalized = Object.keys(transactionValue)
      .sort()
      .reduce((acc, key) => {
        const value = transactionValue[key as keyof typeof transactionValue]
        if (value !== undefined && value !== null) {
          acc[key] = value
        }
        return acc
      }, {} as Record<string, unknown>)

    // Serialize using Brotli compression (for non-DAG transactions with data)
    // For DAG transactions, we'd use Kryo, but for data transactions, Brotli is used
    let serializedData: Buffer
    try {
      // Use brotli compression
      // Dynamic require for server-side only
      const brotli = await import("brotli").then((m) => m.default || m)
      const jsonString = JSON.stringify(normalized)
      const utf8Bytes = Buffer.from(jsonString, "utf-8")
      const compressed = (brotli as { compress: (input: Buffer, options?: { quality?: number }) => Uint8Array }).compress(
        utf8Bytes,
        { quality: 2 }
      )
      serializedData = Buffer.from(compressed)
    } catch (error) {
      // Fallback: use JSON without compression (may not work, but worth trying)
      console.warn("Brotli compression not available, using JSON string:", error)
      serializedData = Buffer.from(JSON.stringify(normalized), "utf-8")
    }

    // Compute SHA-256 hash
    const transactionHash = crypto.createHash("sha256").update(serializedData).digest()

    // Sign the transaction and get public key
    const [signature, publicKey] = await Promise.all([
      signTransaction(transactionHash, privateKey),
      getPublicKeyFromPrivateKey(privateKey),
    ])

    // Create transaction in Constellation format
    const transaction = {
      value: normalized,
      proofs: [
        {
          id: publicKey,
          signature: signature,
        },
      ],
    }

    // Send to Hypergraph
    const response = await axios.post(
      `${baseUrl}/transactions`,
      transaction,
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
    console.error("Failed to create and send transaction:", error)
    throw new Error(
      `Transaction failed: ${error instanceof Error ? error.message : "Unknown error"}`
    )
  }
}

