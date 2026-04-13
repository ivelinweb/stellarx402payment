// src/core/types.ts
import { z } from "zod";
var schemes = ["exact"];
var x402Versions = [1];
var stellarNetworks = ["stellar:testnet", "stellar:pubnet"];
var StellarAddressRegex = /^G[A-Z2-7]{55}$/;
var StellarContractRegex = /^C[A-Z2-7]{55}$/;
var StellarAssetRegex = /^(native|C[A-Z2-7]{55})$/;
var Base64EncodedRegex = /^[A-Za-z0-9+/]*={0,2}$/;
var isNonNegativeIntegerString = (value) => /^\d+$/.test(value) && Number.isInteger(Number(value)) && Number(value) >= 0;
var StellarNetworkSchema = z.enum(stellarNetworks);
var PaymentRequirementsSchema = z.object({
  scheme: z.enum(schemes),
  network: StellarNetworkSchema,
  maxAmountRequired: z.string().refine(isNonNegativeIntegerString, {
    message: "maxAmountRequired must be a non-negative integer string"
  }),
  resource: z.string().url({ message: "resource must be a valid URL" }),
  description: z.string(),
  mimeType: z.string(),
  outputSchema: z.record(z.any()).optional().nullable(),
  payTo: z.string().regex(StellarAddressRegex, {
    message: "payTo must be a valid Stellar address (G...)"
  }),
  maxTimeoutSeconds: z.number().int().positive(),
  asset: z.string().regex(StellarAssetRegex, {
    message: 'asset must be "native" or a valid Stellar contract address (C...)'
  }),
  extra: z.record(z.any()).optional().nullable()
});
var StellarPayloadSchema = z.object({
  signedTxXdr: z.string().regex(Base64EncodedRegex, {
    message: "signedTxXdr must be valid base64"
  }),
  sourceAccount: z.string().regex(StellarAddressRegex, {
    message: "sourceAccount must be a valid Stellar address (G...)"
  }),
  amount: z.string().refine(isNonNegativeIntegerString, {
    message: "amount must be a non-negative integer string (stroops)"
  }),
  destination: z.string().regex(StellarAddressRegex, {
    message: "destination must be a valid Stellar address (G...)"
  }),
  asset: z.string().regex(StellarAssetRegex, {
    message: 'asset must be "native" or a valid Stellar contract address (C...)'
  }),
  validUntilLedger: z.number().int().positive(),
  nonce: z.string().min(1, { message: "nonce is required" })
});
var PaymentPayloadSchema = z.object({
  x402Version: z.number().refine((val) => x402Versions.includes(val), {
    message: "x402Version must be 1"
  }),
  scheme: z.enum(schemes),
  network: StellarNetworkSchema,
  payload: StellarPayloadSchema
});
var VerifyResponseSchema = z.object({
  isValid: z.boolean(),
  invalidReason: z.string().optional(),
  payer: z.string().optional()
});
var SettleResponseSchema = z.object({
  success: z.boolean(),
  errorReason: z.string().optional(),
  payer: z.string().optional(),
  transaction: z.string(),
  network: z.string()
});
var SupportedPaymentKindSchema = z.object({
  x402Version: z.number(),
  scheme: z.string(),
  network: z.string(),
  extra: z.record(z.any()).optional()
});

// src/core/network.ts
var STELLAR_NETWORKS = {
  "stellar:testnet": {
    horizonUrl: "https://horizon-testnet.stellar.org",
    sorobanRpcUrl: "https://soroban-testnet.stellar.org",
    networkPassphrase: "Test SDF Network ; September 2015"
  },
  "stellar:pubnet": {
    horizonUrl: "https://horizon.stellar.org",
    sorobanRpcUrl: "https://soroban.mainnet.stellar.org",
    networkPassphrase: "Public Global Stellar Network ; September 2015"
  }
};
var FRIENDBOT_URL = "https://friendbot.stellar.org";
var COINBASE_FACILITATOR_URL = "https://www.x402.org/facilitator";
var OPENZEPPELIN_TESTNET_FACILITATOR_URL = "https://channels.openzeppelin.com/x402/testnet";
var OPENZEPPELIN_PUBNET_FACILITATOR_URL = "https://channels.openzeppelin.com/x402";
var DEFAULT_FACILITATOR_URL = COINBASE_FACILITATOR_URL;
var USDC_ASSET_CODE = "USDC";
function getNetworkPassphrase(network) {
  return STELLAR_NETWORKS[network].networkPassphrase;
}
function getRpcUrl(network, customUrl) {
  if (customUrl) return customUrl;
  return STELLAR_NETWORKS[network].sorobanRpcUrl;
}
function getHorizonUrl(network, customUrl) {
  if (customUrl) return customUrl;
  return STELLAR_NETWORKS[network].horizonUrl;
}
function getFacilitatorUrl(network, provider = "coinbase", customUrl) {
  if (customUrl) return customUrl;
  if (provider === "openzeppelin") {
    return network === "stellar:testnet" ? OPENZEPPELIN_TESTNET_FACILITATOR_URL : OPENZEPPELIN_PUBNET_FACILITATOR_URL;
  }
  return COINBASE_FACILITATOR_URL;
}

