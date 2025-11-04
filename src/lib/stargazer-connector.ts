import { getPriorityConnector, initializeConnector } from "@web3-react/core"
import { StargazerWeb3ReactConnector } from "@stardust-collective/web3-react-stargazer-connector"

// Create a wrapper that makes AbstractConnector compatible with v8
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const createStargazerConnector = (actions: any) => {
  const connector = new StargazerWeb3ReactConnector({
    supportedChainIds: [
      1, // Ethereum Mainnet
      11155111, // Ethereum Sepolia Testnet
      137, // Polygon Mainnet
      80002, // Polygon Amoy Testnet
      56, // BSC Mainnet
      97, // BSC Testnet
      43114, // Avalanche C-Chain
      43113, // Avalanche Fuji Testnet
      8453, // Base Mainnet
      84532, // Base Sepolia Testnet
    ],
  }) as unknown as ReturnType<Parameters<typeof initializeConnector>[0]>
  
  // Add required methods for v8 compatibility
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  ;(connector as any).actions = actions
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  ;(connector as any).resetState = () => actions.resetState()
  
  return connector
}

export const [stargazerConnector, stargazerHooks, stargazerStore] = initializeConnector(
  createStargazerConnector
)

export const priorityHooks = getPriorityConnector([stargazerConnector, stargazerHooks])

