import { describe, it, expect } from "vitest";
import {
  STELLAR_NETWORKS,
  COINBASE_FACILITATOR_URL,
  OPENZEPPELIN_TESTNET_FACILITATOR_URL,
  OPENZEPPELIN_PUBNET_FACILITATOR_URL,
  USDC_ASSET_CODE,
  getNetworkPassphrase,
  getRpcUrl,
  getHorizonUrl,
  getFacilitatorUrl,
  type StellarNetworkId,
} from "../src/core/network.js";

describe("Network Configuration", () => {
  it("has testnet config", () => {
    const config = STELLAR_NETWORKS["stellar:testnet"];
    expect(config.horizonUrl).toBe("https://horizon-testnet.stellar.org");
    expect(config.sorobanRpcUrl).toBe("https://soroban-testnet.stellar.org");
    expect(config.networkPassphrase).toBe("Test SDF Network ; September 2015");
  });

  it("has mainnet config", () => {
    const config = STELLAR_NETWORKS["stellar:pubnet"];
    expect(config.horizonUrl).toBe("https://horizon.stellar.org");
    expect(config.sorobanRpcUrl).toBe("https://soroban.mainnet.stellar.org");
    expect(config.networkPassphrase).toBe("Public Global Stellar Network ; September 2015");
  });

  it("getNetworkPassphrase returns correct passphrase", () => {
    expect(getNetworkPassphrase("stellar:testnet")).toContain("Test SDF");
    expect(getNetworkPassphrase("stellar:pubnet")).toContain("Public Global");
  });

  it("getRpcUrl returns correct URL", () => {
    expect(getRpcUrl("stellar:testnet")).toContain("soroban-testnet");
    expect(getRpcUrl("stellar:pubnet")).toContain("soroban.mainnet");
  });

  it("getRpcUrl respects custom URL", () => {
    expect(getRpcUrl("stellar:testnet", "http://custom:1234")).toBe("http://custom:1234");
  });

  it("getHorizonUrl returns correct URL", () => {
    expect(getHorizonUrl("stellar:testnet")).toContain("horizon-testnet");
    expect(getHorizonUrl("stellar:pubnet")).toContain("horizon.stellar.org");
  });

  it("getFacilitatorUrl returns coinbase by default", () => {
    expect(getFacilitatorUrl("stellar:testnet")).toBe(COINBASE_FACILITATOR_URL);
  });

  it("getFacilitatorUrl returns openzeppelin when requested", () => {
    expect(getFacilitatorUrl("stellar:testnet", "openzeppelin")).toBe(OPENZEPPELIN_TESTNET_FACILITATOR_URL);
    expect(getFacilitatorUrl("stellar:pubnet", "openzeppelin")).toBe(OPENZEPPELIN_PUBNET_FACILITATOR_URL);
  });

  it("getFacilitatorUrl respects custom URL", () => {
    expect(getFacilitatorUrl("stellar:testnet", "coinbase", "http://myfac:1234")).toBe("http://myfac:1234");
  });
});
