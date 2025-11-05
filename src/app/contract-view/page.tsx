"use client";

import { useState, useMemo, useEffect } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import StatusBadge from "@/components/status-badge";
import {
  CheckCircle,
  FileSignature,
  ExternalLink,
  FileText,
  BarChart3,
} from "lucide-react";
import { Dispatch, SetStateAction } from "react";
import type { PageType } from "@/app/page";
import { useContracts } from "@/contexts/contracts-context";
import { useWallet } from "@/contexts/wallet-context";
import { signContractHashWithStargazer } from "@/lib/transaction-signer";
import { getNetworkConfig } from "@/lib/constellation-config";
import type { ContractSignature } from "@/contexts/contracts-context";

interface ContractViewProps {
  onNavigate: Dispatch<SetStateAction<PageType>>;
  contractId?: string | null;
}

export default function ContractView({
  onNavigate,
  contractId,
}: ContractViewProps) {
  const { getContractsByAddress, addSignature, getContractById, addEvent } =
    useContracts();
  const { account, isConnected, provider, chainId } = useWallet();
  const [isSigning, setIsSigning] = useState(false);
  const [selectedContractId, setSelectedContractId] = useState<string | null>(
    contractId || null
  );

  // Get contracts for the connected wallet (both as Party A and Party B)
  const userContracts = useMemo(() => {
    if (!account) return [];
    return getContractsByAddress(account);
  }, [account, getContractsByAddress]);

  // Update selected contract when contractId prop changes
  useEffect(() => {
    if (contractId) {
      setSelectedContractId(contractId);
    } else if (userContracts.length > 0 && !selectedContractId) {
      // If no contract selected and we have contracts, select the first one
      setSelectedContractId(userContracts[0].contractId);
    }
  }, [contractId, userContracts, selectedContractId]);

  // Get selected contract (use contractId prop or state, fallback to first contract)
  const selectedContract = useMemo(() => {
    if (selectedContractId) {
      return getContractById(selectedContractId) || null;
    }
    return userContracts[0] || null;
  }, [selectedContractId, userContracts, getContractById]);

  // Check if user is party to contract
  const isPartyA =
    selectedContract &&
    account?.toLowerCase() === selectedContract.parties.partyA.toLowerCase();
  const isPartyB =
    selectedContract &&
    account?.toLowerCase() === selectedContract.parties.partyB.toLowerCase();
  const isParty = isPartyA || isPartyB;

  // Check if user has already signed
  const hasSigned = selectedContract
    ? selectedContract.signatures.some(
        (sig) => sig.signerAddress.toLowerCase() === account?.toLowerCase()
      )
    : false;

  // Check if contract needs signing (PENDING status and user hasn't signed)
  const needsSigning =
    selectedContract &&
    selectedContract.status === "PENDING" &&
    isParty &&
    !hasSigned;

  const handleSignContract = async () => {
    if (!selectedContract || !account || !provider || !isConnected) {
      alert("Please connect your wallet to sign the contract");
      return;
    }

    if (hasSigned) {
      alert("You have already signed this contract");
      return;
    }

    setIsSigning(true);

    try {
      // Sign the contract hash using Stargazer wallet
      const messageToSign = `Contract Hash: ${selectedContract.contractHash}\nContract ID: ${selectedContract.contractId}\nSign to approve this contract.`;

      const { signature, address: signerAddress } =
        await signContractHashWithStargazer(
          provider,
          selectedContract.contractHash,
          messageToSign,
          account
        );

      // Create signature object using the address that actually signed
      const newSignature: ContractSignature = {
        signerAddress: signerAddress, // Use the address from Stargazer
        signature: signature,
        timestamp: new Date().toISOString(),
        signedAt: new Date().toISOString(),
      };

      // Add signature to contract (this will auto-update status to ACTIVE if both parties signed)
      addSignature(selectedContract.contractId, newSignature);

      // Wait a bit for state to update, then add signature event
      setTimeout(() => {
        const updatedContract = getContractById(selectedContract.contractId);
        if (updatedContract) {
          // Add signature event to contract
          addEvent(selectedContract.contractId, {
            eventType: "SIGNATURE_ADDED",
            txHash: `SIGN-${Date.now()}`,
            timestamp: new Date().toISOString(),
            payload: {
              signerAddress: signerAddress, // Use the address that actually signed
              signatureCount: updatedContract.signatures.length,
              newStatus: updatedContract.status,
            },
          });

          // Show success message
          if (updatedContract.status === "ACTIVE") {
            alert(
              "Contract signed successfully! Both parties have signed. Status updated to ACTIVE."
            );
          } else {
            alert(
              "Contract signed successfully! Waiting for the other party to sign."
            );
          }
        }
      }, 100);
    } catch (error) {
      console.error("Error signing contract:", error);
      alert(
        `Failed to sign contract: ${
          error instanceof Error ? error.message : "Unknown error"
        }`
      );
    } finally {
      setIsSigning(false);
    }
  };

  const formatDate = (timestamp: string) => {
    const date = new Date(timestamp);
    return date.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const formatAddress = (address: string) => {
    return `${address.slice(0, 6)}…${address.slice(-4)}`;
  };

  // Contract selection dropdown handler
  const handleContractChange = (contractId: string) => {
    setSelectedContractId(contractId);
  };

  if (userContracts.length === 0) {
    return (
      <div className="p-8 space-y-8">
        <header>
          <h2 className="text-3xl font-bold text-foreground">
            Contract Details
          </h2>
          <p className="text-sm text-muted-foreground mt-2">
            No contracts found
          </p>
        </header>
        <Card className="p-8">
          <p className="text-muted-foreground">
            You don&apos;t have any contracts yet. Create one to get started!
          </p>
          <Button onClick={() => onNavigate("create")} className="mt-4">
            Create Contract
          </Button>
        </Card>
      </div>
    );
  }

  if (!selectedContract) {
    // If we have contracts but selected one is not found, select the first one
    if (userContracts.length > 0) {
      setSelectedContractId(userContracts[0].contractId);
      return null; // Will re-render with selected contract
    }
    return null;
  }

  const contract = selectedContract;

  // Generate block explorer URL
  const networkConfig = chainId ? getNetworkConfig(chainId) : null;
  const blockExplorerUrl =
    contract.onChainTxHash && networkConfig
      ? `${networkConfig.blockExplorerUrl}/transaction/${contract.onChainTxHash}`
      : null;

  return (
    <div className="p-8 space-y-8 animate-fade-in">
      {/* Contract Selection Dropdown */}
      {userContracts.length > 1 && (
        <Card className="p-5 gradient-card shadow-elevated border-2">
          <label className="block text-sm font-semibold text-foreground mb-3 flex items-center gap-2">
            <FileText className="w-4 h-4 text-primary" />
            Select Contract
          </label>
          <select
            value={selectedContractId || ""}
            onChange={(e) => handleContractChange(e.target.value)}
            className="w-full px-4 py-3 rounded-lg border-2 border-border bg-background text-foreground font-medium hover:border-primary/50 focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all"
          >
            {userContracts.map((c) => (
              <option key={c.contractId} value={c.contractId}>
                {c.contractId} - {c.metadata.title} ({c.status})
              </option>
            ))}
          </select>
        </Card>
      )}

      <header className="flex items-start justify-between p-6 rounded-xl gradient-card shadow-elevated border-2">
        <div className="space-y-3">
          <div className="flex items-center gap-4">
            <h2 className="text-3xl font-bold bg-gradient-to-r from-foreground to-foreground/70 bg-clip-text text-transparent">
              {contract.contractId}
            </h2>
            <StatusBadge
              status={
                contract.status.toLowerCase() as
                  | "active"
                  | "pending"
                  | "completed"
              }
            />
          </div>
          <div className="flex items-center gap-3 text-sm">
            <div className="flex items-center gap-2 px-3 py-1.5 bg-muted/30 rounded-md border border-border/50">
              <span className="text-muted-foreground">Party A:</span>
              <span className="font-mono text-foreground">
                {formatAddress(contract.parties.partyA)}
              </span>
            </div>
            <span className="text-muted-foreground">↔</span>
            <div className="flex items-center gap-2 px-3 py-1.5 bg-muted/30 rounded-md border border-border/50">
              <span className="text-muted-foreground">Party B:</span>
              <span className="font-mono text-foreground">
                {formatAddress(contract.parties.partyB)}
              </span>
            </div>
          </div>
          <p className="text-base font-semibold text-foreground mt-2">
            {contract.metadata.title}
          </p>
        </div>
        <div className="flex flex-col items-end gap-3">
          {needsSigning && (
            <Button
              onClick={handleSignContract}
              disabled={isSigning}
              className="gap-2 shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105 gradient-primary"
            >
              <FileSignature className="w-4 h-4" />
              {isSigning ? "Signing..." : "Sign Contract"}
            </Button>
          )}
          {hasSigned && (
            <div className="flex items-center gap-2 px-4 py-2 bg-green-50 dark:bg-green-950/20 rounded-lg border border-green-200 dark:border-green-800">
              <CheckCircle className="w-5 h-5 text-green-600 dark:text-green-400" />
              <span className="text-sm font-medium text-green-700 dark:text-green-300">
                You have signed
              </span>
            </div>
          )}
        </div>
      </header>

      <div className="grid grid-cols-4 gap-4">
        <Card className="p-6 card-hover gradient-card shadow-elevated border-2">
          <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">
            Effective Date
          </p>
          <p className="text-base font-semibold text-foreground">
            {new Date(contract.metadata.effectiveDate).toLocaleDateString()}
          </p>
        </Card>
        <Card className="p-6 card-hover gradient-card shadow-elevated border-2">
          <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">
            Party A (Creator)
          </p>
          <p
            className="text-xs font-mono text-foreground break-all"
            title={contract.parties.partyA}
          >
            {formatAddress(contract.parties.partyA)}
          </p>
        </Card>
        <Card className="p-6 card-hover gradient-card shadow-elevated border-2">
          <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">
            Party B (Partner)
          </p>
          <p
            className="text-xs font-mono text-foreground break-all"
            title={contract.parties.partyB}
          >
            {formatAddress(contract.parties.partyB)}
          </p>
        </Card>
        <Card className="p-6 card-hover gradient-card shadow-elevated border-2">
          <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">
            Signatures
          </p>
          <p className="text-2xl font-bold text-foreground">
            {contract.signatures.length}{" "}
            <span className="text-sm text-muted-foreground">/ 2</span>
          </p>
        </Card>
      </div>

      {/* Signatures Section */}
      <Card className="p-6 gradient-card shadow-elevated border-2">
        <h3 className="text-xl font-semibold text-foreground mb-6 flex items-center gap-2">
          <FileSignature className="w-5 h-5 text-primary" />
          Signatures
        </h3>
        <div className="space-y-3">
          {contract.signatures.length === 0 ? (
            <div className="p-6 text-center border-2 border-dashed border-border rounded-lg bg-muted/20">
              <p className="text-sm text-muted-foreground">No signatures yet</p>
            </div>
          ) : (
            contract.signatures.map((sig, index) => (
              <div
                key={index}
                className="flex items-center justify-between p-4 bg-gradient-to-r from-green-50/50 to-transparent dark:from-green-950/10 rounded-lg border border-green-200/50 dark:border-green-800/30 shadow-sm"
              >
                <div className="space-y-1">
                  <p className="text-sm font-mono text-foreground font-semibold">
                    {formatAddress(sig.signerAddress)}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Signed: {formatDate(sig.timestamp)}
                  </p>
                </div>
                <CheckCircle className="w-6 h-6 text-green-600 dark:text-green-400" />
              </div>
            ))
          )}
          {needsSigning && (
            <div className="p-4 border-2 border-dashed border-primary/50 rounded-lg bg-gradient-to-r from-primary/5 to-transparent">
              <p className="text-sm font-semibold text-foreground mb-1">
                {isPartyA ? "You are Party A" : "You are Party B"}
              </p>
              <p className="text-xs text-muted-foreground">
                Click &quot;Sign Contract&quot; above to add your signature
              </p>
            </div>
          )}
        </div>
      </Card>

      {/* Contract Details */}
      <Card className="p-6 gradient-card shadow-elevated border-2">
        <h3 className="text-xl font-semibold text-foreground mb-6 flex items-center gap-2">
          <FileText className="w-5 h-5 text-primary" />
          Contract Details
        </h3>
        <div className="space-y-3 text-sm">
          <div>
            <p className="text-muted-foreground">Title:</p>
            <p className="font-medium text-foreground">
              {contract.metadata.title}
            </p>
          </div>
          <div>
            <p className="text-muted-foreground">Effective Date:</p>
            <p className="font-medium text-foreground">
              {new Date(contract.metadata.effectiveDate).toLocaleDateString()}
            </p>
          </div>
          {contract.metadata.deliverables &&
            contract.metadata.deliverables.length > 0 && (
              <div>
                <p className="text-muted-foreground">Deliverables:</p>
                <ul className="list-disc list-inside mt-1 space-y-1">
                  {contract.metadata.deliverables.map((deliverable, index) => (
                    <li key={index} className="text-foreground">
                      {deliverable}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          {contract.metadata.paymentTerms && (
            <div>
              <p className="text-muted-foreground">Payment Terms:</p>
              <p className="text-foreground whitespace-pre-wrap">
                {contract.metadata.paymentTerms}
              </p>
            </div>
          )}
        </div>
      </Card>

      {/* Verification Section */}
      <Card className="p-6 border-l-4 border-l-primary gradient-card shadow-elevated border-2">
        <h4 className="text-xl font-semibold text-foreground mb-6 flex items-center gap-2">
          <CheckCircle className="w-5 h-5 text-primary" />
          Verification
        </h4>
        <div className="space-y-2 text-sm">
          <p>
            <span className="text-muted-foreground">Contract Hash:</span>{" "}
            <span className="font-mono text-primary break-all">
              {contract.contractHash}
            </span>
          </p>
          <p>
            <span className="text-muted-foreground">PDF Hash:</span>{" "}
            <span className="font-mono text-foreground break-all">
              {contract.hash}
            </span>
          </p>
          {contract.onChainTxHash && (
            <>
              <p>
                <span className="text-muted-foreground">Transaction Hash:</span>{" "}
                <span className="font-mono text-foreground break-all">
                  {contract.onChainTxHash}
                </span>
              </p>
              {blockExplorerUrl && (
                <Button
                  size="sm"
                  variant="outline"
                  className="mt-4 gap-2"
                  onClick={() => window.open(blockExplorerUrl!, "_blank")}
                >
                  <ExternalLink className="w-4 h-4" />
                  View on Explorer
                </Button>
              )}
            </>
          )}
          <p className="text-xs text-muted-foreground mt-2">
            Created: {formatDate(contract.createdAt)}
          </p>
        </div>
      </Card>

      {/* Events Timeline */}
      {contract.events && contract.events.length > 0 && (
        <Card className="p-6 gradient-card shadow-elevated border-2">
          <h4 className="text-xl font-semibold text-foreground mb-6 flex items-center gap-2">
            <BarChart3 className="w-5 h-5 text-primary" />
            Event Timeline
          </h4>
          <div className="space-y-3">
            {contract.events.map((event, index) => (
              <div
                key={index}
                className="flex items-start gap-4 p-4 bg-gradient-to-r from-muted/30 to-transparent rounded-lg border border-border/50 hover:border-primary/30 transition-all group"
              >
                <div className="flex-shrink-0 w-2 h-2 rounded-full bg-primary mt-2 group-hover:scale-150 transition-transform" />
                <div className="flex-1 space-y-2">
                  <p className="text-sm font-semibold text-foreground">
                    {event.eventType}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {formatDate(event.timestamp)}
                  </p>
                  {event.txHash && (
                    <p className="text-xs font-mono text-muted-foreground break-all px-2 py-1 bg-muted/30 rounded">
                      TX: {event.txHash}
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>
        </Card>
      )}
    </div>
  );
}
