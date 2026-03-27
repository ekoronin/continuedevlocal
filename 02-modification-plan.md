# Continue.dev Secure Fork Modification Plan

## Objective

Create a secure VS Code plugin fork that preserves the core local coding-assistant workflows while enforcing these guarantees:

- no external network access
- no end-user or developer runtime reconfiguration toward external resources
- no external URLs in shipped source/runtime code
- only predefined local or explicitly approved local-network model endpoints

This document is a planning artifact only. No product code has been modified yet.

## Clarifications Incorporated

- Allowed networking means local/LAN endpoints and explicitly approved IPs or hosts, not public/external Internet destinations.
- The “no external URLs” requirement applies to shipped runtime/source for end users. It is aimed at preventing leakage from sensitive codebases through the installed extension.
- Keep read-only terminal context (`@terminal`), but remove `run_terminal_command`. If shell execution is needed, the model should ask the user to run the command manually in the normal VS Code terminal and paste the output back into chat.
- Only the VS Code `.vsix` deliverable matters for now; other binaries are out of scope.
- Runtime docs support may remain only if it is locked to preconfigured LAN/local sources; otherwise remove `@docs` and docs indexing in phase 1.

## Implementation Strategy

### Recommended Approach

Implement a `secure distribution` of Continue rather than trying to harden the existing dynamic product with only config changes.

The secure distribution should:

1. Replace runtime config discovery with a built-in immutable config module.
2. Remove cloud-oriented subsystems from the shipped runtime.
3. Reduce the provider/context/tool registries to a strict allowlist.
4. Add central runtime network enforcement.
5. Remove UI/settings/commands that imply remote config or cloud sign-in.
6. Add tests that prove the restrictions.

### Security Model

Allowed:

- local filesystem access needed for editor features
- loopback and an explicit compile-time allowlist of approved LAN/private-network hosts or IPs for model endpoints

Disallowed:

- any external/public network access
- any runtime config that changes endpoint/provider/tool policy
- dynamic loading of user-defined assistants/rules/models/MCP from disk
- control-plane/Hub/telemetry/error-reporting traffic

### Recommended Product Shape

The secure fork should behave like a locked appliance:

- one built-in profile
- one compiled policy
- no cloud sign-in
- no Hub
- no remote sync
- no dynamic model marketplace
- no user-editable config for core security behavior

## Proposed Work Phases

### Phase A: Freeze Configuration

- add a built-in secure config module
- stop reading `config.yaml`, `config.json`, `.continuerc.json`, `config.ts`
- stop scanning `.continue/*` block directories
- stop loading workspace/local assistant definitions

### Phase B: Remove Network and Cloud Subsystems

- remove telemetry and Sentry
- remove control-plane / Hub / remote config / auth usage
- remove web and URL tools/providers
- remove docs crawling to remote sites
- remove external provider adapters

### Phase C: Enforce Runtime Policy

- central host allowlist in fetch layer
- remove shell execution from extension tools and keep only read-only terminal context
- tests for network denial and immutable config

### Phase D: Build and Validate

- unit tests
- targeted integration tests
- VS Code bundle build
- test report

## Build and Packaging Findings

These findings were discovered during implementation and should be treated as part of the actual plan for producing a working hardened `.vsix`.

### Build Bootstrap Requirements

The repo cannot be treated as a single-step `npm install && npm run package` build in a clean environment. The practical build path is:

1. Install root dependencies.
2. Install package-local dependencies in `core/`, `gui/`, `extensions/vscode/`, and the local workspace packages consumed by `core`.
3. Build local workspace packages before building `core`, because `core` imports package outputs rather than only raw sources.
4. Build `core`.
5. Build `gui`.
6. Package `extensions/vscode`.

Observed workspace packages that needed local install/build support for the hardened path:

- `packages/config-types`
- `packages/config-yaml`
- `packages/fetch`
- `packages/llm-info`
- `packages/openai-adapters`
- `packages/terminal-security`

### Native Module / Python Requirement

