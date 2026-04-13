import type { Keypair } from "@stellar/stellar-sdk";

export interface KeypairSigner {
  type: "keypair";
  keypair: Keypair;
}

export interface FreighterSigner {
  type: "freighter";
}

export type StellarSigner = KeypairSigner | FreighterSigner;

export function createKeypairSigner(keypair: Keypair): KeypairSigner {
  return { type: "keypair", keypair };
}

export function createFreighterSigner(): FreighterSigner {
  return { type: "freighter" };
}

export function isKeypairSigner(signer: StellarSigner): signer is KeypairSigner {
  return signer.type === "keypair";
}

export function isFreighterSigner(signer: StellarSigner): signer is FreighterSigner {
  return signer.type === "freighter";
}
