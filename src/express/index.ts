import type { Request, Response, NextFunction, RequestHandler } from "express";
import {
  type PaymentRequirements,
  type PaymentPayload,
  useFacilitator,
  decodePaymentHeader,
  encodePaymentHeader,
  StellarAddressRegex,
  type StellarNetwork,
  type FacilitatorConfig,
} from "../core/index.js";

export interface RouteConfig {
  price: string;
  asset?: string;
  description?: string;
  mimeType?: string;
  maxTimeoutSeconds?: number;
}

export type RoutesConfig = Record<string, RouteConfig>;

export interface PaymentMiddlewareConfig {
  payTo: string;
  routes: RoutesConfig;
  facilitator?: FacilitatorConfig;
  network?: StellarNetwork;
  asset?: string;
}

function priceToStroops(price: string): string {
  const num = parseFloat(price);
  if (isNaN(num) || num < 0) {
    throw new Error(`Invalid price: ${price}`);
  }
  const stroops = Math.round(num * 10_000_000);
  return stroops.toString();
}

function isBrowserRequest(req: Request): boolean {
  const acceptHeader = req.get("Accept") || "";
  const userAgent = req.get("User-Agent") || "";
  return acceptHeader.includes("text/html") && userAgent.includes("Mozilla");
}

export function paymentMiddleware(config: PaymentMiddlewareConfig): RequestHandler {
  const {
    payTo,
    routes,
    facilitator,
    network = "stellar:testnet",
    asset = "native",
  } = config;

  if (!StellarAddressRegex.test(payTo)) {
    throw new Error(`Invalid payTo address: ${payTo}`);
  }

  const { verify, settle } = useFacilitator(facilitator);

  return async function paymentMiddlewareHandler(
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    let matchingConfig: RouteConfig | null = null;

    for (const [pattern, routeConfig] of Object.entries(routes)) {
      const methodMatch = pattern.match(/^(\w+)\s+/);
      const method = methodMatch ? methodMatch[1] : null;
      const pathPattern = method ? pattern.slice(methodMatch![0].length) : pattern;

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

    const paymentRequirements: PaymentRequirements = {
      scheme: "exact",
      network,
      maxAmountRequired: priceToStroops(matchingConfig.price),
      resource: `${req.protocol}://${req.get("host")}${req.path}`,
      description: matchingConfig.description || `Payment for ${req.path}`,
      mimeType: matchingConfig.mimeType || "application/json",
      payTo,
      maxTimeoutSeconds: matchingConfig.maxTimeoutSeconds || 300,
      asset: routeAsset,
    };

    const paymentHeader = req.get("X-PAYMENT");

    if (!paymentHeader) {
      if (isBrowserRequest(req)) {
        res.status(402).type("html").send(
          `<html><body><h1>Payment Required</h1><p>This resource costs ${matchingConfig.price} ${routeAsset === "native" ? "XLM" : "USDC"} on Stellar.</p><pre>${JSON.stringify({ x402Version: 1, error: "Payment Required", accepts: [paymentRequirements] }, null, 2)}</pre></body></html>`,
        );
        return;
      }

      res.status(402).json({
        x402Version: 1,
        error: "Payment Required",
        accepts: [paymentRequirements],
      });
      return;
    }

    let paymentPayload: PaymentPayload;
    try {
      paymentPayload = decodePaymentHeader<PaymentPayload>(paymentHeader);
    } catch {
      res.status(402).json({
        x402Version: 1,
        error: "Invalid payment header",
        accepts: [paymentRequirements],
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
          payer: verifyResult.payer,
        });
        return;
      }

      (req as any).x402Payment = {
        payload: paymentPayload,
        requirements: paymentRequirements,
      };

      res.on("finish", () => {
        if (res.statusCode < 400) {
          settle(paymentPayload, paymentRequirements)
            .then((settleResult) => {
              if (settleResult.success) {
                res.setHeader(
                  "X-PAYMENT-RESPONSE",
                  encodePaymentHeader({
                    success: true,
                    transaction: settleResult.transaction,
                    network: settleResult.network,
                    payer: settleResult.payer || paymentPayload.payload.sourceAccount,
                  }),
                );
              }
            })
            .catch(() => {});
        }
      });

      next();
    } catch (error) {
      res.status(402).json({
        x402Version: 1,
        error: error instanceof Error ? error.message : "Verification failed",
        accepts: [paymentRequirements],
      });
    }
  };
}

export { type StellarNetwork, type FacilitatorConfig } from "../core/index.js";