`sqlite3` and related native module install/build steps required forcing Python to a working system interpreter:

- use `PYTHON=/usr/bin/python3`

This should be documented as a build prerequisite for local packaging on macOS, because the environment’s default Python may not include the pieces `node-gyp` expects.

### Packaging-Specific Changes Required

The hardened extension removed repository metadata and public URLs from the VS Code extension manifest. That exposed a packaging issue:

- `vsce` refused packaging because the extension README still contained relative image links and external link rewriting assumptions normally satisfied by repository metadata

To make packaging deterministic without reintroducing external repository metadata into the shipped extension:

- simplify `extensions/vscode/README.md` into a self-contained local README
- update `extensions/vscode/scripts/package.js` to pass:
  - `--allow-missing-repository`
  - `--no-rewrite-relative-links`

Files involved:

- [`extensions/vscode/scripts/package.js`](/Users/evgenij.koronin_1/Documents/Interviews/Beamtrail/ContinueDevLocal/extensions/vscode/scripts/package.js)
- [`extensions/vscode/README.md`](/Users/evgenij.koronin_1/Documents/Interviews/Beamtrail/ContinueDevLocal/extensions/vscode/README.md)

### Install / Reinstall Procedure

The correct install path for validation is:

```bash
code --install-extension /absolute/path/to/extensions/vscode/build/continue-<version>.vsix --force
```

Then reload VS Code:

- `Developer: Reload Window`

This forced reinstall step matters, because repeated testing of hardened UI/activation changes otherwise risks using a stale installed extension.

## UI Hardening Findings

These findings were discovered after exercising the packaged extension UI and should be considered a required hardening layer in addition to core/network hardening.

### Why UI Hardening Is Required

Even after config loading was frozen and network paths were removed, the shipped UI still exposed actions that implied mutability:

- add model
- configure model
- add config
- add rule
- toggle built-in rules
- add MCP server
- edit or manage MCP-related config paths

Those actions were not merely cosmetic. Some of them still triggered backend IPC actions that created files such as:

- `.continue/agents/new-config.yaml`
- `.continue/mcpServers/new-mcp-server.yaml`
- `.continue/mcpServers/new-mcp-server-1.yaml`

Therefore the secure build must harden both:

1. the React UI controls
2. the underlying core message handlers that actually create mutable config artifacts

### UI Locking Strategy

Preferred strategy:

- keep sections visible so users understand what is present in the product
- disable unsafe actions instead of removing entire sections
- show a secure-build tooltip explaining why the action is unavailable
- reject the corresponding backend IPC requests even if some UI path is missed

This is more defensible than relying on UI-only disabling.

### Shared UI Secure-Build Flag

Add a shared UI flag/constants module so the disabled-state behavior is centralized and consistent across config pages:

- [`gui/src/util/secureBuild.ts`](/Users/evgenij.koronin_1/Documents/Interviews/Beamtrail/ContinueDevLocal/gui/src/util/secureBuild.ts)

Purpose:

- define that configuration editing is locked in the secure build
- provide common tooltip text for disabled actions

### Header / Plus Button Controls

The config page headers used reusable add-button components, so disabling the UI required changes in shared header controls:

- [`gui/src/pages/config/components/ConfigHeader.tsx`](/Users/evgenij.koronin_1/Documents/Interviews/Beamtrail/ContinueDevLocal/gui/src/pages/config/components/ConfigHeader.tsx)
- [`gui/src/components/DropdownButton.tsx`](/Users/evgenij.koronin_1/Documents/Interviews/Beamtrail/ContinueDevLocal/gui/src/components/DropdownButton.tsx)

Why:

- these components power the `+` actions for models, rules, configs, and MCP sections
- they needed an explicit disabled state, not just conditional hiding

### Models UI

Unsafe UI paths identified:

- top-level `Add model`
- role-level configure gear buttons for Chat / Autocomplete / Edit
- model-picker dropdown actions such as `Add Chat model`
- model settings gear inside the model selector dropdown

