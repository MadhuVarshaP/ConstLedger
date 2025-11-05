"use client";

import {
  createContext,
  useContext,
  useState,
  useEffect,
  ReactNode,
  useCallback,
} from "react";

// Contract types matching the database schema
export interface ContractSignature {
  signerAddress: string;
  signature: string;
  timestamp: string;
  signedAt: string;
}

export interface ContractEvent {
  eventType: string;
  txHash: string;
  timestamp: string;
  payload: Record<string, unknown>;
}

export interface Contract {
  contractId: string;
  hash: string;
  contractHash: string;
  parties: {
    partyA: string;
    partyB: string;
  };
  fileCid: string;
  status: "PENDING" | "ACTIVE" | "COMPLETED" | "CANCELLED";
  metadata: {
    title: string;
    effectiveDate: string;
    deliverables: string[];
    paymentTerms?: string;
  };
  signatures: ContractSignature[];
  events: ContractEvent[];
  createdAt: string;
  updatedAt: string;
  onChainTxHash?: string;
}

interface ContractsContextType {
  contracts: Contract[];
  addContract: (contract: Contract) => void;
  updateContract: (contractId: string, updates: Partial<Contract>) => void;
  getContractById: (contractId: string) => Contract | undefined;
  getContractsByAddress: (address: string) => Contract[];
  addSignature: (contractId: string, signature: ContractSignature) => void;
  updateStatus: (contractId: string, status: Contract["status"]) => void;
  addEvent: (contractId: string, event: ContractEvent) => void;
}

const ContractsContext = createContext<ContractsContextType | undefined>(
  undefined
);

const STORAGE_KEY = "constledger_contracts";

export function ContractsProvider({ children }: { children: ReactNode }) {
  // Load contracts from localStorage on initialization
  const [contracts, setContracts] = useState<Contract[]>(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        return JSON.parse(stored);
      }
    } catch (error) {
      console.error("Failed to load contracts from localStorage:", error);
    }
    return [];
  });

  // Save contracts to localStorage whenever they change
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(contracts));
    } catch (error) {
      console.error("Failed to save contracts to localStorage:", error);
    }
  }, [contracts]);

  const addContract = useCallback((contract: Contract) => {
    setContracts((prev) => {
      // Check if contract already exists
      if (prev.find((c) => c.contractId === contract.contractId)) {
        return prev;
      }
      return [...prev, contract];
    });
  }, []);

  const updateContract = useCallback(
    (contractId: string, updates: Partial<Contract>) => {
      setContracts((prev) =>
        prev.map((contract) =>
          contract.contractId === contractId
            ? { ...contract, ...updates, updatedAt: new Date().toISOString() }
            : contract
        )
      );
    },
    []
  );

  const getContractById = useCallback(
    (contractId: string) => {
      return contracts.find((c) => c.contractId === contractId);
    },
    [contracts]
  );

  const getContractsByAddress = useCallback(
    (address: string) => {
      return contracts.filter(
        (c) =>
          c.parties.partyA.toLowerCase() === address.toLowerCase() ||
          c.parties.partyB.toLowerCase() === address.toLowerCase()
      );
    },
    [contracts]
  );

  const addSignature = useCallback(
    (contractId: string, signature: ContractSignature) => {
      setContracts((prev) =>
        prev.map((contract) => {
          if (contract.contractId === contractId) {
            const updatedSignatures = [...contract.signatures, signature];
            const newStatus: Contract["status"] =
              updatedSignatures.length >= 2 ? "ACTIVE" : contract.status;
            return {
              ...contract,
              signatures: updatedSignatures,
              status: newStatus,
              updatedAt: new Date().toISOString(),
            };
          }
          return contract;
        })
      );
    },
    []
  );

  const addEvent = useCallback((contractId: string, event: ContractEvent) => {
    setContracts((prev) =>
      prev.map((contract) =>
        contract.contractId === contractId
          ? {
              ...contract,
              events: [...contract.events, event],
              updatedAt: new Date().toISOString(),
            }
          : contract
      )
    );
  }, []);

  const updateStatus = useCallback(
    (contractId: string, status: Contract["status"]) => {
      updateContract(contractId, { status });

      // Add status update event
      addEvent(contractId, {
        eventType: "STATUS_UPDATED",
        txHash: `MOCK-${Date.now()}`,
        timestamp: new Date().toISOString(),
        payload: { status },
      });
    },
    [updateContract, addEvent]
  );

  const value: ContractsContextType = {
    contracts,
    addContract,
    updateContract,
    getContractById,
    getContractsByAddress,
    addSignature,
    updateStatus,
    addEvent,
  };

  return (
    <ContractsContext.Provider value={value}>
      {children}
    </ContractsContext.Provider>
  );
}

export function useContracts() {
  const context = useContext(ContractsContext);
  if (context === undefined) {
    throw new Error("useContracts must be used within a ContractsProvider");
  }
  return context;
}
