import {
  PaymentRequirementsSchema,
  type PaymentRequirements,
  decodePaymentHeader,
} from "../core/index.js";
import {
  createPaymentHeader,
  selectPaymentRequirements,
  type StellarSigner,
  type PaymentRequirementsSelector,
} from "../client/index.js";

export interface WrapFetchOptions {
  maxAmount?: bigint;
  requirementSelector?: PaymentRequirementsSelector;
}

export interface PaymentResponse {
  success: boolean;
  transaction: string;
  network: string;
  payer: string;
}

export function wrapFetchWithPayment(
  fetch: typeof globalThis.fetch,
  signer: StellarSigner,
  options: WrapFetchOptions = {},
) {
  const { maxAmount = BigInt(10_000_000), requirementSelector = selectPaymentRequirements } = options;

  return async (input: string | URL | globalThis.Request, init?: RequestInit): Promise<Response> => {
    const response = await fetch(input, init);

    if (response.status !== 402) {
      return response;
    }

    let x402Response: { x402Version: number; accepts: unknown[] };
    try {
      x402Response = (await response.json()) as { x402Version: number; accepts: unknown[] };
    } catch {
      throw new Error("Failed to parse 402 response body");
    }

    if (!x402Response.accepts || !Array.isArray(x402Response.accepts)) {
      throw new Error("402 response missing 'accepts' array");
    }

    const parsedRequirements = x402Response.accepts.map((req) =>
      PaymentRequirementsSchema.parse(req),
    );

    let selectedRequirement: PaymentRequirements;
    try {
      selectedRequirement = requirementSelector(parsedRequirements);
    } catch {
      throw new Error("No Stellar payment requirements found in 402 response");
    }

    const requiredAmount = BigInt(selectedRequirement.maxAmountRequired);
    if (requiredAmount > maxAmount) {
      throw new Error(
        `Payment amount ${requiredAmount} exceeds maximum allowed ${maxAmount}`,
      );
    }

    const retryHeader = init?.headers
      ? new Headers(init.headers).get("X-402-RETRY")
      : null;
    if (retryHeader === "true") {
      throw new Error("Payment already attempted - possible infinite loop");
    }

    const paymentHeader = await createPaymentHeader({
      signer,
      x402Version: x402Response.x402Version,
      paymentRequirements: selectedRequirement,
    });

    const existingHeaders: Record<string, string> = {};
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

    const retryInit: RequestInit = {
      ...init,
      headers: {
        ...existingHeaders,
        "X-PAYMENT": paymentHeader,
        "X-402-RETRY": "true",
      },
    };

    return fetch(input, retryInit);
  };
}

export function decodePaymentResponse(response: Response): PaymentResponse | null {
  const header = response.headers.get("X-PAYMENT-RESPONSE");
  if (!header) return null;

  try {
    return decodePaymentHeader<PaymentResponse>(header);
  } catch {
    return null;
  }
}

export type { StellarSigner, PaymentRequirementsSelector } from "../client/index.js";
export { createKeypairSigner, createFreighterSigner } from "../client/index.js";
