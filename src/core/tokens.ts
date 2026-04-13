import type { StellarNetworkId } from "./network.js";

export interface StellarToken {
  address: `C${string}`;
  decimals: number;
  symbol: string;
  name: string;
  issuer: string;
}

export const STELLAR_TOKENS: Record<StellarNetworkId, Record<string, StellarToken>> = {
  "stellar:testnet": {
    USDC: {
      address: "CBIELTK6YBZJU5UP2WWQEUCYKLPU6AUNZ2BQ4WWFEIE3USCIHMXQDAMA",
      decimals: 7,
      symbol: "USDC",
      name: "USD Coin",
      issuer: "GBBD47IF6LWK7P7MDEVSCWR7DPUWV3NY3DTQEVFL4NAT4AQH3ZLLFLA5",
    },
  },
  "stellar:pubnet": {
    USDC: {
      address: "CCW67TSZV3SSS2HXMBQ5JFGCKJNXKZM7UQUWUZPUTHXSTZLEO7SJMI75",
      decimals: 7,
      symbol: "USDC",
      name: "USD Coin",
      issuer: "GA5ZSEJYB37JRC5AVCIA5MOP4RHTM335X2KGX3IHOJAPP5RE34K4KZVN",
    },
  },
};

export function getTokenByAddress(
  network: StellarNetworkId,
  address: string,
): StellarToken | undefined {
  const tokens = STELLAR_TOKENS[network];
  return Object.values(tokens).find((t) => t.address === address);
}

export function getTokenBySymbol(
  network: StellarNetworkId,
  symbol: string,
): StellarToken | undefined {
  return STELLAR_TOKENS[network][symbol];
}

export function isSacToken(asset: string): boolean {
  return /^C[A-Z2-7]{55}$/.test(asset);
}

export function isNativeAsset(asset: string): boolean {
  return asset === "native";
}
