import { describe, expect, it, vi } from "vitest";

vi.mock("vscode", () => ({
  authentication: {
    registerAuthenticationProvider: vi.fn(() => ({
      dispose: vi.fn(),
    })),
  },
  Disposable: {
    from: (...items: any[]) => ({
      dispose: vi.fn(() => items.forEach((item) => item?.dispose?.())),
    }),
  },
  EventEmitter: class {
    event = vi.fn();
    dispose = vi.fn();
  },
}));

import {
  getControlPlaneSessionInfo,
  WorkOsAuthProvider,
} from "./WorkOsAuthProvider";

describe("WorkOsAuthProvider secure stub", () => {
  it("returns no sessions and does not authenticate", async () => {
    const provider = new WorkOsAuthProvider({} as any, {} as any);

    await expect(provider.getSessions()).resolves.toEqual([]);
    await expect(provider.createSession([])).rejects.toThrow(
      "disabled in this build",
    );
  });

  it("returns no control plane session info", async () => {
    await expect(getControlPlaneSessionInfo(false, false)).resolves.toBe(
      undefined,
    );
  });
});
