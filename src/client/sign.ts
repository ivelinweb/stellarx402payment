import * as Stellar from "@stellar/stellar-sdk";
import { STELLAR_NETWORKS, type StellarNetworkId, type PaymentPayload } from "../core/index.js";
import type { StellarSigner } from "./types.js";
import { isKeypairSigner, isFreighterSigner } from "./types.js";
import type { UnsignedPaymentPayload, SacTokenPayload } from "./prepare.js";

function isSacTokenPayload(
  payload: UnsignedPaymentPayload | SacTokenPayload,
): payload is SacTokenPayload {
  return "transaction" in payload.payload;
}

export async function signPaymentHeader(
  unsignedPayload: UnsignedPaymentPayload | SacTokenPayload,
  signer: StellarSigner,
): Promise<PaymentPayload> {
  const network = unsignedPayload.network as StellarNetworkId;
  const networkConfig = STELLAR_NETWORKS[network];

  if (!networkConfig) {
    throw new Error(`Unsupported network: ${network}`);
  }

  if (isSacTokenPayload(unsignedPayload)) {
    return signSacTokenPayload(unsignedPayload, signer, networkConfig);
  }

  return signNativeXlmPayload(unsignedPayload, signer, networkConfig);
}

async function signWithKeypair(
  xdr: string,
  signer: { keypair: Stellar.Keypair },
  passphrase: string,
): Promise<string> {
  const tx = Stellar.TransactionBuilder.fromXDR(xdr, passphrase);
  if (tx instanceof Stellar.FeeBumpTransaction) {
    throw new Error("Fee bump transactions cannot be signed directly by keypair");
  }
  tx.sign(signer.keypair);
  return tx.toXDR();
}

async function signNativeXlmPayload(
  unsignedPayload: UnsignedPaymentPayload,
  signer: StellarSigner,
  networkConfig: (typeof STELLAR_NETWORKS)[StellarNetworkId],
): Promise<PaymentPayload> {
  let signedTxXdr: string;

  if (isKeypairSigner(signer)) {
    signedTxXdr = await signWithKeypair(
      unsignedPayload.payload.unsignedTxXdr,
      signer,
      networkConfig.networkPassphrase,
    );
  } else if (isFreighterSigner(signer)) {
    throw new Error("Freighter signing is only available in browser environments");
  } else {
    throw new Error("Unknown signer type");
  }

  return {
    x402Version: unsignedPayload.x402Version,
    scheme: unsignedPayload.scheme,
    network: unsignedPayload.network as "stellar:testnet" | "stellar:pubnet",
    payload: {
      signedTxXdr,
      sourceAccount: unsignedPayload.payload.sourceAccount,
      amount: unsignedPayload.payload.amount,
      destination: unsignedPayload.payload.destination,
      asset: unsignedPayload.payload.asset,
      validUntilLedger: unsignedPayload.payload.validUntilLedger,
      nonce: unsignedPayload.payload.nonce,
    },
  };
}

async function signSacTokenPayload(
  unsignedPayload: SacTokenPayload,
  signer: StellarSigner,
  networkConfig: (typeof STELLAR_NETWORKS)[StellarNetworkId],
): Promise<PaymentPayload> {
  let signedTxXdr: string;

  if (isKeypairSigner(signer)) {
    signedTxXdr = await signWithKeypair(
      unsignedPayload.payload.transaction,
      signer,
      networkConfig.networkPassphrase,
    );
  } else if (isFreighterSigner(signer)) {
    throw new Error("Freighter signing is only available in browser environments");
  } else {
    throw new Error("Unknown signer type");
  }

  const tx = Stellar.TransactionBuilder.fromXDR(signedTxXdr, networkConfig.networkPassphrase);
  const sourceAccount = tx instanceof Stellar.FeeBumpTransaction
    ? tx.innerTransaction.source
    : tx.source;

  return {
    x402Version: unsignedPayload.x402Version,
    scheme: unsignedPayload.scheme,
    network: unsignedPayload.network as "stellar:testnet" | "stellar:pubnet",
    payload: {
      signedTxXdr,
      sourceAccount,
      amount: "0",
      destination: "",
      asset: "",
      validUntilLedger: 0,
      nonce: "",
    },
  };
}