Files to modify:

- [`gui/src/pages/config/sections/ModelsSection.tsx`](/Users/evgenij.koronin_1/Documents/Interviews/Beamtrail/ContinueDevLocal/gui/src/pages/config/sections/ModelsSection.tsx)
- [`gui/src/pages/config/components/ModelRoleRow.tsx`](/Users/evgenij.koronin_1/Documents/Interviews/Beamtrail/ContinueDevLocal/gui/src/pages/config/components/ModelRoleRow.tsx)
- [`gui/src/components/modelSelection/ModelSelect.tsx`](/Users/evgenij.koronin_1/Documents/Interviews/Beamtrail/ContinueDevLocal/gui/src/components/modelSelection/ModelSelect.tsx)

Effect:

- users can still see the selected built-in models
- users cannot add or reconfigure models from the secure build UI

### Rules UI

Unsafe UI paths identified:

- `Add rules`
- toggling built-in secure rules
- editing built-in default/system rules

Files to modify:

- [`gui/src/pages/config/sections/RulesSection.tsx`](/Users/evgenij.koronin_1/Documents/Interviews/Beamtrail/ContinueDevLocal/gui/src/pages/config/sections/RulesSection.tsx)

Required behavior:

- built-in rules with no `sourceFile` must be treated as immutable
- secure built-in rules must not be toggleable
- add-rule actions must be disabled in the secure build
- prompt handling remains allowed because prompts are local content and not a network surface

### Configs UI

Unsafe UI path identified:

- `Add config`

File to modify:

- [`gui/src/pages/config/sections/ConfigsSection.tsx`](/Users/evgenij.koronin_1/Documents/Interviews/Beamtrail/ContinueDevLocal/gui/src/pages/config/sections/ConfigsSection.tsx)

Effect:

- the section remains visible
- creating new assistant/config YAML files from the UI is disabled

### Tools / MCP UI

Unsafe UI paths identified:

- `Add MCP server`
- MCP management actions that imply mutable MCP configuration ownership
- tool policy toggles that let the user materially change runtime behavior

Files to modify:

- [`gui/src/pages/config/sections/ToolsSection.tsx`](/Users/evgenij.koronin_1/Documents/Interviews/Beamtrail/ContinueDevLocal/gui/src/pages/config/sections/ToolsSection.tsx)
- [`gui/src/pages/config/components/ToolPoliciesGroup.tsx`](/Users/evgenij.koronin_1/Documents/Interviews/Beamtrail/ContinueDevLocal/gui/src/pages/config/components/ToolPoliciesGroup.tsx)
- [`gui/src/pages/config/components/ToolPolicyItem.tsx`](/Users/evgenij.koronin_1/Documents/Interviews/Beamtrail/ContinueDevLocal/gui/src/pages/config/components/ToolPolicyItem.tsx)

Effect:

- built-in and MCP tool groups stay visible
- policies become read-only in the secure build
- new MCP config files are not created from the UI

### Backend Enforcement for UI Actions

UI disabling alone is insufficient because several actions go through core message handlers that can still create files if triggered indirectly.

Core enforcement point:

- [`core/core.ts`](/Users/evgenij.koronin_1/Documents/Interviews/Beamtrail/ContinueDevLocal/core/core.ts)

Message handlers that must be blocked for the secure build:

- `config/addModel`
- `config/newAssistantFile`
- `config/addLocalWorkspaceBlock`
- `config/addGlobalRule`

Allowed exception:

- `config/newPromptFile` remains enabled, because prompts are local content and not a network surface

Secure-build error message source:

- [`core/config/secure/secureConfig.ts`](/Users/evgenij.koronin_1/Documents/Interviews/Beamtrail/ContinueDevLocal/core/config/secure/secureConfig.ts)

### Relationship to Existing Core Hardening

The UI hardening layer does not replace immutable-config hardening. It sits on top of it.

The full secure behavior requires all of the following together:

