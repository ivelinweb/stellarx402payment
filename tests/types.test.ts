import { describe, it, expect } from "vitest";
import {
  PaymentRequirementsSchema,
  PaymentPayloadSchema,
  StellarPayloadSchema,
  StellarNetworkSchema,
  StellarAddressRegex,
  StellarAssetRegex,
  Base64EncodedRegex,
} from "../src/core/types.js";

describe("Types and Schemas", () => {
  describe("StellarNetworkSchema", () => {
    it("accepts stellar:testnet", () => {
      expect(StellarNetworkSchema.parse("stellar:testnet")).toBe("stellar:testnet");
    });

    it("accepts stellar:pubnet", () => {
      expect(StellarNetworkSchema.parse("stellar:pubnet")).toBe("stellar:pubnet");
    });

    it("rejects invalid network", () => {
      expect(() => StellarNetworkSchema.parse("ethereum:mainnet")).toThrow();
    });
  });

  describe("StellarAddressRegex", () => {
    it("matches valid G addresses", () => {
      expect(StellarAddressRegex.test("GARZHQOB6H2IQRDAPCWTLA2EMHDKVAWH2KQY74XKBQIIUSVTNKQZ7V5S")).toBe(true);
    });

    it("rejects non-G addresses", () => {
      expect(StellarAddressRegex.test("CBIELTK6YBZJU5UP2WWQEUCYKLPU6AUNZ2BQ4WWFEIE3USCIHMXQDAMA")).toBe(false);
    });
  });

  describe("StellarAssetRegex", () => {
    it("matches native", () => {
      expect(StellarAssetRegex.test("native")).toBe(true);
    });

    it("matches C contract addresses", () => {
      expect(StellarAssetRegex.test("CBIELTK6YBZJU5UP2WWQEUCYKLPU6AUNZ2BQ4WWFEIE3USCIHMXQDAMA")).toBe(true);
    });
  });

  describe("PaymentRequirementsSchema", () => {
    const validRequirements = {
      scheme: "exact",
      network: "stellar:testnet",
      maxAmountRequired: "100000",
      resource: "https://api.example.com/data",
      description: "Test payment",
      mimeType: "application/json",
      payTo: "GARZHQOB6H2IQRDAPCWTLA2EMHDKVAWH2KQY74XKBQIIUSVTNKQZ7V5S",
      maxTimeoutSeconds: 300,
      asset: "native",
    };

    it("validates correct requirements", () => {
      const result = PaymentRequirementsSchema.safeParse(validRequirements);
      expect(result.success).toBe(true);
    });

    it("validates USDC asset", () => {
      const result = PaymentRequirementsSchema.safeParse({
        ...validRequirements,
        asset: "CBIELTK6YBZJU5UP2WWQEUCYKLPU6AUNZ2BQ4WWFEIE3USCIHMXQDAMA",
      });
      expect(result.success).toBe(true);
    });

    it("rejects invalid payTo", () => {
      const result = PaymentRequirementsSchema.safeParse({
        ...validRequirements,
        payTo: "invalid",
      });
      expect(result.success).toBe(false);
    });

    it("rejects negative maxAmountRequired", () => {
      const result = PaymentRequirementsSchema.safeParse({
        ...validRequirements,
        maxAmountRequired: "-1",
      });
      expect(result.success).toBe(false);
    });

    it("accepts mainnet network", () => {
      const result = PaymentRequirementsSchema.safeParse({
        ...validRequirements,
        network: "stellar:pubnet",
      });
      expect(result.success).toBe(true);
    });
  });

  describe("Base64EncodedRegex", () => {
    it("matches valid base64", () => {
      expect(Base64EncodedRegex.test("SGVsbG8gV29ybGQ=")).toBe(true);
      expect(Base64EncodedRegex.test("AAAA")).toBe(true);
    });

    it("rejects invalid base64", () => {
      expect(Base64EncodedRegex.test("hello world!")).toBe(false);
    });
  });
});
