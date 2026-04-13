import * as Stellar from "@stellar/stellar-sdk";
import {
  type PaymentRequirements,
  type StellarPayload,
  STELLAR_NETWORKS,
  type StellarNetworkId,
  isNativeAsset,
} from "../core/index.js";

export interface UnsignedPaymentPayload {
  x402Version: number;
  scheme: "exact";
  network: string;
  payload: Omit<StellarPayload, "signedTxXdr"> & { unsignedTxXdr: string };
}

export interface SacTokenPayload {
  x402Version: number;
  scheme: "exact";
  network: string;
  payload: {
    transaction: string;
  };
}

export interface PreparePaymentOptions {
  sourceAccount: string;
  paymentRequirements: PaymentRequirements;
  timeoutSeconds?: number;
}

export async function preparePaymentHeader(
  options: PreparePaymentOptions,
): Promise<UnsignedPaymentPayload | SacTokenPayload> {
  const { paymentRequirements } = options;
  const network = paymentRequirements.network as StellarNetworkId;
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

async function prepareNativeXlmPayment(
  options: PreparePaymentOptions,
  networkConfig: (typeof STELLAR_NETWORKS)[StellarNetworkId],
): Promise<UnsignedPaymentPayload> {
  const { sourceAccount, paymentRequirements, timeoutSeconds } = options;
  const network = paymentRequirements.network as StellarNetworkId;

  const server = new Stellar.Horizon.Server(networkConfig.horizonUrl);
  const account = await server.loadAccount(sourceAccount);
  const nonce = crypto.randomUUID();
  const timeout = timeoutSeconds || paymentRequirements.maxTimeoutSeconds || 300;

  const txBuilder = new Stellar.TransactionBuilder(account, {
    fee: "100",
    networkPassphrase: networkConfig.networkPassphrase,
  });

  txBuilder.addOperation(
    Stellar.Operation.payment({
      destination: paymentRequirements.payTo,
      asset: Stellar.Asset.native(),
      amount:
        (BigInt(paymentRequirements.maxAmountRequired) / BigInt(10_000_000)).toString() +
        "." +
        (BigInt(paymentRequirements.maxAmountRequired) % BigInt(10_000_000)).toString().padStart(7, "0"),
    }),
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
      nonce,
    },
  };
}

async function prepareSacTokenPayment(
  options: PreparePaymentOptions,
  networkConfig: (typeof STELLAR_NETWORKS)[StellarNetworkId],
): Promise<SacTokenPayload> {
  const { sourceAccount, paymentRequirements } = options;
  const network = paymentRequirements.network as StellarNetworkId;

  const tx = await Stellar.contract.AssembledTransaction.build({
    contractId: paymentRequirements.asset,
    method: "transfer",
    args: [
      Stellar.nativeToScVal(sourceAccount, { type: "address" }),
      Stellar.nativeToScVal(paymentRequirements.payTo, { type: "address" }),
      Stellar.nativeToScVal(paymentRequirements.maxAmountRequired, { type: "i128" }),
    ],
    networkPassphrase: networkConfig.networkPassphrase,
    rpcUrl: networkConfig.sorobanRpcUrl,
    publicKey: sourceAccount,
    parseResultXdr: (result: unknown) => result,
  });

  if (!tx.built) {
    throw new Error("Failed to build SAC token transfer transaction");
  }

  return {
    x402Version: 1,
    scheme: "exact",
    network,
    payload: {
      transaction: tx.built.toXDR(),
    },
  };
}
