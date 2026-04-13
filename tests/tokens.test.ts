import { describe, it, expect } from "vitest";
import {
  STELLAR_TOKENS,
  getTokenByAddress,
  getTokenBySymbol,
  isSacToken,
  isNativeAsset,
} from "../src/core/tokens.js";

describe("Token Catalog", () => {
  it("has USDC on testnet", () => {
    const usdc = STELLAR_TOKENS["stellar:testnet"].USDC;
    expect(usdc.symbol).toBe("USDC");
    expect(usdc.decimals).toBe(7);
    expect(usdc.address).toBe("CBIELTK6YBZJU5UP2WWQEUCYKLPU6AUNZ2BQ4WWFEIE3USCIHMXQDAMA");
    expect(usdc.issuer).toBeTruthy();
  });

  it("has USDC on mainnet", () => {
    const usdc = STELLAR_TOKENS["stellar:pubnet"].USDC;
    expect(usdc.symbol).toBe("USDC");
    expect(usdc.address).toBe("CCW67TSZV3SSS2HXMBQ5JFGCKJNXKZM7UQUWUZPUTHXSTZLEO7SJMI75");
    expect(usdc.issuer).toBeTruthy();
  });

  it("getTokenByAddress finds USDC", () => {
    const token = getTokenByAddress("stellar:testnet", "CBIELTK6YBZJU5UP2WWQEUCYKLPU6AUNZ2BQ4WWFEIE3USCIHMXQDAMA");
    expect(token?.symbol).toBe("USDC");
  });

  it("getTokenBySymbol finds USDC", () => {
    expect(getTokenBySymbol("stellar:testnet", "USDC")?.symbol).toBe("USDC");
    expect(getTokenBySymbol("stellar:pubnet", "USDC")?.symbol).toBe("USDC");
  });

  it("getTokenByAddress returns undefined for unknown", () => {
    expect(getTokenByAddress("stellar:testnet", "CUNKNOWN")).toBeUndefined();
  });

  it("isSacToken identifies C addresses", () => {
    expect(isSacToken("CBIELTK6YBZJU5UP2WWQEUCYKLPU6AUNZ2BQ4WWFEIE3USCIHMXQDAMA")).toBe(true);
    expect(isSacToken("native")).toBe(false);
    expect(isSacToken("GARZHQOB6H2IQRDAPCWTLA2EMHDKVAWH2KQY74XKBQIIUSVTNKQZ7V5S")).toBe(false);
  });

  it("isNativeAsset identifies native", () => {
    expect(isNativeAsset("native")).toBe(true);
    expect(isNativeAsset("CBIELTK6YBZJU5UP2WWQEUCYKLPU6AUNZ2BQ4WWFEIE3USCIHMXQDAMA")).toBe(false);
  });
});
