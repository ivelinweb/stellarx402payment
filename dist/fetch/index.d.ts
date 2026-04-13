import { P as PaymentRequirementsSelector, S as StellarSigner } from '../select-RkFHXOm0.js';
export { c as createFreighterSigner, a as createKeypairSigner } from '../select-RkFHXOm0.js';
import '@stellar/stellar-sdk';
import '../types-CDiXbgb8.js';
import 'zod';

interface WrapFetchOptions {
    maxAmount?: bigint;
    requirementSelector?: PaymentRequirementsSelector;
}
interface PaymentResponse {
    success: boolean;
    transaction: string;
    network: string;
    payer: string;
}
declare function wrapFetchWithPayment(fetch: typeof globalThis.fetch, signer: StellarSigner, options?: WrapFetchOptions): (input: string | URL | globalThis.Request, init?: RequestInit) => Promise<Response>;
declare function decodePaymentResponse(response: Response): PaymentResponse | null;

export { PaymentRequirementsSelector, type PaymentResponse, StellarSigner, type WrapFetchOptions, decodePaymentResponse, wrapFetchWithPayment };
