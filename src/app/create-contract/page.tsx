"use client"

import { useState, useRef } from "react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Dispatch, SetStateAction } from "react"
import type { PageType } from "@/app/page"
import { useWallet } from "@/contexts/wallet-context"
import { X, Upload, FileText, CheckCircle2 } from "lucide-react"
import { generateContractHash, createContractDataObject } from "@/lib/contract-hash"
import { getNetworkConfig } from "@/lib/constellation-config"

interface CreateContractProps {
  onNavigate: Dispatch<SetStateAction<PageType>>
}

export default function CreateContract({ onNavigate }: CreateContractProps) {
  const walletData = useWallet()
  const { account, formatAddress, isConnected, signAndSendTransaction, chainId } = walletData
  const [contractTitle, setContractTitle] = useState("")
  const [partyBAddress, setPartyBAddress] = useState("")
  const [effectiveDate, setEffectiveDate] = useState("")
  const [deliverables, setDeliverables] = useState<string[]>([""])
  const [paymentTerms, setPaymentTerms] = useState("")
  const [pdfFile, setPdfFile] = useState<File | null>(null)
  const [pdfHash, setPdfHash] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [showModal, setShowModal] = useState(false)
  const [txHash, setTxHash] = useState<string | null>(null)
  const [blockExplorerUrl, setBlockExplorerUrl] = useState<string | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  // Debug logging
  console.log("CreateContract - Full wallet data:", walletData)
  console.log("CreateContract - account:", account)
  console.log("CreateContract - formatAddress:", formatAddress)
  console.log("CreateContract - isConnected:", isConnected)
  const addDeliverable = () => {
    setDeliverables([...deliverables, ""])
  }

  const removeDeliverable = (index: number) => {
    if (deliverables.length > 1) {
      setDeliverables(deliverables.filter((_, i) => i !== index))
    }
  }

  const updateDeliverable = (index: number, value: string) => {
    const newDeliverables = [...deliverables]
    newDeliverables[index] = value
    setDeliverables(newDeliverables)
  }

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return

    // Validate PDF
    if (file.type !== "application/pdf") {
      alert("Please upload a PDF file")
      return
    }

    setPdfFile(file)

    // Compute SHA-256 hash
    try {
      const arrayBuffer = await file.arrayBuffer()
      const hashBuffer = await crypto.subtle.digest("SHA-256", arrayBuffer)
      const hashArray = Array.from(new Uint8Array(hashBuffer))
      const hashHex = hashArray.map((b) => b.toString(16).padStart(2, "0")).join("")
      setPdfHash(hashHex)
    } catch (error) {
      console.error("Error computing hash:", error)
      alert("Failed to compute file hash")
    }
  }

  const handleSubmit = async () => {
    if (!contractTitle || !partyBAddress || !effectiveDate || !account) {
      alert("Please fill in all required fields")
      return
    }

    if (!pdfFile || !pdfHash) {
      alert("Please upload a PDF file")
      return
    }

    if (!isConnected || !signAndSendTransaction) {
      alert("Please connect your wallet to sign and submit the contract")
      return
    }

    setIsSubmitting(true)

    try {
      // Step 1: Create contract data object
      const contractData = createContractDataObject(
        account,
        partyBAddress,
        contractTitle,
        effectiveDate,
        deliverables.filter((d) => d.trim() !== ""),
        paymentTerms || undefined,
        pdfHash
      )

      // Step 2: Generate contract hash
      const contractHash = await generateContractHash(contractData)
      console.log("Contract Hash:", contractHash)

      // Step 3: Sign and send transaction on-chain using Stargazer wallet
      let onChainTxHash: string
      let blockExplorerUrl: string | null = null
      try {
        onChainTxHash = await signAndSendTransaction({
          recipient: partyBAddress,
          amount: 0, // No DAG transfer, just data anchoring
          data: contractHash,
        })
        console.log("On-chain Transaction Hash:", onChainTxHash)
        
        // Generate block explorer URL based on network
        const networkConfig = getNetworkConfig(chainId)
        if (networkConfig && onChainTxHash) {
          blockExplorerUrl = `${networkConfig.blockExplorerUrl}/transaction/${onChainTxHash}`
        }
      } catch (error) {
        console.error("Failed to send transaction on-chain:", error)
        throw new Error(
          `Failed to anchor contract on-chain: ${error instanceof Error ? error.message : "Unknown error"}`
        )
      }

      // Step 4: Send contract data to backend API (with file upload)
      const formData = new FormData()
      formData.append("title", contractTitle)
      formData.append("partyA", account)
      formData.append("partyB", partyBAddress)
      formData.append("effectiveDate", effectiveDate)
      formData.append("deliverables", JSON.stringify(deliverables.filter((d) => d.trim() !== "")))
      if (paymentTerms) {
        formData.append("paymentTerms", paymentTerms)
      }
      formData.append("pdfFile", pdfFile)
      formData.append("pdfHash", pdfHash)
      formData.append("contractHash", contractHash)
      formData.append("onChainTxHash", onChainTxHash)

      const response = await fetch("/api/contracts", {
        method: "POST",
        body: formData,
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || "Failed to submit contract")
      }

      // Contract saved successfully - use the transaction hash from Stargazer (on-chain transaction)
      setTxHash(onChainTxHash)
      setBlockExplorerUrl(blockExplorerUrl)
      setShowModal(true)
    } catch (error) {
      console.error("Error submitting contract:", error)
      alert(
        `Failed to submit contract: ${error instanceof Error ? error.message : "Unknown error"}`
      )
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="p-8 space-y-8">
      <header>
        <h2 className="text-3xl font-bold text-foreground">Create Contract</h2>
        <p className="text-sm text-muted-foreground mt-2">Fill in the contract details and upload the PDF document</p>
      </header>

      <Card className="p-8 space-y-6 gap-0">
        <h3 className="text-lg font-semibold text-foreground">Contract Information</h3>

        <div className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-foreground mb-2">
              Contract Title <span className="text-destructive">*</span>
            </label>
            <Input
              placeholder="e.g., 6-Month Content Subscription Agreement"
              value={contractTitle}
              onChange={(e) => setContractTitle(e.target.value)}
            />
          </div>

          <div className="grid grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-foreground mb-2">
                Party A (Creator Address) <span className="text-destructive">*</span>
              </label>
              <Input
                value={account || ""}
                readOnly={!!account}
                onChange={() => {}} 
                className="bg-muted/50 font-mono cursor-text select-all"
                placeholder={formatAddress ? formatAddress : (isConnected ? "Loading address..." : "Connect wallet to auto-fill")}
              /> 
              {!isConnected && (
                <p className="text-xs text-muted-foreground mt-1">
                  Please connect your wallet in the sidebar
                </p>
              )}
          </div>
          <div>
              <label className="block text-sm font-medium text-foreground mb-2">
                Party B (Partner Address) <span className="text-destructive">*</span>
              </label>
              <Input
                placeholder="address here..."
                value={partyBAddress}
                onChange={(e) => setPartyBAddress(e.target.value)}
                className="font-mono"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-foreground mb-2">
              Effective Date <span className="text-destructive">*</span>
            </label>
            <Input
              type="date"
              value={effectiveDate}
              onChange={(e) => setEffectiveDate(e.target.value)}
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="block text-sm font-medium text-foreground">
                Deliverables List <span className="text-destructive">*</span>
              </label>
              <Button type="button" size="sm" variant="outline" onClick={addDeliverable}>
                Add Deliverable
              </Button>
            </div>
            <div className="space-y-2">
              {deliverables.map((deliverable, index) => (
                <div key={index} className="flex gap-2">
                  <Input
                    placeholder={`Deliverable ${index + 1}`}
                    value={deliverable}
                    onChange={(e) => updateDeliverable(index, e.target.value)}
                  />
                  {deliverables.length > 1 && (
                    <Button
                      type="button"
                      size="sm"
                      variant="ghost"
                      onClick={() => removeDeliverable(index)}
                      className="px-2"
                    >
                      <X className="w-4 h-4" />
                    </Button>
                  )}
                </div>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-foreground mb-2">Payment Terms (Optional)</label>
            <Textarea
              placeholder="Describe payment terms, milestones, amounts, etc."
              value={paymentTerms}
              onChange={(e) => setPaymentTerms(e.target.value)}
              rows={4}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-foreground mb-2">
              Contract PDF <span className="text-destructive">*</span>
            </label>
            <div className="space-y-2">
              <input
                ref={fileInputRef}
                type="file"
                accept=".pdf"
                onChange={handleFileUpload}
                className="hidden"
              />
              <Button
                type="button"
                variant="outline"
                onClick={() => fileInputRef.current?.click()}
                className="w-full"
              >
                <Upload className="w-4 h-4 mr-2" />
                {pdfFile ? pdfFile.name : "Upload PDF Document"}
              </Button>
              {pdfFile && (
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <FileText className="w-4 h-4" />
                  <span>{pdfFile.name}</span>
                  <span className="text-xs">({(pdfFile.size / 1024).toFixed(2)} KB)</span>
                </div>
              )}
              {pdfHash && (
                <div className="p-3 rounded-lg bg-muted/50 border border-border">
                  <p className="text-xs font-semibold text-muted-foreground mb-1">SHA-256 Hash:</p>
                  <p className="text-xs font-mono text-foreground break-all">{pdfHash}</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </Card>

      {/* Contract Summary Preview */}
      {(contractTitle || partyBAddress || effectiveDate || deliverables.some((d) => d) || pdfHash) && (
        <Card className="p-8 space-y-6 gap-0">
          <h3 className="text-lg font-semibold text-foreground">Contract Summary Preview</h3>
          <div className="space-y-4 text-sm">
            {contractTitle && (
              <div>
                <p className="text-muted-foreground">Title:</p>
                <p className="font-medium text-foreground">{contractTitle}</p>
              </div>
            )}
            {account && (
              <div>
                <p className="text-muted-foreground">Party A:</p>
                <p className="font-mono text-foreground">{account}</p>
              </div>
            )}
            {partyBAddress && (
              <div>
                <p className="text-muted-foreground">Party B:</p>
                <p className="font-mono text-foreground">{partyBAddress}</p>
              </div>
            )}
            {effectiveDate && (
              <div>
                <p className="text-muted-foreground">Effective Date:</p>
                <p className="font-medium text-foreground">
                  {new Date(effectiveDate).toLocaleDateString("en-US", {
                    year: "numeric",
                    month: "long",
                    day: "numeric",
                  })}
                </p>
              </div>
            )}
            {deliverables.some((d) => d) && (
              <div>
                <p className="text-muted-foreground">Deliverables:</p>
                <ul className="list-disc list-inside mt-1 space-y-1">
                  {deliverables.filter((d) => d).map((d, i) => (
                    <li key={i} className="text-foreground">
                      {d}
                    </li>
                  ))}
                </ul>
              </div>
            )}
            {paymentTerms && (
              <div>
                <p className="text-muted-foreground">Payment Terms:</p>
                <p className="text-foreground whitespace-pre-wrap">{paymentTerms}</p>
              </div>
            )}
            {pdfHash && (
              <div>
                <p className="text-muted-foreground">Document Hash:</p>
                <p className="font-mono text-xs text-foreground break-all">{pdfHash}</p>
              </div>
            )}
          </div>
        </Card>
      )}

      <div className="flex gap-4">
        <Button onClick={handleSubmit} disabled={isSubmitting || !account}>
          {isSubmitting ? "Submitting..." : "Submit + Anchor"}
        </Button>
        <Button variant="outline" onClick={() => onNavigate("dashboard")}>
          Cancel
        </Button>
        </div>

      {/* Confirmation Modal */}
      {showModal && txHash && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <Card className="p-6 max-w-md w-full mx-4">
            <div className="flex items-center gap-2 mb-4">
              <CheckCircle2 className="w-6 h-6 text-green-600" />
              <h3 className="text-lg font-semibold text-foreground">Contract Created Successfully!</h3>
            </div>
            <div className="space-y-4">
              <div>
                <p className="text-sm text-muted-foreground mb-1">Transaction Hash:</p>
                <p className="text-xs font-mono text-foreground break-all bg-muted/50 p-2 rounded">
                  {txHash}
                </p>
              </div>
              {blockExplorerUrl && (
                <div>
                  <p className="text-sm text-muted-foreground mb-2">Verify on Block Explorer:</p>
                  <a
                    href={blockExplorerUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-sm text-blue-600 hover:underline break-all"
                  >
                    {blockExplorerUrl}
                  </a>
                </div>
              )}
              <Button
                onClick={() => {
                  setShowModal(false)
                  onNavigate("dashboard")
                }}
                className="w-full"
              >
                Go to Dashboard
              </Button>
            </div>
          </Card>
        </div>
      )}
      
      {/* Old Modal - keeping for reference but commented */}
      {false && showModal && txHash && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <Card className="p-8 max-w-md w-full mx-4 space-y-4">
            <div className="flex items-center gap-3">
              <CheckCircle2 className="w-8 h-8 text-green-600" />
              <h3 className="text-xl font-semibold text-foreground">Contract Anchored Successfully!</h3>
            </div>
            <div className="space-y-2">
              <p className="text-sm text-muted-foreground">Your contract has been anchored to the Hypergraph.</p>
              <div className="p-3 rounded-lg bg-muted/50 border border-border">
                <p className="text-xs font-semibold text-muted-foreground mb-1">Transaction Hash:</p>
                <p className="text-xs font-mono text-foreground break-all">{txHash}</p>
              </div>
            </div>
        <div className="flex gap-4">
              <Button onClick={() => {
                setShowModal(false)
                onNavigate("dashboard")
              }} className="flex-1">
                Return to Dashboard
              </Button>
            </div>
          </Card>
        </div>
      )}
    </div>
  )
}
