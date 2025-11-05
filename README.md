# Ledger - Immutable Contract Management Platform

<div align="center">

![Ledger](https://img.shields.io/badge/Ledger-Smart%20Contracts-blue)
![Next.js](https://img.shields.io/badge/Next.js-16-black)
![TypeScript](https://img.shields.io/badge/TypeScript-5-blue)
![Constellation Network](https://img.shields.io/badge/Constellation-Hypergraph-green)

**Blockchain-powered contract management with immutable verification**

[Features](#-features) • [Problem Statement](#-problem-statement) • [Installation](#-installation) • [Usage](#-usage) • [Architecture](#-architecture)

</div>

---

## Table of Contents

- [Overview](#-overview)
- [Problem Statement](#-problem-statement)
- [Solution](#-solution)
- [Features](#-features)
- [Tech Stack](#-tech-stack)
- [Installation](#-installation)
- [Configuration](#-configuration)
- [Usage](#-usage)
- [Architecture](#-architecture)
- [API Endpoints](#-api-endpoints)
- [Project Structure](#-project-structure)
- [Contributing](#-contributing)
- [License](#-license)

## 🎯 Overview

**Ledger** is a blockchain-powered contract management platform that solves critical problems in digital contract management. Built on the Constellation Network Hypergraph, it provides an immutable, timestamped, and verifiable record of contracts, signatures, and status changes.

### Key Highlights

- **Tamper-Proof**: Contracts stored on blockchain cannot be altered
- **Timestamped**: Every action is recorded with immutable timestamps
- **Verifiable**: Complete audit trail for all contract activities
- **Secure Signatures**: Blockchain-verified digital signatures
- **Audit Trail**: Complete history of all contract events
- **Multi-Party**: Support for multiple parties with clear roles

## Problem Statement

### The Problems We Solve

#### 1. **No Verifiable Proof**
Digital contracts often lack verifiable proof of who signed what, when, and what exactly the terms were. The contract might be signed electronically but there is no immutable record that the terms weren't altered later.

#### 2. **Incomplete Evidence**
Traditional e-signatures are convenient but they don't always provide complete evidence of consent, changed terms, or authentic signatories. Proving authenticity becomes difficult when disputes arise.

#### 3. **Creator Economy Mistrust**
In the creator economy (content creators, collaborators, brand deals, influencers) there is often mistrust or disputes over:
- Who did what and when
- When deliverables were completed
- Whether the partner signed
- Whether terms were changed
- How rights/royalties should be handled

#### 4. **Costly Disputes**
Without a tamper-proof ledger or audit trail, disputes can become costly, messy, or unenforceable. Legal battles drain resources and damage relationships.

## 💡 Solution

Our use of a **blockchain-style ledger (via Constellation Network Hypergraph)** provides an **immutable, timestamped, verifiable record** of:
- Contract terms and metadata
- Digital signatures
- Status changes
- Event timeline

This reduces risk, builds trust, and enables easier audit/compliance.

## ✨ Features

### Core Features

- **Contract Creation**: Create digital contracts with clear terms, deliverables, and payment structures
- **Digital Signatures**: Secure blockchain-verified signatures that prove authenticity and consent
- **Immutable Storage**: All contracts stored on Constellation Network Hypergraph for permanent record
- **Verification Tools**: Verify any contract's authenticity and complete history instantly
- **Audit Trail**: Complete timeline of all contract events, changes, and signatures
- **Multi-Party Support**: Manage contracts between multiple parties with clear roles and permissions

### Additional Features

- **Dashboard**: Overview of all contracts with statistics and recent activity
- **Contract View**: Detailed view of contracts with all signatures and events
- **Wallet Integration**: Connect with Stargazer wallet for blockchain transactions
- **Event Timeline**: Visual timeline of all contract-related events
- **Modern UI**: Beautiful, responsive interface with smooth animations

## Tech Stack

### Frontend
- **Next.js 16** - React framework with App Router
- **TypeScript** - Type-safe development
- **Tailwind CSS** - Utility-first CSS framework
- **Lucide React** - Icon library
- **Radix UI** - Accessible UI components

### Blockchain & Web3
- **Constellation Network** - Hypergraph blockchain
- **Stargazer Wallet** - Wallet connector for Constellation Network
- **@stardust-collective/dag4** - Constellation Network SDK
- **WAGMI** - React Hooks for Ethereum
- **Viem** - TypeScript Ethereum library

### Backend
- **Next.js API Routes** - Serverless API endpoints
- **MongoDB** - Database for contract metadata
- **Mongoose** - MongoDB object modeling

### Additional Libraries
- **Axios** - HTTP client
- **Class Variance Authority** - Component variants
- **React Query** - Data fetching and caching

## Installation

### Prerequisites

- **Node.js** 18+ and npm/yarn/pnpm
- **MongoDB** database (local or cloud)
- **Stargazer Wallet** browser extension (for blockchain transactions)

### Step 1: Clone the Repository

```bash
git clone <repository-url>
cd Ledger
```

### Step 2: Install Dependencies

```bash
npm install
# or
yarn install
# or
pnpm install
```

### Step 3: Environment Configuration

Create a `.env.local` file in the root directory:

```env
# MongoDB Connection
MONGODB_URI=mongodb://localhost:27017/ledger
# or
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/ledger

# Constellation Network Configuration
CONSTELLATION_NETWORK=mainnet
# or
CONSTELLATION_NETWORK=testnet

# API Configuration
NEXT_PUBLIC_API_URL=http://localhost:3000
```

### Step 4: Run Development Server

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## ⚙️ Configuration

### Constellation Network Setup

The project supports both mainnet and testnet configurations. Edit `src/lib/constellation-config.ts` to configure network settings:

```typescript
export const NETWORK_CONFIG = {
  mainnet: {
    nodeUrl: 'https://hypergraph.mainnet.constellationnetwork.io',
    blockExplorerUrl: 'https://explorer.constellationnetwork.io',
  },
  testnet: {
    nodeUrl: 'https://hypergraph.testnet.constellationnetwork.io',
    blockExplorerUrl: 'https://explorer.testnet.constellationnetwork.io',
  },
};
```

### Wallet Setup

1. Install [Stargazer Wallet](https://stargazerwallet.com/) browser extension
2. Create or import a wallet
3. Connect to the Constellation Network
4. Ensure you have DAG tokens for transaction fees

## Usage

### Creating a Contract

1. Navigate to **Create Contract** from the sidebar
2. Fill in contract details:
   - Contract Title
   - Party A (your address - auto-filled)
   - Party B (partner's address)
   - Effective Date
   - Deliverables List
   - Payment Terms (optional)
3. Upload contract PDF document
4. Review the contract summary
5. Click **Submit + Anchor** to create and anchor the contract on-chain

### Signing a Contract

1. Navigate to **My Contracts**
2. Select a contract with **PENDING** status
3. Review contract details
4. Click **Sign Contract**
5. Approve the signature in your Stargazer wallet
6. Contract status updates to **ACTIVE** when both parties sign

### Verifying a Contract

1. Navigate to **Verification** page
2. Enter contract hash or transaction ID
3. View complete contract details and verification status

### Viewing Contract History

1. Navigate to **My Contracts**
2. Select a contract
3. View the **Event Timeline** section for complete history

## Architecture

### System Architecture

```
┌─────────────────┐
│   Frontend      │
│  (Next.js App)  │
└────────┬────────┘
         │
         ├───► API Routes (Next.js)
         │         │
         │         ├───► MongoDB (Metadata)
         │         │
         │         └───► Constellation Network (Blockchain)
         │
         └───► Stargazer Wallet (User Wallet)
```

### Data Flow

1. **Contract Creation**:
   - User creates contract → PDF hash generated → Contract hash created → Transaction sent to Constellation Network → Contract stored in MongoDB

2. **Contract Signing**:
   - User signs with wallet → Signature added → Contract status updated → Event recorded

3. **Verification**:
   - Contract hash queried → Blockchain verified → Complete history retrieved

### Key Components

- **Wallet Context**: Manages wallet connection and transactions
- **Contracts Context**: Manages contract state and operations
- **Transaction Signer**: Handles blockchain transactions
- **IPFS Integration**: For document storage (if configured)
- **Database Layer**: MongoDB for contract metadata

## API Endpoints

### Contracts

- `POST /api/contracts` - Create a new contract
- `GET /api/contracts/:contractId` - Get contract details
- `POST /api/contracts/:contractId/sign` - Sign a contract
- `GET /api/contracts/:contractId/status` - Get contract status
- `GET /api/contracts/:contractId/verify` - Verify contract authenticity

### Transactions

- `POST /api/transactions/anchor` - Anchor contract on blockchain

## Project Structure

```
Ledger/
├── src/
│   ├── app/                    # Next.js App Router pages
│   │   ├── about/              # About/Landing page
│   │   ├── dashboard/          # Dashboard page
│   │   ├── create-contract/    # Contract creation page
│   │   ├── contract-view/      # Contract details page
│   │   ├── verification/       # Verification page
│   │   ├── api/                # API routes
│   │   │   └── contracts/      # Contract API endpoints
│   │   └── layout.tsx          # Root layout
│   ├── components/             # React components
│   │   ├── ui/                 # UI components (buttons, cards, etc.)
│   │   ├── sidebar.tsx         # Navigation sidebar
│   │   └── wallet-connect.tsx  # Wallet connection component
│   ├── contexts/              # React contexts
│   │   ├── wallet-context.tsx  # Wallet state management
│   │   └── contracts-context.tsx # Contract state management
│   └── lib/                    # Utility libraries
│       ├── constellation-config.ts    # Network configuration
│       ├── transaction-signer.ts      # Transaction signing
│       ├── contract-hash.ts           # Contract hashing
│       └── database.ts                # Database connection
├── public/                     # Static assets
├── package.json               # Dependencies
└── README.md                  # This file
```

## Development

### Running Tests

```bash
npm run test
```

### Building for Production

```bash
npm run build
npm start
```

### Linting

```bash
npm run lint
```

## Contributing

Contributions are welcome! Please follow these steps:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

### Development Guidelines

- Follow TypeScript best practices
- Use meaningful commit messages
- Write clean, readable code
- Add comments for complex logic
- Test your changes thoroughly

## License

This project is licensed under the MIT License - see the LICENSE file for details.

## Acknowledgments

- **Constellation Network** for the blockchain infrastructure
- **Stargazer Wallet** for wallet integration
- **Next.js** team for the amazing framework
- All contributors and users of this project

## 📞 Support

For issues, questions, or contributions:
- Open an issue on GitHub
- Check the documentation
- Review the code comments

## 🔗 Links

- [Constellation Network](https://constellationnetwork.io/)
- [Stargazer Wallet](https://stargazerwallet.com/)
- [Next.js Documentation](https://nextjs.org/docs)
- [Hypergraph Explorer](https://explorer.constellationnetwork.io/)

---

<div align="center">

**Built with ❤️ for the Creator Economy**

Made for the Legal Tech Hackathon

</div>
