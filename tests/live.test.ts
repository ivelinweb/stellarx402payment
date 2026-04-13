import { describe, it, expect } from "vitest";
import { useFacilitator, COINBASE_FACILITATOR_URL } from "../src/core/index.js";

describe("Live Facilitator Connectivity", () => {
  it("Coinbase facilitator /supported endpoint is reachable", async () => {
    const { supported } = useFacilitator({ url: COINBASE_FACILITATOR_URL });
    const result = await supported();
    expect(result.kinds).toBeDefined();
    expect(Array.isArray(result.kinds)).toBe(true);
    const stellarKinds = result.kinds.filter((k) => k.network.startsWith("stellar"));
    expect(stellarKinds.length).toBeGreaterThan(0);
  });
}, 15000);
