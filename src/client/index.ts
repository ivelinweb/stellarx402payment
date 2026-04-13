import {
  type PaymentRequirements,
  type PaymentPayload,
  encodePaymentHeader,
} from "../core/index.js";
import type { StellarSigner } from "./types.js";
import { isKeypairSigner, isFreighterSigner } from "./types.js";
import { preparePaymentHeader } from "./prepare.js";
import { signPaymentHeader } from "./sign.js";

export interface CreatePaymentHeaderOptions {
  signer: StellarSigner;
  x402Version?: number;
  paymentRequirements: PaymentRequirements;
  timeoutSeconds?: number;
}

export async function createPaymentHeader(
  options: CreatePaymentHeaderOptions,
): Promise<string> {
  const { signer, x402Version = 1, paymentRequirements, timeoutSeconds } = options;

  if (x402Version !== 1) {
    throw new Error(`Unsupported x402Version: ${x402Version}`);
  }

  let sourceAccount: string;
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
    timeoutSeconds,
  });

  const signedPayload = await signPaymentHeader(unsignedPayload, signer);

  return encodePaymentHeader(signedPayload);
}

export async function createPaymentPayload(
  options: CreatePaymentHeaderOptions,
): Promise<PaymentPayload> {
  const { signer, paymentRequirements, timeoutSeconds } = options;

  let sourceAccount: string;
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
    timeoutSeconds,
  });

  return signPaymentHeader(unsignedPayload, signer);
}

export {
  type StellarSigner,
  type KeypairSigner,
  type FreighterSigner,
  createKeypairSigner,
  createFreighterSigner,
  isKeypairSigner,
  isFreighterSigner,
} from "./types.js";

export { preparePaymentHeader, type PreparePaymentOptions, type UnsignedPaymentPayload, type SacTokenPayload } from "./prepare.js";

export { signPaymentHeader } from "./sign.js";

export { selectPaymentRequirements, selectPaymentRequirementsWithPreference, type PaymentRequirementsSelector } from "./select.js";
