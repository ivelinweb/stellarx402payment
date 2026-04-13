import { describe, it, expect } from "vitest";
import { safeBase64Encode, safeBase64Decode, encodePaymentHeader, decodePaymentHeader } from "../src/core/base64.js";
import { toJsonSafe } from "../src/core/json.js";
import { useFacilitator } from "../src/core/facilitator.js";

describe("Base64 utilities", () => {
  it("encodes and decodes correctly", () => {
    const original = "Hello, Stellar x402!";
    const encoded = safeBase64Encode(original);
    const decoded = safeBase64Decode(encoded);
    expect(decoded).toBe(original);
  });

  it("encodePaymentHeader creates base64 JSON", () => {
    const obj = { test: true, value: 42 };
    const encoded = encodePaymentHeader(obj);
    const decoded = JSON.parse(safeBase64Decode(encoded));
    expect(decoded.test).toBe(true);
    expect(decoded.value).toBe(42);
  });

  it("decodePaymentHeader parses base64 JSON", () => {
    const obj = { x402Version: 1, scheme: "exact" };
    const encoded = encodePaymentHeader(obj);
    const decoded = decodePaymentHeader<typeof obj>(encoded);
    expect(decoded.x402Version).toBe(1);
    expect(decoded.scheme).toBe("exact");
  });
});

describe("JSON utilities", () => {
  it("toJsonSafe converts BigInt to string", () => {
    const obj = { amount: BigInt(1000000) };
    const safe = toJsonSafe(obj);
    expect(typeof safe.amount).toBe("string");
    expect(safe.amount).toBe("1000000");
  });
});

describe("Facilitator client", () => {
  it("useFacilitator returns verify, settle, supported", () => {
    const client = useFacilitator({ url: "http://localhost:4022" });
    expect(typeof client.verify).toBe("function");
    expect(typeof client.settle).toBe("function");
    expect(typeof client.supported).toBe("function");
  });

  it("useFacilitator works without config", () => {
    const client = useFacilitator();
    expect(typeof client.verify).toBe("function");
  });
});