- immutable secure config loading
- network allowlist enforcement
- provider/tool/model registry pruning
- telemetry/control-plane removal
- disabled UI mutation paths
- backend rejection of config-creation IPC actions

## File-Level Plan

## 1. VS Code Shell

### `extensions/vscode/src/extension.ts`

What it does:

- extension entrypoint
- activation error reporting
- telemetry on deactivate

Planned modification:

- remove telemetry/Sentry usage
- simplify activation to secure-only startup path

Effect:

- no external reporting during startup/shutdown

Risk:

- reduced upstream observability; acceptable for secure build

### `extensions/vscode/src/activation/activate.ts`

What it does:

- startup initialization
- creates default config files
- registers YAML schema

Planned modification:

- stop auto-creating mutable config surfaces where possible
- disable schema/UX paths that suggest editable runtime config
- keep only minimal startup initialization required by the secure profile

Effect:

- users are not guided into unsupported runtime customization

Risk:

- some upstream onboarding flows disappear

### `extensions/vscode/src/extension/VsCodeExtension.ts`

What it does:

- creates `Core`
- wires webview, commands, providers, file watchers, auth/session listeners
- reloads config on file changes

Planned modification:

- remove file watchers for `config.json`, `config.yaml`, `config.ts`, global rules
- remove remote config sync hookup
- remove auth/session cloud hooks
- keep only local feature registration

Effect:

- no runtime configuration hot-reload
- no remote/Hub behavior from the VS Code host

Risk:

- some upstream commands and views may need pruning to avoid dead UI

### `extensions/vscode/package.json`

What it does:

- extension manifest
- settings
- commands
- marketplace metadata

Planned modification:

- remove settings for:
  - `remoteConfigServerUrl`
  - `userToken`
  - telemetry-facing options
- remove cloud/help/docs URLs from descriptions where required
- rename/fork identity later if desired

Effect:

- the UI no longer advertises unsupported features

Risk:

- manifest changes may require corresponding command cleanup

## 2. Core Initialization and Config Ownership

### `core/core.ts`

What it does:

- creates `ConfigHandler`, `DocsService`, `CodebaseIndexer`
- bootstraps shared runtime

Planned modification:

- keep core startup
- ensure it operates only against the secure config path
- disable docs/remote services that are not allowed

Effect:

- security policy is enforced centrally across IDE frontends

Risk:

- coupled subsystems may need stubs rather than deletion to keep startup stable

### `core/config/ConfigHandler.ts`

What it does:

- chooses profiles
- merges Hub and local profiles
- reloads config on session/settings/profile changes

Planned modification:

- collapse to a single built-in secure profile
- remove org/profile/Hub selection logic from secure mode
- eliminate local assistant discovery in secure mode

Effect:

- config becomes deterministic and immutable

Risk:

- GUI code expecting profile lists may need fallback values

### `core/config/profile/LocalProfileLoader.ts`

What it does:

- wraps the local config file as a profile loader

Planned modification:

- replace or bypass with a `SecureProfileLoader`
- no disk-based override assistant file support in secure mode

Effect:

- removes user-controlled profile source

### `core/config/profile/doLoadConfig.ts`

What it does:

- top-level config assembly
- YAML vs JSON path selection
- rule loading
- MCP tool injection
- config-dependent tool injection

Planned modification:

- route secure builds to built-in config only
- remove YAML/JSON file existence checks
- remove rule loading from disk
- remove MCP prompt/tool/context injection
- reduce tool set to allowlist

Effect:

- most of the upstream dynamic extension mechanism disappears in secure mode

Risk:

- this is a central high-impact file; regression tests required

## 3. Dynamic Config Loaders to Disable

### `core/config/load.ts`

What it does:

- legacy JSON config loader
- `.continuerc.json` merging
- prompt file loading
- `config.ts` compile/execute path
- remote config overlay

Planned modification:

- disable entirely in secure mode, or remove from the shipped secure fork

Effect:

- closes the biggest dynamic config and arbitrary-code customization surface

