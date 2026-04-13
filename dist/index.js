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

// src/client/types.ts
function createKeypairSigner(keypair) {
  return { type: "keypair", keypair };
}
function createFreighterSigner() {
  return { type: "freighter" };
}
function isKeypairSigner(signer) {
  return signer.type === "keypair";
}
function isFreighterSigner(signer) {
  return signer.type === "freighter";
}

// src/client/prepare.ts
import * as Stellar from "@stellar/stellar-sdk";
async function preparePaymentHeader(options) {
  const { paymentRequirements } = options;
  const network = paymentRequirements.network;
  const networkConfig = STELLAR_NETWORKS[network];
  if (!networkConfig) {
    throw new Error(`Unsupported network: ${network}`);
  }
  if (isNativeAsset(paymentRequirements.asset)) {
    return prepareNativeXlmPayment(options, networkConfig);
  } else {
    return prepareSacTokenPayment(options, networkConfig);
  }
}
async function prepareNativeXlmPayment(options, networkConfig) {
  const { sourceAccount, paymentRequirements, timeoutSeconds } = options;
  const network = paymentRequirements.network;
  const server = new Stellar.Horizon.Server(networkConfig.horizonUrl);
  const account = await server.loadAccount(sourceAccount);
  const nonce = crypto.randomUUID();
  const timeout = timeoutSeconds || paymentRequirements.maxTimeoutSeconds || 300;
  const txBuilder = new Stellar.TransactionBuilder(account, {
    fee: "100",
    networkPassphrase: networkConfig.networkPassphrase
  });
  txBuilder.addOperation(
    Stellar.Operation.payment({
      destination: paymentRequirements.payTo,
      asset: Stellar.Asset.native(),
      amount: (BigInt(paymentRequirements.maxAmountRequired) / BigInt(1e7)).toString() + "." + (BigInt(paymentRequirements.maxAmountRequired) % BigInt(1e7)).toString().padStart(7, "0")
    })
  );
  txBuilder.setTimeout(timeout);
  const tx = txBuilder.build();
  const ledgerResponse = await server.ledgers().order("desc").limit(1).call();
  const currentLedger = ledgerResponse.records[0].sequence;
  const validUntilLedger = currentLedger + Math.ceil(timeout / 5);
  return {
    x402Version: 1,
    scheme: "exact",
    network,
    payload: {
      unsignedTxXdr: tx.toXDR(),
      sourceAccount,
      amount: paymentRequirements.maxAmountRequired,
      destination: paymentRequirements.payTo,
      asset: paymentRequirements.asset,
      validUntilLedger,
      nonce
    }
  };
}
async function prepareSacTokenPayment(options, networkConfig) {
  const { sourceAccount, paymentRequirements } = options;
  const network = paymentRequirements.network;
  const tx = await Stellar.contract.AssembledTransaction.build({
    contractId: paymentRequirements.asset,
    method: "transfer",
    args: [
      Stellar.nativeToScVal(sourceAccount, { type: "address" }),
      Stellar.nativeToScVal(paymentRequirements.payTo, { type: "address" }),
      Stellar.nativeToScVal(paymentRequirements.maxAmountRequired, { type: "i128" })
    ],
    networkPassphrase: networkConfig.networkPassphrase,
    rpcUrl: networkConfig.sorobanRpcUrl,
    publicKey: sourceAccount,
    parseResultXdr: (result) => result
  });
  if (!tx.built) {
    throw new Error("Failed to build SAC token transfer transaction");
  }
  return {
    x402Version: 1,
    scheme: "exact",
    network,
    payload: {
      transaction: tx.built.toXDR()
    }
  };
}

