/**
 * Contract Hash Generation Utility
 * Generates deterministic SHA-256 hash from contract data
 */

/**
 * Generate contract hash from contract data
 * @param contractData - Contract data object
 * @returns SHA-256 hash as hex string
 */
export async function generateContractHash(contractData: Record<string, unknown>): Promise<string> {
  // Sort keys to ensure deterministic hash
  const sortedData = Object.keys(contractData)
    .sort()
    .reduce((acc, key) => {
      acc[key] = contractData[key]
      return acc
    }, {} as Record<string, unknown>)

  // Convert to JSON string
  const jsonString = JSON.stringify(sortedData)

  // Generate SHA-256 hash
  const encoder = new TextEncoder()
  const data = encoder.encode(jsonString)
  const hashBuffer = await crypto.subtle.digest("SHA-256", data)
  
  // Convert to hex string
  const hashArray = Array.from(new Uint8Array(hashBuffer))
  const hashHex = hashArray.map((b) => b.toString(16).padStart(2, "0")).join("")

  return hashHex
}

/**
 * Create contract data object from form fields
 */
export interface ContractData {
  creator: string
  partner: string
  title: string
  description?: string
  startDate: string
  endDate?: string
  terms?: string
  deliverables?: string[]
  paymentTerms?: string
  pdfHash?: string
  [key: string]: unknown // Allow index signature for Record<string, unknown>
}

export function createContractDataObject(
  creator: string,
  partner: string,
  title: string,
  effectiveDate: string,
  deliverables: string[],
  paymentTerms?: string,
  pdfHash?: string
): ContractData {
  return {
    creator,
    partner,
    title,
    startDate: effectiveDate,
    deliverables: deliverables.filter((d) => d.trim() !== ""),
    paymentTerms,
    pdfHash,
  }
}

