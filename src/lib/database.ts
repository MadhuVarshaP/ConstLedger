/**
 * Database utilities for contract storage
 * Using MongoDB with Mongoose
 */

import mongoose, { Schema, model, models, Model } from "mongoose"

// MongoDB connection string - use environment variable
const MONGODB_URI = process.env.MONGODB_URI || "mongodb://localhost:27017/constledger"

// Types
export interface ContractSignature {
  signerAddress: string
  signature: string
  timestamp: string
  signedAt: string
}

export interface ContractEvent {
  eventType: string
  txHash: string
  timestamp: string
  payload: Record<string, unknown>
}

export interface Contract {
  contractId: string
  hash: string
  parties: {
    partyA: string
    partyB: string
  }
  fileCid: string
  status: "PENDING" | "ACTIVE" | "COMPLETED" | "CANCELLED"
  metadata: {
    title: string
    effectiveDate: string
    deliverables: string[]
    paymentTerms?: string
  }
  signatures: ContractSignature[]
  events: ContractEvent[]
  createdAt: string
  updatedAt: string
}

// Mongoose Schema
const ContractSignatureSchema = new Schema<ContractSignature>(
  {
    signerAddress: { type: String, required: true },
    signature: { type: String, required: true },
    timestamp: { type: String, required: true },
    signedAt: { type: String, required: true },
  },
  { _id: false }
)

const ContractEventSchema = new Schema<ContractEvent>(
  {
    eventType: { type: String, required: true },
    txHash: { type: String, required: true },
    timestamp: { type: String, required: true },
    payload: { type: Schema.Types.Mixed, required: true },
  },
  { _id: false }
)

const ContractSchema = new Schema<Contract>(
  {
    contractId: { type: String, required: true, unique: true, index: true },
    hash: { type: String, required: true, index: true },
    parties: {
      partyA: { type: String, required: true, index: true },
      partyB: { type: String, required: true, index: true },
    },
    fileCid: { type: String, required: true },
    status: {
      type: String,
      enum: ["PENDING", "ACTIVE", "COMPLETED", "CANCELLED"],
      default: "PENDING",
      required: true,
      index: true,
    },
    metadata: {
      title: { type: String, required: true },
      effectiveDate: { type: String, required: true },
      deliverables: { type: [String], default: [] },
      paymentTerms: { type: String },
    },
    signatures: { type: [ContractSignatureSchema], default: [] },
    events: { type: [ContractEventSchema], default: [] },
    createdAt: { type: String, required: true },
    updatedAt: { type: String, required: true },
  },
  {
    timestamps: false, // We're using custom createdAt/updatedAt
  }
)

// Create model
let ContractModel: Model<Contract>

if (models.Contract) {
  ContractModel = models.Contract as Model<Contract>
} else {
  ContractModel = model<Contract>("Contract", ContractSchema)
}

/**
 * Connect to MongoDB
 */
let isConnected = false

export async function connectToDatabase(): Promise<void> {
  if (isConnected) {
    return
  }

  try {
    await mongoose.connect(MONGODB_URI, {
      // MongoDB connection options
    })
    isConnected = true
    console.log("Connected to MongoDB")
  } catch (error) {
    console.error("MongoDB connection error:", error)
    throw error
  }
}

/**
 * Read all contracts from database
 */
export async function getAllContracts(): Promise<Contract[]> {
  await connectToDatabase()
  try {
    const contracts = await ContractModel.find({}).lean()
    return contracts.map((contract) => ({
      ...contract,
      createdAt: contract.createdAt || new Date().toISOString(),
      updatedAt: contract.updatedAt || new Date().toISOString(),
    })) as Contract[]
  } catch (error) {
    console.error("Error reading contracts:", error)
    return []
  }
}

/**
 * Get contract by ID
 */
export async function getContractById(contractId: string): Promise<Contract | null> {
  await connectToDatabase()
  try {
    const contract = await ContractModel.findOne({ contractId }).lean()
    if (!contract) {
      return null
    }
    return {
      ...contract,
      createdAt: contract.createdAt || new Date().toISOString(),
      updatedAt: contract.updatedAt || new Date().toISOString(),
    } as Contract
  } catch (error) {
    console.error("Error fetching contract:", error)
    return null
  }
}

/**
 * Save contract to database
 */
export async function saveContract(contract: Contract): Promise<void> {
  await connectToDatabase()
  try {
    await ContractModel.findOneAndUpdate(
      { contractId: contract.contractId },
      {
        ...contract,
        updatedAt: new Date().toISOString(),
      },
      {
        upsert: true,
        new: true,
      }
    )
  } catch (error) {
    console.error("Error saving contract:", error)
    throw error
  }
}

/**
 * Generate unique contract ID
 */
export function generateContractId(): string {
  return `CONTRACT-${Date.now()}-${Math.random().toString(36).substring(2, 9).toUpperCase()}`
}

/**
 * Add event to contract
 */
export async function addContractEvent(
  contractId: string,
  eventType: string,
  txHash: string,
  payload: Record<string, unknown>
): Promise<void> {
  await connectToDatabase()
  try {
    const contract = await ContractModel.findOne({ contractId })
    if (!contract) {
      throw new Error(`Contract ${contractId} not found`)
    }

    const event: ContractEvent = {
      eventType,
      txHash,
      timestamp: new Date().toISOString(),
      payload,
    }

    contract.events.push(event)
    contract.updatedAt = new Date().toISOString()
    await contract.save()
  } catch (error) {
    console.error("Error adding contract event:", error)
    throw error
  }
}

/**
 * Get contracts by party address
 */
export async function getContractsByParty(partyAddress: string): Promise<Contract[]> {
  await connectToDatabase()
  try {
    const contracts = await ContractModel.find({
      $or: [{ "parties.partyA": partyAddress }, { "parties.partyB": partyAddress }],
    }).lean()
    return contracts.map((contract) => ({
      ...contract,
      createdAt: contract.createdAt || new Date().toISOString(),
      updatedAt: contract.updatedAt || new Date().toISOString(),
    })) as Contract[]
  } catch (error) {
    console.error("Error fetching contracts by party:", error)
    return []
  }
}

/**
 * Get contracts by status
 */
export async function getContractsByStatus(
  status: "PENDING" | "ACTIVE" | "COMPLETED" | "CANCELLED"
): Promise<Contract[]> {
  await connectToDatabase()
  try {
    const contracts = await ContractModel.find({ status }).lean()
    return contracts.map((contract) => ({
      ...contract,
      createdAt: contract.createdAt || new Date().toISOString(),
      updatedAt: contract.updatedAt || new Date().toISOString(),
    })) as Contract[]
  } catch (error) {
    console.error("Error fetching contracts by status:", error)
    return []
  }
}
