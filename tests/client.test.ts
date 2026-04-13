import { describe, it, expect } from "vitest";
import {
  createKeypairSigner,
  createFreighterSigner,
  isKeypairSigner,
  isFreighterSigner,
  selectPaymentRequirements,
  selectPaymentRequirementsWithPreference,
} from "../src/client/index.js";
import type { PaymentRequirements } from "../src/core/types.js";

describe("Client - Signer types", () => {
  it("createKeypairSigner creates keypair signer", () => {
    const mockKeypair = { publicKey: () => "GTEST", secret: () => "STEST" } as any;
    const signer = createKeypairSigner(mockKeypair);
    expect(signer.type).toBe("keypair");
    expect(isKeypairSigner(signer)).toBe(true);
    expect(isFreighterSigner(signer)).toBe(false);
  });

  it("createFreighterSigner creates freighter signer", () => {
    const signer = createFreighterSigner();
    expect(signer.type).toBe("freighter");
    expect(isFreighterSigner(signer)).toBe(true);
    expect(isKeypairSigner(signer)).toBe(false);
  });
});

describe("Client - selectPaymentRequirements", () => {
  const testnetReq: PaymentRequirements = {
    scheme: "exact",
    network: "stellar:testnet",
    maxAmountRequired: "100000",
    resource: "https://api.example.com/data",
    description: "Test",
    mimeType: "application/json",
    payTo: "GARZHQOB6H2IQRDAPCWTLA2EMHDKVAWH2KQY74XKBQIIUSVTNKQZ7V5S",
    maxTimeoutSeconds: 300,
    asset: "native",
  };

  const pubnetReq: PaymentRequirements = {
    ...testnetReq,
    network: "stellar:pubnet",
  };

  it("selects first matching Stellar requirement", () => {
    const result = selectPaymentRequirements([testnetReq]);
    expect(result.network).toBe("stellar:testnet");
  });

  it("filters by network", () => {
    const result = selectPaymentRequirements([testnetReq, pubnetReq], "stellar:pubnet");
    expect(result.network).toBe("stellar:pubnet");
  });

  it("throws when no Stellar requirements", () => {
    expect(() => selectPaymentRequirements([])).toThrow();
  });

  it("selectPaymentRequirementsWithPreference respects preference", () => {
    const result = selectPaymentRequirementsWithPreference(
      [testnetReq, pubnetReq],
      ["stellar:pubnet"],
    );
    expect(result.network).toBe("stellar:pubnet");
  });
});
