import { ControlPlaneSessionInfo } from "core/control-plane/AuthTypes";
import { getControlPlaneEnvSync } from "core/control-plane/env";
import {
  authentication,
  AuthenticationProvider,
  AuthenticationProviderAuthenticationSessionsChangeEvent,
  AuthenticationSession,
  Disposable,
  EventEmitter,
  ExtensionContext,
} from "vscode";

import { UriEventHandler } from "./uriHandler";

const AUTH_NAME = "Continue";
const controlPlaneEnv = getControlPlaneEnvSync("none");

interface ContinueAuthenticationSession extends AuthenticationSession {
  refreshToken?: string;
  expiresInMs?: number;
  loginNeeded?: boolean;
}

export class WorkOsAuthProvider implements AuthenticationProvider, Disposable {
  private readonly sessionChangeEmitter =
    new EventEmitter<AuthenticationProviderAuthenticationSessionsChangeEvent>();
  private readonly disposable: Disposable;

  public static useOnboardingUri = false;
  public static hasAttemptedRefresh: Promise<void> = Promise.resolve();
  public static EXPIRATION_TIME_MS = 0;
  public static REFRESH_INTERVAL_MS = 0;

  constructor(_context: ExtensionContext, _uriHandler: UriEventHandler) {
    this.disposable = Disposable.from(
      authentication.registerAuthenticationProvider(
        controlPlaneEnv.AUTH_TYPE,
        AUTH_NAME,
        this,
        { supportsMultipleAccounts: false },
      ),
    );
  }

  get onDidChangeSessions() {
    return this.sessionChangeEmitter.event;
  }

  async refreshSessions() {
    return;
  }

  async getSessions(
    _scopes?: readonly string[],
  ): Promise<ContinueAuthenticationSession[]> {
    return [];
  }

  async createSession(
    _scopes: readonly string[],
  ): Promise<ContinueAuthenticationSession> {
    throw new Error("Control plane authentication is disabled in this build.");
  }

  async removeSession(_sessionId: string): Promise<void> {
    return;
  }

  dispose(): void {
    this.sessionChangeEmitter.dispose();
    this.disposable.dispose();
  }
}

export async function getControlPlaneSessionInfo(
  _silent: boolean,
  _useOnboarding: boolean,
): Promise<ControlPlaneSessionInfo | undefined> {
  return undefined;
}
