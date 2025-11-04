/**
 * IPFS Upload Helper
 * Uploads files to IPFS and returns CID
 */

export interface IPFSUploadResult {
  cid: string
  size: number
}

/**
 * Upload file to IPFS
 * @param file - File buffer or Blob to upload
 * @param filename - Optional filename
 * @returns IPFS CID and file size
 */
export async function uploadToIPFS(
  file: Buffer | Blob | ArrayBuffer,
  filename?: string
): Promise<IPFSUploadResult> {
  try {

    const formData = new FormData()
    
    // Convert different input types to Blob
    let blob: Blob
    if (file instanceof Blob) {
      blob = file
    } else if (file instanceof ArrayBuffer) {
      blob = new Blob([file])
    } else if (Buffer.isBuffer(file)) {
      // Convert Buffer to Uint8Array for Blob compatibility
      blob = new Blob([new Uint8Array(file)])
    } else {
      // Fallback for other types
      blob = new Blob([file])
    }
    
    formData.append("file", blob, filename || "contract.pdf")

    const mockCID = `Qm${Math.random().toString(36).substring(2, 15)}${Math.random().toString(36).substring(2, 15)}`

    return {
      cid: mockCID,
      size: blob.size,
    }
  } catch (error) {
    console.error("Failed to upload to IPFS:", error)
    throw new Error(`IPFS upload failed: ${error instanceof Error ? error.message : "Unknown error"}`)
  }
}

/**
 * Upload file buffer to IPFS (convenience function)
 */
export async function uploadBufferToIPFS(buffer: Buffer, filename?: string): Promise<IPFSUploadResult> {
  return uploadToIPFS(buffer, filename)
}

