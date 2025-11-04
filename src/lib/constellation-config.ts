/**
 * Constellation Network Configuration
 * IntegrationNet testnet configuration
 */
export const CONSTELLATION_NETWORKS = {
  integrationNet: {
    id: 4, // IntegrationNet chain ID (commonly 3 or 4)
    name: "IntegrationNet",
    rpcUrl: "https://integrationnet-rpc.constellationnetwork.io",
    nativeCurrency: {
      name: "DAG",
      symbol: "DAG",
      decimals: 18,
    },
    blockExplorerUrl: "https://integrationnet.dagexplorer.io",
  },
  mainnet: {
    id: 1, // Mainnet chain ID
    name: "Constellation Mainnet",
    rpcUrl: "https://mainnet-rpc.constellationnetwork.io",
    nativeCurrency: {
      name: "DAG",
      symbol: "DAG",
      decimals: 18,
    },
    blockExplorerUrl: "https://dagexplorer.io",
  },
} as const

// Supported testnet chain IDs
export const SUPPORTED_TESTNET_CHAIN_IDS = [3, 4] // IntegrationNet variations

// Verify if chain ID is valid for IntegrationNet
export function isIntegrationNet(chainId: number | string | undefined): boolean {
  if (!chainId) return false
  const chainIdNum = typeof chainId === "string" ? parseInt(chainId, 16) : chainId
  return SUPPORTED_TESTNET_CHAIN_IDS.includes(chainIdNum)
}

// Get network config by chain ID
export function getNetworkConfig(chainId: number | string | undefined) {
  if (!chainId) return null
  const chainIdNum = typeof chainId === "string" ? parseInt(chainId, 16) : chainId
  
  if (isIntegrationNet(chainIdNum)) {
    return CONSTELLATION_NETWORKS.integrationNet
  }
  
  if (chainIdNum === CONSTELLATION_NETWORKS.mainnet.id) {
    return CONSTELLATION_NETWORKS.mainnet
  }
  
  return null
}