// src/client/sign.ts
import * as Stellar2 from "@stellar/stellar-sdk";
function isSacTokenPayload(payload) {
  return "transaction" in payload.payload;
}
async function signPaymentHeader(unsignedPayload, signer) {
  const network = unsignedPayload.network;
  const networkConfig = STELLAR_NETWORKS[network];
  if (!networkConfig) {
    throw new Error(`Unsupported network: ${network}`);
  }
  if (isSacTokenPayload(unsignedPayload)) {
    return signSacTokenPayload(unsignedPayload, signer, networkConfig);
  }
  return signNativeXlmPayload(unsignedPayload, signer, networkConfig);
}
async function signWithKeypair(xdr, signer, passphrase) {
  const tx = Stellar2.TransactionBuilder.fromXDR(xdr, passphrase);
  if (tx instanceof Stellar2.FeeBumpTransaction) {
    throw new Error("Fee bump transactions cannot be signed directly by keypair");
  }
  tx.sign(signer.keypair);
  return tx.toXDR();
}
async function signNativeXlmPayload(unsignedPayload, signer, networkConfig) {
  let signedTxXdr;
  if (isKeypairSigner(signer)) {
    signedTxXdr = await signWithKeypair(
      unsignedPayload.payload.unsignedTxXdr,
      signer,
      networkConfig.networkPassphrase
    );
  } else if (isFreighterSigner(signer)) {
    throw new Error("Freighter signing is only available in browser environments");
  } else {
    throw new Error("Unknown signer type");
  }
  return {
    x402Version: unsignedPayload.x402Version,
    scheme: unsignedPayload.scheme,
    network: unsignedPayload.network,
    payload: {
      signedTxXdr,
      sourceAccount: unsignedPayload.payload.sourceAccount,
      amount: unsignedPayload.payload.amount,
      destination: unsignedPayload.payload.destination,
      asset: unsignedPayload.payload.asset,
      validUntilLedger: unsignedPayload.payload.validUntilLedger,
      nonce: unsignedPayload.payload.nonce
    }
  };
}
async function signSacTokenPayload(unsignedPayload, signer, networkConfig) {
  let signedTxXdr;
  if (isKeypairSigner(signer)) {
    signedTxXdr = await signWithKeypair(
      unsignedPayload.payload.transaction,
      signer,
      networkConfig.networkPassphrase
    );
  } else if (isFreighterSigner(signer)) {
    throw new Error("Freighter signing is only available in browser environments");
  } else {
    throw new Error("Unknown signer type");
  }
  const tx = Stellar2.TransactionBuilder.fromXDR(signedTxXdr, networkConfig.networkPassphrase);
  const sourceAccount = tx instanceof Stellar2.FeeBumpTransaction ? tx.innerTransaction.source : tx.source;
  return {
    x402Version: unsignedPayload.x402Version,
    scheme: unsignedPayload.scheme,
    network: unsignedPayload.network,
    payload: {
      signedTxXdr,
      sourceAccount,
      amount: "0",
      destination: "",
      asset: "",
      validUntilLedger: 0,
      nonce: ""
    }
  };
}

// src/client/select.ts
function selectPaymentRequirements(requirements, network, scheme = "exact") {
  let filtered = requirements.filter((r) => r.scheme === scheme);
  if (network) {
    const networks = Array.isArray(network) ? network : [network];
    filtered = filtered.filter((r) => networks.includes(r.network));
  }
  const stellarNetworks2 = ["stellar:testnet", "stellar:pubnet"];
  filtered = filtered.filter((r) => stellarNetworks2.includes(r.network));
  if (filtered.length === 0) {
    throw new Error(
      `No matching payment requirements found for scheme=${scheme}, network=${network || "any stellar"}`
    );
  }
  return filtered[0];
}
function selectPaymentRequirementsWithPreference(requirements, preferredNetworks = ["stellar:pubnet", "stellar:testnet"], scheme = "exact") {
  const stellarRequirements = requirements.filter(
    (r) => r.scheme === scheme && (r.network === "stellar:testnet" || r.network === "stellar:pubnet")
  );
  if (stellarRequirements.length === 0) {
    throw new Error(`No Stellar payment requirements found for scheme=${scheme}`);
  }
  for (const net of preferredNetworks) {
    const match = stellarRequirements.find((r) => r.network === net);
    if (match) return match;
  }
  return stellarRequirements[0];
}