Risk:

- some migration/onboarding helpers become obsolete

### `core/config/yaml/loadYaml.ts`

What it does:

- modern YAML config loading
- block injection
- prompt/rule/docs/model/context conversion
- MCP JSON loading

Planned modification:

- disable local/workspace block scanning in secure mode
- optionally replace with deserialization of an internal compiled assistant object
- remove prompt file loading from disk
- remove MCP loading
- only instantiate approved provider types

Effect:

- preserves the upstream config object shape while freezing the source of truth

Risk:

- must keep enough structure for downstream consumers to remain unchanged

### `core/config/loadLocalAssistants.ts`

What it does:

- scans `.continue/agents`, `.continue/assistants`, block directories

Planned modification:

- bypass or hard-disable in secure mode

Effect:

- prevents workspace/user drop-in config extension

### `core/context/mcp/json/loadJsonMcpConfigs.ts`

What it does:

- loads `.continue/mcpServers/*.json`

Planned modification:

- disable entirely in secure mode

Effect:

- removes MCP as a local escape hatch unless later reintroduced as a curated local-only feature

## 4. Paths and Generated Files

### `core/util/paths.ts`

What it does:

- defines `~/.continue` structure
- auto-creates config files and helper artifacts

Planned modification:

- stop creating:
  - `config.yaml`
  - `config.ts`
  - `.continuerc.json`
- keep only directories needed for logs, sessions, indexes if still required

Effect:

- reduces disk-based mutable attack surface

Risk:

- some startup code assumes these files exist; update call sites accordingly

### `core/config/workspace/workspaceBlocks.ts`

What it does:

- creates new workspace/global block files for models, rules, docs, prompts, MCP

Planned modification:

- remove or disable these creation helpers in secure mode

Effect:

- users cannot generate new dynamic config blocks from the UI/commands

## 5. Provider and Tool Allowlisting

### `core/llm/llms/index.ts`

What it does:

- global model provider registry
- converts model description to instantiated provider

Planned modification:

- reduce `LLMClasses` to secure allowlist only, likely:
  - `Ollama`
  - `LMStudio`
  - `LlamaCpp`
  - `TextGenWebUI`
  - `Vllm`
  - possibly local OpenAI-compatible provider classes if pointed to allowed local endpoints
- remove `continue-proxy`
- remove hosted/cloud providers

Effect:

- the secure build cannot instantiate hosted adapters even if config somehow reappears

Risk:

- some tests and UI assumptions around provider availability must be updated

### `core/context/providers/index.ts`

What it does:

- provider registry for `@` context providers

Planned modification:

- shrink to safe local-only providers
- retain `TerminalContextProvider` as read-only context
- remove:
  - web
  - url
  - http
  - google
  - GitHub/GitLab/Jira/Discord/Greptile
  - continue-proxy
  - MCP
  - database providers unless explicitly local-only and approved

Effect:

- prevents hidden network access through context retrieval

### `core/config/loadContextProviders.ts`

What it does:

- loads defaults and configured providers

Planned modification:

- use a secure default provider set only
- reject any unapproved provider name

Effect:

- even if a config source survives, unsafe providers are not instantiated

### `core/tools/index.ts`

What it does:

- declares built-in tools and config-dependent tools

Planned modification:

- remove:
  - `runTerminalCommand`
  - `fetchUrlContent`
  - `searchWeb`
  - `requestRule`
  - `readSkill` if it exposes local skill loading you do not want
  - MCP-injected tools via upstream config path
- keep only approved local file/code tools

Effect:

- agent mode remains useful but loses remote/network reach
- shell execution becomes user-mediated instead of extension-mediated

### `core/tools/definitions/runTerminalCommand.ts`

What it does:

- declares the shell-execution tool exposed to the model/agent

Planned modification:

- remove it from the secure tool registry
- replace prompt/tool guidance so the model asks the user to run commands manually and paste results back

Effect:

- the extension can no longer execute shell commands itself

