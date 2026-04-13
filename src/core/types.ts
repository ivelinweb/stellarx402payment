import { z } from "zod";

export const schemes = ["exact"] as const;
export const x402Versions = [1] as const;
export const stellarNetworks = ["stellar:testnet", "stellar:pubnet"] as const;

export const StellarAddressRegex = /^G[A-Z2-7]{55}$/;
export const StellarContractRegex = /^C[A-Z2-7]{55}$/;
export const StellarAssetRegex = /^(native|C[A-Z2-7]{55})$/;
export const Base64EncodedRegex = /^[A-Za-z0-9+/]*={0,2}$/;

const isNonNegativeIntegerString = (value: string): boolean =>
  /^\d+$/.test(value) && Number.isInteger(Number(value)) && Number(value) >= 0;

export const StellarNetworkSchema = z.enum(stellarNetworks);
export type StellarNetwork = z.infer<typeof StellarNetworkSchema>;

export const PaymentRequirementsSchema = z.object({
  scheme: z.enum(schemes),
  network: StellarNetworkSchema,
  maxAmountRequired: z.string().refine(isNonNegativeIntegerString, {
    message: "maxAmountRequired must be a non-negative integer string",
  }),
  resource: z.string().url({ message: "resource must be a valid URL" }),
  description: z.string(),
  mimeType: z.string(),
  outputSchema: z.record(z.any()).optional().nullable(),
  payTo: z.string().regex(StellarAddressRegex, {
    message: "payTo must be a valid Stellar address (G...)",
  }),
  maxTimeoutSeconds: z.number().int().positive(),
  asset: z.string().regex(StellarAssetRegex, {
    message: 'asset must be "native" or a valid Stellar contract address (C...)',
  }),
  extra: z.record(z.any()).optional().nullable(),
});

export const StellarPayloadSchema = z.object({
  signedTxXdr: z.string().regex(Base64EncodedRegex, {
    message: "signedTxXdr must be valid base64",
  }),
  sourceAccount: z.string().regex(StellarAddressRegex, {
    message: "sourceAccount must be a valid Stellar address (G...)",
  }),
  amount: z.string().refine(isNonNegativeIntegerString, {
    message: "amount must be a non-negative integer string (stroops)",
  }),
  destination: z.string().regex(StellarAddressRegex, {
    message: "destination must be a valid Stellar address (G...)",
  }),
  asset: z.string().regex(StellarAssetRegex, {
    message: 'asset must be "native" or a valid Stellar contract address (C...)',
  }),
  validUntilLedger: z.number().int().positive(),
  nonce: z.string().min(1, { message: "nonce is required" }),
});

export const PaymentPayloadSchema = z.object({
  x402Version: z.number().refine((val) => x402Versions.includes(val as 1), {
    message: "x402Version must be 1",
  }),
  scheme: z.enum(schemes),
  network: StellarNetworkSchema,
  payload: StellarPayloadSchema,
});

export const VerifyResponseSchema = z.object({
  isValid: z.boolean(),
  invalidReason: z.string().optional(),
  payer: z.string().optional(),
});

export const SettleResponseSchema = z.object({
  success: z.boolean(),
  errorReason: z.string().optional(),
  payer: z.string().optional(),
  transaction: z.string(),
  network: z.string(),
});

export const SupportedPaymentKindSchema = z.object({
  x402Version: z.number(),
  scheme: z.string(),
  network: z.string(),
  extra: z.record(z.any()).optional(),
});

export type PaymentRequirements = z.infer<typeof PaymentRequirementsSchema>;
export type StellarPayload = z.infer<typeof StellarPayloadSchema>;
export type PaymentPayload = z.infer<typeof PaymentPayloadSchema>;
export type VerifyResponse = z.infer<typeof VerifyResponseSchema>;
export type SettleResponse = z.infer<typeof SettleResponseSchema>;
export type SupportedPaymentKind = z.infer<typeof SupportedPaymentKindSchema>;
