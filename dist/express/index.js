// src/core/types.ts
import { z } from "zod";
var schemes = ["exact"];
var x402Versions = [1];
var stellarNetworks = ["stellar:testnet", "stellar:pubnet"];
var StellarAddressRegex = /^G[A-Z2-7]{55}$/;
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
var COINBASE_FACILITATOR_URL = "https://www.x402.org/facilitator";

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

// src/express/index.ts
function priceToStroops(price) {
  const num = parseFloat(price);
  if (isNaN(num) || num < 0) {
    throw new Error(`Invalid price: ${price}`);
  }
  const stroops = Math.round(num * 1e7);
  return stroops.toString();
}
function isBrowserRequest(req) {
  const acceptHeader = req.get("Accept") || "";
  const userAgent = req.get("User-Agent") || "";
  return acceptHeader.includes("text/html") && userAgent.includes("Mozilla");
}
function paymentMiddleware(config) {
  const {
    payTo,
    routes,
    facilitator,
    network = "stellar:testnet",
    asset = "native"
  } = config;
  if (!StellarAddressRegex.test(payTo)) {
    throw new Error(`Invalid payTo address: ${payTo}`);
  }
  const { verify, settle } = useFacilitator(facilitator);
  return async function paymentMiddlewareHandler(req, res, next) {
    let matchingConfig = null;
    for (const [pattern, routeConfig] of Object.entries(routes)) {
      const methodMatch = pattern.match(/^(\w+)\s+/);
      const method = methodMatch ? methodMatch[1] : null;
      const pathPattern = method ? pattern.slice(methodMatch[0].length) : pattern;
      if (method && method !== req.method) continue;
      if (pathPattern.includes("*")) {
        const regex = new RegExp("^" + pathPattern.replace(/\*/g, ".*") + "$");
        if (regex.test(req.path)) {
          matchingConfig = routeConfig;
          break;
        }
      } else if (req.path === pathPattern) {
        matchingConfig = routeConfig;
        break;
      }
    }
    if (!matchingConfig) {
      return next();
    }
    const routeAsset = matchingConfig.asset || asset;
    const paymentRequirements = {
      scheme: "exact",
      network,
      maxAmountRequired: priceToStroops(matchingConfig.price),
      resource: `${req.protocol}://${req.get("host")}${req.path}`,
      description: matchingConfig.description || `Payment for ${req.path}`,
      mimeType: matchingConfig.mimeType || "application/json",
      payTo,
      maxTimeoutSeconds: matchingConfig.maxTimeoutSeconds || 300,
      asset: routeAsset
    };
    const paymentHeader = req.get("X-PAYMENT");
    if (!paymentHeader) {
      if (isBrowserRequest(req)) {
        res.status(402).type("html").send(
          `<html><body><h1>Payment Required</h1><p>This resource costs ${matchingConfig.price} ${routeAsset === "native" ? "XLM" : "USDC"} on Stellar.</p><pre>${JSON.stringify({ x402Version: 1, error: "Payment Required", accepts: [paymentRequirements] }, null, 2)}</pre></body></html>`
        );
        return;
      }
      res.status(402).json({
        x402Version: 1,
        error: "Payment Required",
        accepts: [paymentRequirements]
      });
      return;
    }
    let paymentPayload;
    try {
      paymentPayload = decodePaymentHeader(paymentHeader);
    } catch {
      res.status(402).json({
        x402Version: 1,
        error: "Invalid payment header",
        accepts: [paymentRequirements]
      });
      return;
    }
    try {
      const verifyResult = await verify(paymentPayload, paymentRequirements);
      if (!verifyResult.isValid) {
        res.status(402).json({
          x402Version: 1,
          error: verifyResult.invalidReason || "Payment verification failed",
          accepts: [paymentRequirements],
          payer: verifyResult.payer
        });
        return;
      }
      req.x402Payment = {
        payload: paymentPayload,
        requirements: paymentRequirements
      };
      res.on("finish", () => {
        if (res.statusCode < 400) {
          settle(paymentPayload, paymentRequirements).then((settleResult) => {
            if (settleResult.success) {
              res.setHeader(
                "X-PAYMENT-RESPONSE",
                encodePaymentHeader({
                  success: true,
                  transaction: settleResult.transaction,
                  network: settleResult.network,
                  payer: settleResult.payer || paymentPayload.payload.sourceAccount
                })
              );
            }
          }).catch(() => {
          });
        }
      });
      next();
    } catch (error) {
      res.status(402).json({
        x402Version: 1,
        error: error instanceof Error ? error.message : "Verification failed",
        accepts: [paymentRequirements]
      });
    }
  };
}
export {
  paymentMiddleware
};
//# sourceMappingURL=index.js.map