### `core/tools/implementations/runTerminalCommand.ts`

What it does:

- executes shell commands through child process spawning

Planned modification:

- remove from secure runtime path or hard-disable behind secure mode

Effect:

- closes one of the strongest escape paths for networking and system mutation

### `core/tools/implementations/searchWeb.ts`

What it does:

- web search tool implementation

Planned modification:

- remove or hard-disable

### `core/tools/implementations/fetchUrlContent.ts`

What it does:

- arbitrary URL fetch tool implementation

Planned modification:

- remove or hard-disable

## 6. Cloud / Telemetry / Control Plane Removal

### `core/control-plane/env.ts`

What it does:

- defines production/staging/test/local control-plane endpoints

Planned modification:

- replace with secure-local constants or remove control-plane concept entirely from secure build

Effect:

- no cloud endpoint selection remains

### `core/control-plane/client.ts`

What it does:

- all Hub/control-plane HTTP operations
- trial proxy URL constant

Planned modification:

- remove from secure runtime path, or reduce to a null/stub implementation
- eliminate `TRIAL_PROXY_URL`

Effect:

- no cloud config, secret sync, org listing, or assistant fetch

### `core/util/posthog.ts`

What it does:

- telemetry client setup and event submission

Planned modification:

- replace with no-op implementation

Effect:

- no PostHog traffic

### `core/util/sentry/SentryLogger.ts`

### `core/util/sentry/constants.ts`

### `core/util/sentry/anonymization.ts`

What they do:

- error reporting to Sentry

Planned modification:

- replace with no-op implementation
- remove external DSN constants

Effect:

- no external error-reporting traffic

## 7. Docs and Crawling

### `core/indexing/docs/DocsService.ts`

What it does:

- manages docs indexing and crawling

Planned modification:

- preferred implementation order:
  - first choice: restrict docs indexing to preconfigured approved LAN/local sources only
  - fallback if this adds too much complexity or risk: disable docs indexing entirely in secure phase 1

Effect:

- either closes a major network path entirely or narrows it to a compile-time-approved local/LAN allowlist

Risk:

- if disabled, users lose `@docs`
- if retained for LAN sources, additional validation/enforcement work is required

## 8. Packaging and Binary

### `binary/src/index.ts`

What it does:

- packages `core` into a standalone runtime for IPC/TCP host IDEs

Planned modification:

- no deliverable work planned for phase 1
- avoid unnecessary shared-core breakage, but do not spend implementation budget on binary packaging

Effect:

- VS Code `.vsix` remains the only supported deliverable in scope

### `extensions/vscode/scripts/package.js`

What it does:

- packages the VS Code extension as `.vsix`

Planned modification:

- likely none functionally
- use as final bundle step after code changes and tests pass

## 9. Supporting Packages

### `packages/config-yaml/src/load/getBlockType.ts`

What it does:

- defines YAML block categories

Planned modification:

- likely no direct functional change needed if secure build bypasses loader
- may be left unchanged unless external URLs must be purged aggressively from package references

### `packages/openai-adapters/*`

What it does:

- protocol adapter layer for hosted/OpenAI-like backends

Planned modification:

- probably leave shared mechanics in place if local OpenAI-compatible servers are retained
- remove unused upstream-specific adapters if they ship external URLs in runtime code

### `packages/llm-info/*`

What it does:

- model metadata

Planned modification:

- optional pruning if external model metadata becomes dead weight or leaves unwanted references

## Recommended New Files

### `core/config/secure/secureConfig.ts`

Purpose:

- compile-time source of truth for the secure plugin

Contents:

- immutable model list
- immutable selected roles
- immutable tool allowlist
- immutable context provider allowlist
- immutable feature flags

### `core/security/networkPolicy.ts`

Purpose:

- central host validation policy

Contents:

- loopback/private-host allowlist logic
- public/external host rejection
- helper for both fetch and provider validation

### `core/security/secureMode.ts`

Purpose:

- single switch for secure-build behavior

Contents:

