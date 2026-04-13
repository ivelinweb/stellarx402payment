import type { PaymentRequirements, StellarNetwork } from "../core/index.js";

export type PaymentRequirementsSelector = (
  requirements: PaymentRequirements[],
  network?: StellarNetwork | StellarNetwork[],
  scheme?: string,
) => PaymentRequirements;

export function selectPaymentRequirements(
  requirements: PaymentRequirements[],
  network?: StellarNetwork | StellarNetwork[],
  scheme: string = "exact",
): PaymentRequirements {
  let filtered = requirements.filter((r) => r.scheme === scheme);

  if (network) {
    const networks = Array.isArray(network) ? network : [network];
    filtered = filtered.filter((r) => networks.includes(r.network as StellarNetwork));
  }

  const stellarNetworks = ["stellar:testnet", "stellar:pubnet"];
  filtered = filtered.filter((r) => stellarNetworks.includes(r.network));

  if (filtered.length === 0) {
    throw new Error(
      `No matching payment requirements found for scheme=${scheme}, network=${network || "any stellar"}`,
    );
  }

  return filtered[0];
}

export function selectPaymentRequirementsWithPreference(
  requirements: PaymentRequirements[],
  preferredNetworks: StellarNetwork[] = ["stellar:pubnet", "stellar:testnet"],
  scheme: string = "exact",
): PaymentRequirements {
  const stellarRequirements = requirements.filter(
    (r) =>
      r.scheme === scheme &&
      (r.network === "stellar:testnet" || r.network === "stellar:pubnet"),
  );

  if (stellarRequirements.length === 0) {
    throw new Error(`No Stellar payment requirements found for scheme=${scheme}`);
  }

  for (const net of preferredNetworks) {
    const match = stellarRequirements.find((r) => r.network === net);
    if (match) return match;
  }

  return stellarRequirements[0];
}
