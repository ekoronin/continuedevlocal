# Implemented Hardening

## Summary

This phase converts the fork toward a locked, local/LAN-only distribution of Continue for VS Code.

Primary outcomes:

- runtime config loading was replaced with a built-in secure profile
- outbound HTTP/S requests are now checked against a LAN/localhost policy
- shell execution by the extension was removed
- cloud/profile sync, auth refresh, telemetry, and remote config hooks were disabled
- model and context-provider registries were pruned to local-safe subsets

## WAS -> NOW IS

### Configuration

- WAS: `core/config/profile/doLoadConfig.ts` selected YAML or JSON config from disk and merged dynamic sources.
- NOW IS: [`core/config/profile/doLoadConfig.ts:16`](core/config/profile/doLoadConfig.ts#L16) always delegates to the compiled secure loader.

- WAS: user/workspace profiles, agents, and assistants could be discovered dynamically.
- NOW IS: [`core/config/ConfigHandler.ts:162`](core/config/ConfigHandler.ts#L162) and [`core/config/ConfigHandler.ts:240`](core/config/ConfigHandler.ts#L240) reduce the runtime to a single local secure org/profile and stop workspace profile discovery.

- WAS: local profile metadata came from runtime files.
- NOW IS: [`core/config/profile/LocalProfileLoader.ts:25`](core/config/profile/LocalProfileLoader.ts#L25) uses a fixed secure profile identity.

- WAS: YAML conversion always loaded prompt files, docs, MCP, and default embeddings behavior.
- NOW IS: [`core/config/yaml/loadYaml.ts:183`](core/config/yaml/loadYaml.ts#L183) accepts secure-mode conversion options so those dynamic inputs can be disabled.

### Secure Built-In Profile

- WAS: the product had no immutable built-in secure profile.
- NOW IS: [`core/config/secure/secureConfig.ts:20`](core/config/secure/secureConfig.ts#L20) defines the compile-time config, local Ollama defaults, and always-applied secure rules.

- WAS: model, rules, docs, and tools were assembled from runtime config sources.
- NOW IS: [`core/config/secure/loadSecureConfig.ts:16`](core/config/secure/loadSecureConfig.ts#L16) materializes a fixed `ContinueConfig`, disables docs/indexing/telemetry, and adds only approved tool definitions.

### Network Enforcement

- WAS: outbound fetches were allowed wherever provider code invoked the shared fetch wrapper.
- NOW IS: [`packages/fetch/src/networkPolicy.ts:1`](packages/fetch/src/networkPolicy.ts#L1) defines the allowed localhost/LAN policy and [`packages/fetch/src/fetch.ts:83`](packages/fetch/src/fetch.ts#L83) enforces it before sending requests.

### Tools

- WAS: base tools included `run_terminal_command` and `fetch_url_content`, and signed-in users could get `search_web`.
- NOW IS: [`core/tools/index.ts:6`](core/tools/index.ts#L6) removes shell execution and URL fetch tools, and [`core/tools/index.ts:16`](core/tools/index.ts#L16) stops adding skill/web-search tools.

### Context Providers

- WAS: provider registry included web/URL/http/docs/MCP/Hub/issue-tracker/database providers.
- NOW IS: [`core/context/providers/index.ts:22`](core/context/providers/index.ts#L22) keeps only local workspace-oriented providers.

### Model Providers

- WAS: the registry included many hosted/cloud providers and Continue proxy handling.
- NOW IS: [`core/llm/llms/index.ts:24`](core/llm/llms/index.ts#L24) keeps only local/LAN-capable providers such as `ollama`, `openai`-compatible local endpoints, `llamacpp`, `lmstudio`, `vllm`, `text-gen-webui`, `docker`, and test stubs.

### Telemetry / Control Plane / Auth

- WAS: telemetry and control-plane URLs were active runtime paths.
- NOW IS:
  - [`core/util/posthog.ts:29`](core/util/posthog.ts#L29) is a no-op telemetry implementation.
  - [`core/util/sentry/constants.ts:4`](core/util/sentry/constants.ts#L4) clears the DSN.
  - [`core/control-plane/env.ts:6`](core/control-plane/env.ts#L6) resolves only to local placeholder endpoints and disables Hub.
  - [`extensions/vscode/src/stubs/WorkOsAuthProvider.ts:26`](extensions/vscode/src/stubs/WorkOsAuthProvider.ts#L26) is now a stub provider that never authenticates.

### VS Code Host

- WAS: activation captured telemetry and created mutable config surfaces.
- NOW IS:

  - [`extensions/vscode/src/extension.ts:16`](extensions/vscode/src/extension.ts#L16) removes activation/deactivation telemetry.
  - [`extensions/vscode/src/activation/activate.ts:10`](extensions/vscode/src/activation/activate.ts#L10) keeps minimal activation only.

- WAS: the extension host watched config files/rules, synced remote config, and reacted to auth session changes.
- NOW IS: [`extensions/vscode/src/extension/VsCodeExtension.ts:165`](extensions/vscode/src/extension/VsCodeExtension.ts#L165) keeps local feature wiring only; the config watcher and auth/session reload paths were removed from this constructor.

- WAS: IDE settings exposed remote config URL/token into core.
- NOW IS: [`extensions/vscode/src/VsCodeIde.ts:679`](extensions/vscode/src/VsCodeIde.ts#L679) hardcodes `remoteConfigServerUrl: undefined`, `userToken: ""`, and `continueTestEnvironment: "none"`.

- WAS: extension manifest advertised upstream/cloud metadata and remote config settings.
- NOW IS: [`extensions/vscode/package.json:1`](extensions/vscode/package.json#L1) rebrands the extension metadata for the secure local fork and removes the remote config settings surface.

## Tests Added / Updated

- [`packages/fetch/src/networkPolicy.test.ts:1`](packages/fetch/src/networkPolicy.test.ts#L1)
  Validates localhost/LAN allow and public-host deny behavior.

- [`core/config/profile/doLoadConfig.vitest.ts:1`](core/config/profile/doLoadConfig.vitest.ts#L1)
  Updated to assert that config loading always routes through the secure loader.

- [`extensions/vscode/src/stubs/WorkOsAuthProvider.vitest.ts:1`](extensions/vscode/src/stubs/WorkOsAuthProvider.vitest.ts#L1)
  Updated to reflect the disabled-auth stub behavior.

## Files Changed

- `core/config/secure/secureConfig.ts`
- `core/config/secure/loadSecureConfig.ts`
- `core/config/profile/doLoadConfig.ts`
- `core/config/profile/LocalProfileLoader.ts`
- `core/config/ConfigHandler.ts`
- `core/config/yaml/loadYaml.ts`
- `core/tools/index.ts`
- `core/context/providers/index.ts`
- `core/llm/llms/index.ts`
- `packages/fetch/src/networkPolicy.ts`
- `packages/fetch/src/fetch.ts`
- `core/control-plane/env.ts`
- `core/control-plane/client.ts`
- `core/util/posthog.ts`
- `core/util/sentry/constants.ts`
- `extensions/vscode/src/extension.ts`
- `extensions/vscode/src/activation/activate.ts`
- `extensions/vscode/src/extension/VsCodeExtension.ts`
- `extensions/vscode/src/VsCodeIde.ts`
- `extensions/vscode/src/stubs/WorkOsAuthProvider.ts`
- `extensions/vscode/package.json`
- `core/config/profile/doLoadConfig.vitest.ts`
- `extensions/vscode/src/stubs/WorkOsAuthProvider.vitest.ts`
- `packages/fetch/src/networkPolicy.test.ts`

## Verification Status

What was completed:

- root dependencies installed with `npm ci`
- `core/` and `extensions/vscode/` dependencies installed with `PYTHON=/usr/bin/python3 npm ci`
- targeted verification attempts were made for TypeScript compilation

Current blocker:

- the repo still requires local package bootstrap/build steps for linked `@continuedev/*` packages before `tsc` can resolve all workspace package outputs in this environment

Observed verification outputs:

- initial `npm exec tsc` failed because the workspace had no local package install
- package installs originally failed on `sqlite3` native build because Homebrew Python 3.13 lacks `distutils`
- retrying installs with `PYTHON=/usr/bin/python3` fixed the native-build blocker
- `tsc` still reports unresolved local workspace package outputs such as `@continuedev/config-yaml` and `@continuedev/fetch`, which indicates package build/bootstrap work is still required before final bundle creation

Because of that, this phase delivered the source-code hardening changes, but not a fully verified `.vsix` build yet.