// src/client/index.ts
async function createPaymentHeader(options) {
  const { signer, x402Version = 1, paymentRequirements, timeoutSeconds } = options;
  if (x402Version !== 1) {
    throw new Error(`Unsupported x402Version: ${x402Version}`);
  }
  let sourceAccount;
  if (isKeypairSigner(signer)) {
    sourceAccount = signer.keypair.publicKey();
  } else if (isFreighterSigner(signer)) {
    throw new Error("Freighter signing is only available in browser environments");
  } else {
    throw new Error("Unknown signer type");
  }
  const unsignedPayload = await preparePaymentHeader({
    sourceAccount,
    paymentRequirements,
    timeoutSeconds
  });
  const signedPayload = await signPaymentHeader(unsignedPayload, signer);
  return encodePaymentHeader(signedPayload);
}
async function createPaymentPayload(options) {
  const { signer, paymentRequirements, timeoutSeconds } = options;
  let sourceAccount;
  if (isKeypairSigner(signer)) {
    sourceAccount = signer.keypair.publicKey();
  } else if (isFreighterSigner(signer)) {
    throw new Error("Freighter signing is only available in browser environments");
  } else {
    throw new Error("Unknown signer type");
  }
  const unsignedPayload = await preparePaymentHeader({
    sourceAccount,
    paymentRequirements,
    timeoutSeconds
  });
  return signPaymentHeader(unsignedPayload, signer);
}

// src/fetch/index.ts
function wrapFetchWithPayment(fetch2, signer, options = {}) {
  const { maxAmount = BigInt(1e7), requirementSelector = selectPaymentRequirements } = options;
  return async (input, init) => {
    const response = await fetch2(input, init);
    if (response.status !== 402) {
      return response;
    }
    let x402Response;
    try {
      x402Response = await response.json();
    } catch {
      throw new Error("Failed to parse 402 response body");
    }
    if (!x402Response.accepts || !Array.isArray(x402Response.accepts)) {
      throw new Error("402 response missing 'accepts' array");
    }
    const parsedRequirements = x402Response.accepts.map(
      (req) => PaymentRequirementsSchema.parse(req)
    );
    let selectedRequirement;
    try {
      selectedRequirement = requirementSelector(parsedRequirements);
    } catch {
      throw new Error("No Stellar payment requirements found in 402 response");
    }
    const requiredAmount = BigInt(selectedRequirement.maxAmountRequired);
    if (requiredAmount > maxAmount) {
      throw new Error(
        `Payment amount ${requiredAmount} exceeds maximum allowed ${maxAmount}`
      );
    }
    const retryHeader = init?.headers ? new Headers(init.headers).get("X-402-RETRY") : null;
    if (retryHeader === "true") {
      throw new Error("Payment already attempted - possible infinite loop");
    }
    const paymentHeader = await createPaymentHeader({
      signer,
      x402Version: x402Response.x402Version,
      paymentRequirements: selectedRequirement
    });
    const existingHeaders = {};
    if (init?.headers) {
      if (init.headers instanceof Headers) {
        init.headers.forEach((value, key) => {
          existingHeaders[key] = value;
        });
      } else if (Array.isArray(init.headers)) {
        init.headers.forEach(([key, value]) => {
          existingHeaders[key] = value;
        });
      } else {
        Object.assign(existingHeaders, init.headers);
      }
    }
    const retryInit = {
      ...init,
      headers: {
        ...existingHeaders,
        "X-PAYMENT": paymentHeader,
        "X-402-RETRY": "true"
      }
    };
    return fetch2(input, retryInit);
  };
}
function decodePaymentResponse(response) {
  const header = response.headers.get("X-PAYMENT-RESPONSE");
  if (!header) return null;
  try {
    return decodePaymentHeader(header);
  } catch {
    return null;
  }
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
  createFreighterSigner,
  createKeypairSigner,
  createPaymentHeader,
  createPaymentPayload,
  decodePaymentHeader,
  decodePaymentResponse,
  encodePaymentHeader,
  getFacilitatorUrl,
  getHorizonUrl,
  getNetworkPassphrase,
  getRpcUrl,
  getTokenByAddress,
  getTokenBySymbol,
  isFreighterSigner,
  isKeypairSigner,
  isNativeAsset,
  isSacToken,
  preparePaymentHeader,
  safeBase64Decode,
  safeBase64Encode,
  schemes,
  selectPaymentRequirements,
  selectPaymentRequirementsWithPreference,
  signPaymentHeader,
  stellarNetworks,
  toJsonSafe,
  useFacilitator,
  wrapFetchWithPayment,
  x402Versions
};
//# sourceMappingURL=index.js.map