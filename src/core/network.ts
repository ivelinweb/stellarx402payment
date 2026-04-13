export const STELLAR_NETWORKS = {
  "stellar:testnet": {
    horizonUrl: "https://horizon-testnet.stellar.org",
    sorobanRpcUrl: "https://soroban-testnet.stellar.org",
    networkPassphrase: "Test SDF Network ; September 2015",
  },
  "stellar:pubnet": {
    horizonUrl: "https://horizon.stellar.org",
    sorobanRpcUrl: "https://soroban.mainnet.stellar.org",
    networkPassphrase: "Public Global Stellar Network ; September 2015",
  },
} as const;

export type StellarNetworkId = keyof typeof STELLAR_NETWORKS;
export type StellarNetworkConfig = (typeof STELLAR_NETWORKS)[StellarNetworkId];

export const FRIENDBOT_URL = "https://friendbot.stellar.org";
export const COINBASE_FACILITATOR_URL = "https://www.x402.org/facilitator";
export const OPENZEPPELIN_TESTNET_FACILITATOR_URL = "https://channels.openzeppelin.com/x402/testnet";
export const OPENZEPPELIN_PUBNET_FACILITATOR_URL = "https://channels.openzeppelin.com/x402";
export const DEFAULT_FACILITATOR_URL = COINBASE_FACILITATOR_URL;
export const USDC_ASSET_CODE = "USDC";

export function getNetworkPassphrase(network: StellarNetworkId): string {
  return STELLAR_NETWORKS[network].networkPassphrase;
}

export function getRpcUrl(network: StellarNetworkId, customUrl?: string): string {
  if (customUrl) return customUrl;
  return STELLAR_NETWORKS[network].sorobanRpcUrl;
}

export function getHorizonUrl(network: StellarNetworkId, customUrl?: string): string {
  if (customUrl) return customUrl;
  return STELLAR_NETWORKS[network].horizonUrl;
}

export function getFacilitatorUrl(
  network: StellarNetworkId,
  provider: "coinbase" | "openzeppelin" = "coinbase",
  customUrl?: string,
): string {
  if (customUrl) return customUrl;
  if (provider === "openzeppelin") {
    return network === "stellar:testnet"
      ? OPENZEPPELIN_TESTNET_FACILITATOR_URL
      : OPENZEPPELIN_PUBNET_FACILITATOR_URL;
  }
  return COINBASE_FACILITATOR_URL;
}
