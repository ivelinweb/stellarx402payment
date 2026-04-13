export { B as Base64EncodedRegex, P as PaymentPayload, a as PaymentPayloadSchema, b as PaymentRequirements, c as PaymentRequirementsSchema, S as SettleResponse, d as SettleResponseSchema, e as StellarAddressRegex, f as StellarAssetRegex, g as StellarContractRegex, h as StellarNetwork, i as StellarNetworkSchema, j as StellarPayload, k as StellarPayloadSchema, l as SupportedPaymentKind, m as SupportedPaymentKindSchema, V as VerifyResponse, n as VerifyResponseSchema, s as schemes, o as stellarNetworks, x as x402Versions } from '../types-CDiXbgb8.js';
export { F as FacilitatorConfig, S as SupportedResponse, u as useFacilitator } from '../facilitator-uLkkDU6l.js';
import 'zod';

declare const STELLAR_NETWORKS: {
    readonly "stellar:testnet": {
        readonly horizonUrl: "https://horizon-testnet.stellar.org";
        readonly sorobanRpcUrl: "https://soroban-testnet.stellar.org";
        readonly networkPassphrase: "Test SDF Network ; September 2015";
    };
    readonly "stellar:pubnet": {
        readonly horizonUrl: "https://horizon.stellar.org";
        readonly sorobanRpcUrl: "https://soroban.mainnet.stellar.org";
        readonly networkPassphrase: "Public Global Stellar Network ; September 2015";
    };
};
type StellarNetworkId = keyof typeof STELLAR_NETWORKS;
type StellarNetworkConfig = (typeof STELLAR_NETWORKS)[StellarNetworkId];
declare const FRIENDBOT_URL = "https://friendbot.stellar.org";
declare const COINBASE_FACILITATOR_URL = "https://www.x402.org/facilitator";
declare const OPENZEPPELIN_TESTNET_FACILITATOR_URL = "https://channels.openzeppelin.com/x402/testnet";
declare const OPENZEPPELIN_PUBNET_FACILITATOR_URL = "https://channels.openzeppelin.com/x402";
declare const DEFAULT_FACILITATOR_URL = "https://www.x402.org/facilitator";
declare const USDC_ASSET_CODE = "USDC";
declare function getNetworkPassphrase(network: StellarNetworkId): string;
declare function getRpcUrl(network: StellarNetworkId, customUrl?: string): string;
declare function getHorizonUrl(network: StellarNetworkId, customUrl?: string): string;
declare function getFacilitatorUrl(network: StellarNetworkId, provider?: "coinbase" | "openzeppelin", customUrl?: string): string;

interface StellarToken {
    address: `C${string}`;
    decimals: number;
    symbol: string;
    name: string;
    issuer: string;
}
declare const STELLAR_TOKENS: Record<StellarNetworkId, Record<string, StellarToken>>;
declare function getTokenByAddress(network: StellarNetworkId, address: string): StellarToken | undefined;
declare function getTokenBySymbol(network: StellarNetworkId, symbol: string): StellarToken | undefined;
declare function isSacToken(asset: string): boolean;
declare function isNativeAsset(asset: string): boolean;

declare function safeBase64Decode(str: string): string;
declare function safeBase64Encode(str: string): string;
declare function encodePaymentHeader(payload: unknown): string;
declare function decodePaymentHeader<T>(header: string): T;

declare function toJsonSafe<T>(obj: T): T;

export { COINBASE_FACILITATOR_URL, DEFAULT_FACILITATOR_URL, FRIENDBOT_URL, OPENZEPPELIN_PUBNET_FACILITATOR_URL, OPENZEPPELIN_TESTNET_FACILITATOR_URL, STELLAR_NETWORKS, STELLAR_TOKENS, type StellarNetworkConfig, type StellarNetworkId, type StellarToken, USDC_ASSET_CODE, decodePaymentHeader, encodePaymentHeader, getFacilitatorUrl, getHorizonUrl, getNetworkPassphrase, getRpcUrl, getTokenByAddress, getTokenBySymbol, isNativeAsset, isSacToken, safeBase64Decode, safeBase64Encode, toJsonSafe };
