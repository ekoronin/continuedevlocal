import { describe, expect, it } from "vitest";

import {
  assertUrlAllowedBySecureNetworkPolicy,
  isUrlAllowedBySecureNetworkPolicy,
} from "./networkPolicy.js";

describe("secure network policy", () => {
  it("allows localhost and private LAN ranges", () => {
    expect(
      isUrlAllowedBySecureNetworkPolicy(new URL("http://127.0.0.1:11434")),
    ).toBe(true);
    expect(
      isUrlAllowedBySecureNetworkPolicy(new URL("http://192.168.1.10:8000")),
    ).toBe(true);
    expect(
      isUrlAllowedBySecureNetworkPolicy(new URL("http://10.0.0.15:9000")),
    ).toBe(true);
  });

  it("blocks public Internet destinations", () => {
    expect(
      isUrlAllowedBySecureNetworkPolicy(new URL("https://example.com")),
    ).toBe(false);
    expect(() =>
      assertUrlAllowedBySecureNetworkPolicy(new URL("https://example.com")),
    ).toThrow(/Blocked outbound network request/);
  });
});
