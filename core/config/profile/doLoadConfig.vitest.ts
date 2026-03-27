import { describe, expect, it, vi } from "vitest";

vi.mock("../secure/loadSecureConfig", () => ({
  loadSecureContinueConfig: vi.fn().mockResolvedValue({
    config: { name: "secure" },
    errors: [],
    configLoadInterrupted: false,
  }),
}));

import doLoadConfig from "./doLoadConfig.js";
import { loadSecureContinueConfig } from "../secure/loadSecureConfig.js";

describe("doLoadConfig", () => {
  it("always delegates to the secure built-in config loader", async () => {
    const ide = {
      getIdeInfo: vi.fn().mockResolvedValue({ ideType: "vscode" }),
      getUniqueId: vi.fn().mockResolvedValue("secure-id"),
    } as any;
    const llmLogger = {} as any;

    const result = await doLoadConfig({
      ide,
      controlPlaneClient: {} as any,
      llmLogger,
      profileId: "profile-1",
      orgScopeId: null,
      packageIdentifier: {
        uriType: "file",
        fileUri: "/tmp/config.yaml",
      },
    });

    expect(loadSecureContinueConfig).toHaveBeenCalledWith({
      ide,
      ideInfo: { ideType: "vscode" },
      uniqueId: "secure-id",
      llmLogger,
      profileId: "profile-1",
    });
    expect(result.configLoadInterrupted).toBe(false);
  });
});
