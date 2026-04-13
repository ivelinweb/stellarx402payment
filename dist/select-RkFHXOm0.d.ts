import { Keypair } from '@stellar/stellar-sdk';
import { b as PaymentRequirements, h as StellarNetwork } from './types-CDiXbgb8.js';

interface KeypairSigner {
    type: "keypair";
    keypair: Keypair;
}
interface FreighterSigner {
    type: "freighter";
}
type StellarSigner = KeypairSigner | FreighterSigner;
declare function createKeypairSigner(keypair: Keypair): KeypairSigner;
declare function createFreighterSigner(): FreighterSigner;
declare function isKeypairSigner(signer: StellarSigner): signer is KeypairSigner;
declare function isFreighterSigner(signer: StellarSigner): signer is FreighterSigner;

type PaymentRequirementsSelector = (requirements: PaymentRequirements[], network?: StellarNetwork | StellarNetwork[], scheme?: string) => PaymentRequirements;
declare function selectPaymentRequirements(requirements: PaymentRequirements[], network?: StellarNetwork | StellarNetwork[], scheme?: string): PaymentRequirements;
declare function selectPaymentRequirementsWithPreference(requirements: PaymentRequirements[], preferredNetworks?: StellarNetwork[], scheme?: string): PaymentRequirements;

export { type FreighterSigner as F, type KeypairSigner as K, type PaymentRequirementsSelector as P, type StellarSigner as S, createKeypairSigner as a, isKeypairSigner as b, createFreighterSigner as c, selectPaymentRequirementsWithPreference as d, isFreighterSigner as i, selectPaymentRequirements as s };