- runtime/build-time flags
- helper guards for config/UI/provider/tool codepaths

## Functional Impact Summary

Preserved:

- local chat
- local edit/apply
- local autocomplete
- local codebase context
- local indexing
- local/self-hosted model support

Removed or restricted:

- Hub / Mission Control
- cloud auth
- telemetry / Sentry
- remote config
- dynamic local config
- MCP
- extension-driven shell execution
- external docs crawling
- web/URL/http context
- web search / URL fetch tools
- hosted model providers

## Testing Plan

## Unit Tests

Add or update tests for:

- secure config loader returns built-in config only
- disk config files are ignored in secure mode
- hosted providers are rejected
- unsafe context providers are rejected
- unsafe tools are absent
- external URLs are rejected by network policy
- allowlisted loopback/private hosts are accepted
- MCP loading is disabled

Likely locations:

- `core/config/*.vitest.ts`
- `core/config/profile/*.vitest.ts`
- `core/tools/*.vitest.ts`
- `core/context/providers/*.vitest.ts`
- new `core/security/*.vitest.ts`

## Integration Tests

Add targeted integration tests for:

- VS Code extension starts without any user config files
- agent/chat/edit/autocomplete still work with bundled secure config
- attempts to modify `~/.continue/config.yaml` do not affect behavior
- attempts to configure public URLs fail

Possible locations:

- `extensions/vscode/src/autocomplete/__tests__/`
- `extensions/vscode/e2e/tests/`

## Static Validation

Add repository checks for:

- forbidden external URLs in shipped runtime source
- forbidden provider classes in secure registry
- forbidden commands/settings in extension manifest

Recommended:

- a grep-based CI script for the secure distribution target

## Build / Bundle Plan

Primary bundle path:

1. `npm --prefix extensions/vscode run test`
2. `npm --prefix core run vitest` and/or `npm --prefix core test`
3. `npm --prefix extensions/vscode run prepackage`
4. `npm --prefix extensions/vscode run package`

Expected output:

- `.vsix` under `extensions/vscode/build/`

## Risks and Tradeoffs

### Risk: over-pruning breaks feature assumptions

Mitigation:

- keep internal config object shape stable
- stub cloud features before deleting them

### Risk: terminal tool can bypass network restrictions

Mitigation:

- remove `run_terminal_command` entirely in the secure build
- retain only `@terminal` as read-only context

### Risk: “no external URLs in source” is broader than runtime code

Mitigation:

- clarify scope before implementation freeze
- treat shipped runtime first
- optionally clean tests/docs/package metadata second

### Risk: local-network allowance needs exact definition

Mitigation:

- use an explicit compile-time allowlist of approved LAN/private hosts or IPs rather than broad subnet trust

## Recommended First Implementation Slice

The safest first coding slice after approval:

1. Add secure mode and built-in secure config.
2. Route `ConfigHandler` / `doLoadConfig` to built-in config only.
3. Remove remote config, `config.ts`, YAML/JSON disk loading in secure mode.
4. Prune provider and tool registries, including removal of `run_terminal_command` while retaining `@terminal`.
5. Decide docs path:
   keep only preconfigured LAN/local docs sources if straightforward, otherwise disable `@docs`.
6. Stub telemetry, Sentry, control plane.
7. Add central network policy.
8. Add tests.
9. Build `.vsix`.

## Decision Recommendation

Proceed with a hard fork strategy, not a config-only strategy.

Reason:

- config-only hardening cannot satisfy the requirement that developers and end users must not be able to re-enable external access
- only code-level removal plus policy enforcement provides a defensible result

## Decisions Captured

- allow `localhost` plus explicit compile-time allowlist of approved LAN/private hosts/IPs
- keep `@terminal`, remove `run_terminal_command`, and rely on user-executed shell commands when needed
- target VS Code `.vsix` only
- for docs: prefer compile-time-approved LAN/local sources only; if that is too invasive, remove `@docs` in phase 1
- enforce URL removal in shipped runtime code first