// src/core/tokens.ts
var STELLAR_TOKENS = {
  "stellar:testnet": {
    USDC: {
      address: "CBIELTK6YBZJU5UP2WWQEUCYKLPU6AUNZ2BQ4WWFEIE3USCIHMXQDAMA",
      decimals: 7,
      symbol: "USDC",
      name: "USD Coin",
      issuer: "GBBD47IF6LWK7P7MDEVSCWR7DPUWV3NY3DTQEVFL4NAT4AQH3ZLLFLA5"
    }
  },
  "stellar:pubnet": {
    USDC: {
      address: "CCW67TSZV3SSS2HXMBQ5JFGCKJNXKZM7UQUWUZPUTHXSTZLEO7SJMI75",
      decimals: 7,
      symbol: "USDC",
      name: "USD Coin",
      issuer: "GA5ZSEJYB37JRC5AVCIA5MOP4RHTM335X2KGX3IHOJAPP5RE34K4KZVN"
    }
  }
};
function getTokenByAddress(network, address) {
  const tokens = STELLAR_TOKENS[network];
  return Object.values(tokens).find((t) => t.address === address);
}
function getTokenBySymbol(network, symbol) {
  return STELLAR_TOKENS[network][symbol];
}
function isSacToken(asset) {
  return /^C[A-Z2-7]{55}$/.test(asset);
}
function isNativeAsset(asset) {
  return asset === "native";
}

// src/core/base64.ts
function safeBase64Decode(str) {
  try {
    if (typeof Buffer !== "undefined") {
      return Buffer.from(str, "base64").toString("utf-8");
    }
    return atob(str);
  } catch {
    throw new Error("Invalid base64 string");
  }
}
function safeBase64Encode(str) {
  if (typeof Buffer !== "undefined") {
    return Buffer.from(str, "utf-8").toString("base64");
  }
  return btoa(str);
}
function encodePaymentHeader(payload) {
  return safeBase64Encode(JSON.stringify(payload));
}
function decodePaymentHeader(header) {
  const decoded = safeBase64Decode(header);
  return JSON.parse(decoded);
}

// src/core/json.ts
function toJsonSafe(obj) {
  return JSON.parse(
    JSON.stringify(
      obj,
      (_key, value) => typeof value === "bigint" ? value.toString() : value
    )
  );
}

// src/core/facilitator.ts
function useFacilitator(facilitator) {
  const baseUrl = facilitator?.url || COINBASE_FACILITATOR_URL;
  async function verify(payload, paymentRequirements) {
    let headers = { "Content-Type": "application/json" };
    if (facilitator?.createAuthHeaders) {
      const authHeaders = await facilitator.createAuthHeaders();
      headers = { ...headers, ...authHeaders.verify };
    }
    const res = await fetch(`${baseUrl}/verify`, {
      method: "POST",
      headers,
      body: JSON.stringify({
        x402Version: payload.x402Version,
        paymentPayload: toJsonSafe(payload),
        paymentRequirements: toJsonSafe(paymentRequirements)
      })
    });
    if (res.status !== 200) {
      let errorMessage = `Failed to verify payment: ${res.statusText}`;
      try {
        const errorData = await res.json();
        if (errorData.error) errorMessage = errorData.error;
      } catch {
      }
      throw new Error(errorMessage);
    }
    return await res.json();
  }
  async function settle(payload, paymentRequirements) {
    let headers = { "Content-Type": "application/json" };
    if (facilitator?.createAuthHeaders) {
      const authHeaders = await facilitator.createAuthHeaders();
      headers = { ...headers, ...authHeaders.settle };
    }
    const res = await fetch(`${baseUrl}/settle`, {
      method: "POST",
      headers,
      body: JSON.stringify({
        x402Version: payload.x402Version,
        paymentPayload: toJsonSafe(payload),
        paymentRequirements: toJsonSafe(paymentRequirements)
      })
    });
    if (res.status !== 200) {
      let errorMessage = `Failed to settle payment: ${res.status} ${res.statusText}`;
      try {
        const errorData = await res.json();
        if (errorData.error) errorMessage = errorData.error;
      } catch {
      }
      throw new Error(errorMessage);
    }
    return await res.json();
  }
  async function supported() {
    let headers = { "Content-Type": "application/json" };
    if (facilitator?.createAuthHeaders) {
      const authHeaders = await facilitator.createAuthHeaders();
      headers = { ...headers, ...authHeaders.supported };
    }
    const res = await fetch(`${baseUrl}/supported`, {
      method: "GET",
      headers
    });
    if (res.status !== 200) {
      throw new Error(`Failed to get supported payment kinds: ${res.statusText}`);
    }
    return await res.json();
  }
  return { verify, settle, supported };
}
export {
  Base64EncodedRegex,
  COINBASE_FACILITATOR_URL,
  DEFAULT_FACILITATOR_URL,
  FRIENDBOT_URL,
  OPENZEPPELIN_PUBNET_FACILITATOR_URL,
  OPENZEPPELIN_TESTNET_FACILITATOR_URL,
  PaymentPayloadSchema,
  PaymentRequirementsSchema,
  STELLAR_NETWORKS,
  STELLAR_TOKENS,
  SettleResponseSchema,
  StellarAddressRegex,
  StellarAssetRegex,
  StellarContractRegex,
  StellarNetworkSchema,
  StellarPayloadSchema,
  SupportedPaymentKindSchema,
  USDC_ASSET_CODE,
  VerifyResponseSchema,
  decodePaymentHeader,
  encodePaymentHeader,
  getFacilitatorUrl,
  getHorizonUrl,
  getNetworkPassphrase,
  getRpcUrl,
  getTokenByAddress,
  getTokenBySymbol,
  isNativeAsset,
  isSacToken,
  safeBase64Decode,
  safeBase64Encode,
  schemes,
  stellarNetworks,
  toJsonSafe,
  useFacilitator,
  x402Versions
};
//# sourceMappingURL=index.js.map