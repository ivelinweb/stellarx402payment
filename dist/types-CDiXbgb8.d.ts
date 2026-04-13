import { z } from 'zod';

declare const schemes: readonly ["exact"];
declare const x402Versions: readonly [1];
declare const stellarNetworks: readonly ["stellar:testnet", "stellar:pubnet"];
declare const StellarAddressRegex: RegExp;
declare const StellarContractRegex: RegExp;
declare const StellarAssetRegex: RegExp;
declare const Base64EncodedRegex: RegExp;
declare const StellarNetworkSchema: z.ZodEnum<["stellar:testnet", "stellar:pubnet"]>;
type StellarNetwork = z.infer<typeof StellarNetworkSchema>;
declare const PaymentRequirementsSchema: z.ZodObject<{
    scheme: z.ZodEnum<["exact"]>;
    network: z.ZodEnum<["stellar:testnet", "stellar:pubnet"]>;
    maxAmountRequired: z.ZodEffects<z.ZodString, string, string>;
    resource: z.ZodString;
    description: z.ZodString;
    mimeType: z.ZodString;
    outputSchema: z.ZodNullable<z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodAny>>>;
    payTo: z.ZodString;
    maxTimeoutSeconds: z.ZodNumber;
    asset: z.ZodString;
    extra: z.ZodNullable<z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodAny>>>;
}, "strip", z.ZodTypeAny, {
    scheme: "exact";
    network: "stellar:testnet" | "stellar:pubnet";
    maxAmountRequired: string;
    resource: string;
    description: string;
    mimeType: string;
    payTo: string;
    maxTimeoutSeconds: number;
    asset: string;
    outputSchema?: Record<string, any> | null | undefined;
    extra?: Record<string, any> | null | undefined;
}, {
    scheme: "exact";
    network: "stellar:testnet" | "stellar:pubnet";
    maxAmountRequired: string;
    resource: string;
    description: string;
    mimeType: string;
    payTo: string;
    maxTimeoutSeconds: number;
    asset: string;
    outputSchema?: Record<string, any> | null | undefined;
    extra?: Record<string, any> | null | undefined;
}>;
declare const StellarPayloadSchema: z.ZodObject<{
    signedTxXdr: z.ZodString;
    sourceAccount: z.ZodString;
    amount: z.ZodEffects<z.ZodString, string, string>;
    destination: z.ZodString;
    asset: z.ZodString;
    validUntilLedger: z.ZodNumber;
    nonce: z.ZodString;
}, "strip", z.ZodTypeAny, {
    asset: string;
    signedTxXdr: string;
    sourceAccount: string;
    amount: string;
    destination: string;
    validUntilLedger: number;
    nonce: string;
}, {
    asset: string;
    signedTxXdr: string;
    sourceAccount: string;
    amount: string;
    destination: string;
    validUntilLedger: number;
    nonce: string;
}>;
declare const PaymentPayloadSchema: z.ZodObject<{
    x402Version: z.ZodEffects<z.ZodNumber, number, number>;
    scheme: z.ZodEnum<["exact"]>;
    network: z.ZodEnum<["stellar:testnet", "stellar:pubnet"]>;
    payload: z.ZodObject<{
        signedTxXdr: z.ZodString;
        sourceAccount: z.ZodString;
        amount: z.ZodEffects<z.ZodString, string, string>;
        destination: z.ZodString;
        asset: z.ZodString;
        validUntilLedger: z.ZodNumber;
        nonce: z.ZodString;
    }, "strip", z.ZodTypeAny, {
        asset: string;
        signedTxXdr: string;
        sourceAccount: string;
        amount: string;
        destination: string;
        validUntilLedger: number;
        nonce: string;
    }, {
        asset: string;
        signedTxXdr: string;
        sourceAccount: string;
        amount: string;
        destination: string;
        validUntilLedger: number;
        nonce: string;
    }>;
}, "strip", z.ZodTypeAny, {
    scheme: "exact";
    network: "stellar:testnet" | "stellar:pubnet";
    x402Version: number;
    payload: {
        asset: string;
        signedTxXdr: string;
        sourceAccount: string;
        amount: string;
        destination: string;
        validUntilLedger: number;
        nonce: string;
    };
}, {
    scheme: "exact";
    network: "stellar:testnet" | "stellar:pubnet";
    x402Version: number;
    payload: {
        asset: string;
        signedTxXdr: string;
        sourceAccount: string;
        amount: string;
        destination: string;
        validUntilLedger: number;
        nonce: string;
    };
}>;
declare const VerifyResponseSchema: z.ZodObject<{
    isValid: z.ZodBoolean;
    invalidReason: z.ZodOptional<z.ZodString>;
    payer: z.ZodOptional<z.ZodString>;
}, "strip", z.ZodTypeAny, {
    isValid: boolean;
    invalidReason?: string | undefined;
    payer?: string | undefined;
}, {
    isValid: boolean;
    invalidReason?: string | undefined;
    payer?: string | undefined;
}>;
declare const SettleResponseSchema: z.ZodObject<{
    success: z.ZodBoolean;
    errorReason: z.ZodOptional<z.ZodString>;
    payer: z.ZodOptional<z.ZodString>;
    transaction: z.ZodString;
    network: z.ZodString;
}, "strip", z.ZodTypeAny, {
    network: string;
    success: boolean;
    transaction: string;
    payer?: string | undefined;
    errorReason?: string | undefined;
}, {
    network: string;
    success: boolean;
    transaction: string;
    payer?: string | undefined;
    errorReason?: string | undefined;
}>;
declare const SupportedPaymentKindSchema: z.ZodObject<{
    x402Version: z.ZodNumber;
    scheme: z.ZodString;
    network: z.ZodString;
    extra: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodAny>>;
}, "strip", z.ZodTypeAny, {
    scheme: string;
    network: string;
    x402Version: number;
    extra?: Record<string, any> | undefined;
}, {
    scheme: string;
    network: string;
    x402Version: number;
    extra?: Record<string, any> | undefined;
}>;
type PaymentRequirements = z.infer<typeof PaymentRequirementsSchema>;
type StellarPayload = z.infer<typeof StellarPayloadSchema>;
type PaymentPayload = z.infer<typeof PaymentPayloadSchema>;
type VerifyResponse = z.infer<typeof VerifyResponseSchema>;
type SettleResponse = z.infer<typeof SettleResponseSchema>;
type SupportedPaymentKind = z.infer<typeof SupportedPaymentKindSchema>;

export { Base64EncodedRegex as B, type PaymentPayload as P, type SettleResponse as S, type VerifyResponse as V, PaymentPayloadSchema as a, type PaymentRequirements as b, PaymentRequirementsSchema as c, SettleResponseSchema as d, StellarAddressRegex as e, StellarAssetRegex as f, StellarContractRegex as g, type StellarNetwork as h, StellarNetworkSchema as i, type StellarPayload as j, StellarPayloadSchema as k, type SupportedPaymentKind as l, SupportedPaymentKindSchema as m, VerifyResponseSchema as n, stellarNetworks as o, schemes as s, x402Versions as x };
