import { b as PaymentRequirements, j as StellarPayload, P as PaymentPayload } from '../types-CDiXbgb8.js';
import { S as StellarSigner } from '../select-RkFHXOm0.js';
export { F as FreighterSigner, K as KeypairSigner, P as PaymentRequirementsSelector, c as createFreighterSigner, a as createKeypairSigner, i as isFreighterSigner, b as isKeypairSigner, s as selectPaymentRequirements, d as selectPaymentRequirementsWithPreference } from '../select-RkFHXOm0.js';
import 'zod';
import '@stellar/stellar-sdk';

interface UnsignedPaymentPayload {
    x402Version: number;
    scheme: "exact";
    network: string;
    payload: Omit<StellarPayload, "signedTxXdr"> & {
        unsignedTxXdr: string;
    };
}
interface SacTokenPayload {
    x402Version: number;
    scheme: "exact";
    network: string;
    payload: {
        transaction: string;
    };
}
interface PreparePaymentOptions {
    sourceAccount: string;
    paymentRequirements: PaymentRequirements;
    timeoutSeconds?: number;
}
declare function preparePaymentHeader(options: PreparePaymentOptions): Promise<UnsignedPaymentPayload | SacTokenPayload>;

declare function signPaymentHeader(unsignedPayload: UnsignedPaymentPayload | SacTokenPayload, signer: StellarSigner): Promise<PaymentPayload>;

interface CreatePaymentHeaderOptions {
    signer: StellarSigner;
    x402Version?: number;
    paymentRequirements: PaymentRequirements;
    timeoutSeconds?: number;
}
declare function createPaymentHeader(options: CreatePaymentHeaderOptions): Promise<string>;
declare function createPaymentPayload(options: CreatePaymentHeaderOptions): Promise<PaymentPayload>;

export { type CreatePaymentHeaderOptions, type PreparePaymentOptions, type SacTokenPayload, StellarSigner, type UnsignedPaymentPayload, createPaymentHeader, createPaymentPayload, preparePaymentHeader, signPaymentHeader };
