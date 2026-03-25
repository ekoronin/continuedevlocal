# Continue.dev Fork Analysis

## Executive Overview

Continue.dev is an AI coding assistant platform that embeds into the IDE and exposes four main interaction styles:

- `Autocomplete`: inline code completions while typing
- `Edit`: targeted code transformation against selected ranges
- `Chat`: conversational code understanding with manual context injection
- `Agent / Plan`: tool-using autonomous workflows over the workspace

In this fork, the VS Code extension is only the shell. Most of the real behavior lives in `core/`. The extension host wires VS Code APIs, webviews, commands, and editor events into a shared runtime. That runtime loads configuration, instantiates model providers, registers context providers, exposes tools, runs indexing, and manages docs/MCP integrations.

The current upstream architecture is intentionally highly extensible and highly configurable. That is good for a general-purpose OSS plugin, but it is the opposite of the target security model for this assignment. Upstream currently supports:

- local config from disk
- workspace config overlays
- compiled `config.ts`
- remote/shared config
- Continue Hub / control plane
- hosted model providers
- arbitrary `apiBase` endpoints
- MCP servers
- web search / URL fetch tools
- docs crawling and remote URL indexing
- telemetry and error reporting

For the target fork, those capabilities are the main attack surface and must be removed, frozen, or replaced with compile-time policy.

## General Product Overview

From an end-user perspective, Continue is an IDE-native AI assistant that:

- reads code and editor context
- sends prompts and tool definitions to configured LLMs
- receives responses and tool calls
- can edit files, run commands, inspect code, search, and generate diffs
- can index the workspace and documentation for retrieval
- can be customized with YAML/JSON/Markdown blocks and agent/tool definitions

The docs position it around local config plus optionally Hub-managed config. The docs also explicitly support local/offline-style use when paired with local models. Agent mode is tool-capable, Plan mode is read-only, and Chat mode is tool-free. Prompts, rules, models, MCP servers, docs, and context providers are all intended as extension points.

## Technical Overview

### Runtime Topology

Primary runtime chain:

1. VS Code activates the extension.
2. `extensions/vscode/src/extension.ts` calls `setupCa()` and activates the extension host.
3. `extensions/vscode/src/extension/VsCodeExtension.ts` creates:
   - the IDE adapter (`VsCodeIde`)
   - the webview providers
   - the in-process messenger
   - the shared `Core`
4. `core/core.ts` creates:
   - `ConfigHandler`
   - `DocsService`
   - `CodebaseIndexer`
   - `CompletionProvider`
   - logging and session infrastructure
5. `ConfigHandler` selects a profile and reloads config.
6. Config loading constructs the final `ContinueConfig`:
   - models by role
   - context providers
   - tools
   - rules
   - slash commands
   - docs
   - MCP connections
7. VS Code reacts to config updates and enables UI features.

### High-Level Process Map

```text
VS Code activation
  -> VsCodeExtension
    -> Core
      -> ConfigHandler
        -> profile selection
          -> YAML or JSON config load
            -> merge local/workspace/global blocks
            -> instantiate models/providers/tools
            -> start MCP/docs/indexing subsystems
      -> CodebaseIndexer
      -> DocsService
      -> CompletionProvider / NextEdit / Edit flows
    -> webview + commands + file watchers
```

### Primary Responsibility Split

- `extensions/vscode/`
  VS Code-specific host: activation, commands, status bar, file watching, autocomplete registration, webviews, command routing.

- `core/`
  Shared business logic: config loading, LLM abstraction, tool calling, indexing, context providers, rules, MCP, docs, agent mode, edit/autocomplete engines.

- `packages/`
  Supporting packages:
  - `config-yaml`: YAML schema/unrolling/validation
  - `openai-adapters`: provider protocol adapters
  - `llm-info`: model metadata
  - `fetch`: fetch/request layer

- `binary/`
  Bundles `core` into a standalone IPC/TCP-accessible binary for non-VS Code IDE use. Important because it reuses the same `Core`, so hardening should happen in `core`, not only in the VS Code shell.

## Main Code Paths

### 1. Extension Startup

Key files:

- `extensions/vscode/src/extension.ts:14-18`
- `extensions/vscode/src/activation/activate.ts:8-71`
- `extensions/vscode/src/extension/VsCodeExtension.ts:178-260`
- `extensions/vscode/src/extension/VsCodeExtension.ts:260-620`

What happens:

- activation sets up CA and dynamic-loads the real extension host
- global `~/.continue/tsconfig.json` and `.continuerc.json` are auto-created
- `VsCodeExtension` creates webviews, messenger bridge, `Core`, status bar, completion provider, commands, file watchers, auth/session handlers
- file watchers reload config when global config files change

Security implication:

- upstream eagerly creates writable config surfaces under `~/.continue/`
- upstream listens for runtime config mutations and reloads them automatically
- that is incompatible with a compile-time-locked plugin

### 2. Core Initialization

Key files:

- `core/core.ts:130-181`
- `core/core.ts:183-245`

What happens:

- ensures `.continue` runtime directories exist
- creates `ConfigHandler`
- creates `DocsService`
- creates `CodebaseIndexer`
- refreshes indexing on config updates
- routes config updates back to the IDE/webview

Security implication:

- core owns config, docs, indexing, tool execution, and messaging
- if the fork must be secure across IDE frontends, hardening has to be centered in `core/`

### 3. Profile and Config Selection

Key files:

- `core/config/ConfigHandler.ts:60-87`
- `core/config/ConfigHandler.ts:103-225`
- `core/config/ConfigHandler.ts:343-385`
- `core/config/ConfigHandler.ts:507-574`

What happens:

- `ConfigHandler` can load either:
  - Hub/remote profiles via `ControlPlaneClient`
  - local profiles from disk via `LocalProfileLoader`
  - workspace `.continue/agents` / `.continue/assistants`
- config reload cascades whenever session/org/profile/settings change

Security implication:

- current architecture is multi-profile and partially cloud-backed
- local disk customization is intentionally first-class
- both must be simplified or removed for the target fork

### 4. YAML Config Load Path

Key files:

- `core/config/profile/doLoadConfig.ts:73-158`
- `core/config/yaml/loadYaml.ts:49-166`
- `core/config/yaml/loadYaml.ts:183-420`
- `packages/config-yaml/src/load/getBlockType.ts:4-12`

What happens:

- prefers `config.yaml` over `config.json`
- loads local YAML block types:
  - `models`
  - `context`
  - `data`
  - `mcpServers`
  - `rules`
  - `prompts`
  - `docs`
- unrolls assistant references, resolves secrets, merges local blocks
- builds final `ContinueConfig`

Security implication:

- this is the main customization surface in modern Continue
- if end users must not reconfigure behavior, this entire load path should be replaced or tightly constrained

### 5. Legacy JSON Config Load Path

Key files:

- `core/config/load.ts:114-169`
- `core/config/load.ts:171-209`
- `core/config/load.ts:235-420`

What happens:

- loads `~/.continue/config.json`
- merges `.continuerc.json` overlays
- loads prompt files
- supports `config.ts` compilation and execution
- supports remote config overlays via `remoteConfigServerUrl`

Security implication:

- this is one of the highest-risk surfaces
- `config.ts` is arbitrary code execution in the config plane
- `remoteConfigServerUrl` introduces network-controlled runtime config
- both should be removed completely in the hardened fork

## Configuration Surface Map

### Global / User-Level

Defined or created in `core/util/paths.ts`:

- `~/.continue/config.yaml` via `getConfigYamlPath()` at `core/util/paths.ts:119-133`
- `~/.continue/config.json` via `getConfigJsonPath()` at `core/util/paths.ts:114-117`
- `~/.continue/config.ts` via `getConfigTsPath()` at `core/util/paths.ts:143-172`
- `~/.continue/.continuerc.json` via `getContinueRcPath()` at `core/util/paths.ts:213-229`
- `~/.continue/.continueignore`
- `~/.continue/index/`
- `~/.continue/sessions/`
- `~/.continue/dev_data/`
- `~/.continue/.utils/`

### Workspace / Local Blocks

Scanned by `core/config/loadLocalAssistants.ts:103-155` and YAML load code:

- workspace `.continue/agents/*.yaml`
- workspace `.continue/assistants/*.yaml`
- workspace `.continue/models/*.yaml`
- workspace `.continue/context/*.yaml`
- workspace `.continue/data/*.yaml`
- workspace `.continue/mcpServers/*.yaml`
- workspace `.continue/rules/*.md` or YAML-backed rule blocks
- workspace `.continue/prompts/*.md`
- workspace `.continue/docs/*.yaml`
- workspace `.continuerc.json`

### Requested Files vs Observed Reality

The user asked to inspect:

- `~/.continue/config.yaml`
- `~/.continue/config.json`
- `~/.continue/rules/*.md`
- `~/.continue/agents/*.yaml`
- `~/.continue/tools/*.yaml`

Important finding:

- `tools/*.yaml` is **not** a primary upstream config-loading path in the code examined.
- upstream has:
  - built-in tools from code
  - MCP-provided tools
  - agent file metadata for tool references
- the main local file-based tool surfaces are:
  - `.continue/agents/*.yaml`
  - `.continue/mcpServers/*.json`
  - YAML `mcpServers` blocks
- so for the fork, blocking `tools/*.yaml` alone would not materially secure the tool surface.

### Other User-Controlled Dynamic Inputs

- `.continue/rules.md` and colocated rules
- prompt files
- `config.ts`
- environment variables
- secrets resolution
- remote config server
- Mission Control / Hub profiles
- MCP JSON files in `.continue/mcpServers`

## Context Provider Surface

Key files:

- `core/config/loadContextProviders.ts:18-83`
- `core/context/providers/index.ts:43-75`

Default providers always loaded:

- file
- current file
- diff
- terminal
- problems
- rules

Optional providers include network-capable or external-integrating providers such as:

- web
- url
- http
- google
- GitHub issues
- GitLab merge requests
- Jira
- Discord
- Continue proxy
- docs
- MCP
- database/postgres

Security implication:

- context providers are a major hidden network surface
- hardening must not only remove model providers, but also prune context providers to a safe allowlist

Recommended safe baseline:

- file
- current file
- diff
- open files
- folder/file tree
- codebase / repo map if purely local
- terminal only if allowed by policy
- rules

## Tool Surface

Key files:

- `core/tools/index.ts:6-16`
- `core/tools/index.ts:18-54`
- `core/tools/implementations/searchWeb.ts`
- `core/tools/implementations/fetchUrlContent.ts`
- `core/config/profile/doLoadConfig.ts:214-321`

Built-in base tools:

- read file
- create file
- run terminal command
- glob search
- view diff
- read open file
- ls
- create rule block
- fetch URL content

Conditionally added tools:

- request rule
- read skill
- search web
- repo map / subdirectory / codebase / read file range
- edit tools
- grep search

Dynamic tool sources:

- MCP server tools are injected during config load
- agent mode exposes these to models

Security implication:

- `fetch_url_content` and `search_web` are immediate disqualifiers
- MCP tools are arbitrary capability injection
- `run_terminal_command` is not a network API by itself but can become one if the model can run `curl`, `wget`, package managers, etc.
- secure mode needs both:
  - tool removal / allowlisting
  - policy-level command restrictions for terminal execution

## Model Provider Surface

Key files:

- `core/llm/llms/index.ts:12-71`
- `core/llm/llms/index.ts:72-133`
- `core/llm/llms/index.ts:135-196`

Observed upstream provider registry includes many external providers:

- OpenAI
- Anthropic
- Gemini
- Cohere
- Mistral
- Together
- Groq
- Fireworks
- VertexAI
- Bedrock
- OpenRouter
- and many others

Local/self-hostable providers still relevant to the fork:

- Ollama
- LM Studio
- llama.cpp
- Text Generation WebUI
- vLLM
- HuggingFace TGI / TEI
- Docker-backed local adapters
- local OpenAI-compatible endpoints

Security implication:

- the provider registry is too broad
- even if config is frozen, shipping all hosted adapters leaves unused network paths and external URL strings in the source
- best implementation is to reduce the provider registry itself, not only config

## Docs / Indexing Surface

Key files:

- `core/indexing/docs/DocsService.ts:157-167`
- `core/indexing/docs/DocsService.ts:168-220`
- docs crawler files under `core/indexing/docs/crawlers/`

What it does:

- indexes configured documentation sites
- crawls URLs
- embeds content
- stores docs metadata/chunks locally

Security implication:

- this is another explicit network feature
- if the requirement forbids external networking, remote docs crawling must be removed or limited to precompiled, local-only content

## Control Plane / Hub / Remote Services

Key files:

- `core/control-plane/env.ts:15-45`
- `core/control-plane/client.ts:49`
- `core/control-plane/client.ts:114-176`
- `core/context/providers/WebContextProvider.ts:35-56`
- `core/util/posthog.ts:107-127`

Observed external service bindings:

- Continue control plane:
  - `https://api.continue.dev/`
  - stage/test variants
- trial/search proxy:
  - `https://proxy-server-blue-l6vsfbzhba-uw.a.run.app`
- PostHog telemetry:
  - `https://app.posthog.com`
- Sentry DSN in `core/util/sentry/constants.ts`
- Continue Hub / WorkOS / control-plane auth

Security implication:

- these are core upstream online dependencies
- they must be removed, not just disabled

## Docs Findings

### Product / UX

From the docs:

- install flow assumes marketplace install and sign-in
- quick start covers autocomplete, edit, chat, agent
- agent mode uses tools; plan mode is read-only
- customization is centered on models, MCP, rules, prompts, docs, and local YAML

### Hub vs Local

Docs explicitly present two modes:

- Hub-managed config
- local `config.yaml`

The local-config guide states that local config is intended for privacy-sensitive or offline environments and auto-reloads when changed.

### Offline Guide

The docs acknowledge offline/local use as a supported scenario when using local models, but this is still a user-configured path in upstream. It is not a hard security guarantee.

### Relevance to This Fork

The docs match the codebase:

- upstream is designed for configurable online/offline hybrid use
- this assignment requires a different product shape:
  - immutable
  - offline-first / local-network-only
  - no external URLs in source
  - no user reconfiguration toward external services

## Main Security-Relevant Findings

### 1. The current product is configuration-driven, not policy-driven

Most behavior is selected by config at runtime. That makes it flexible, but not enforceable.

### 2. There are too many independent network surfaces

Not just model providers:

- control plane
- telemetry
- Sentry
- docs crawling
- web/url/http context providers
- web search / fetch URL tools
- MCP
- remote config
- arbitrary provider `apiBase`

### 3. Disk-based config is deeply integrated

Config is read from multiple places and hot-reloaded:

- `config.yaml`
- `config.json`
- `.continuerc.json`
- `config.ts`
- `.continue/agents`
- `.continue/assistants`
- `.continue/rules`
- `.continue/prompts`
- `.continue/mcpServers`
- workspace block directories

### 4. `config.ts` is especially risky

It allows executable customization, not just declarative config.

### 5. Agent extensibility is broader than the requested list suggests

Tool exposure is controlled by code, MCP, provider support, and agent definitions, not a single `tools/*.yaml` path.

### 6. Removing external model adapters is necessary but not sufficient

Even with only local model providers, upstream still contains:

- external docs URLs
- cloud auth/session code
- telemetry
- cloud proxies
- remote config features

## Recommended Hardening Strategy

### Recommended Architecture

Best scenario: compile the final product around an immutable, built-in profile and remove all runtime configuration loaders that change network behavior.

Recommended approach:

1. Introduce a compile-time `SECURE_DISTRIBUTION` mode.
2. Replace runtime config discovery with a bundled secure config object.
3. Remove JSON/YAML/config.ts/remote config loading in secure builds.
4. Remove Hub/control-plane/session/auth/telemetry/Sentry integrations in secure builds.
5. Reduce provider registry to an explicit allowlist of local/self-hosted providers.
6. Enforce host/network policy centrally in the fetch layer and in terminal/tool policy.
7. Remove or stub all external URL references from shipped source.
8. Remove all context providers and tools that imply remote/network access.
9. Disable MCP unless there is a separately approved local-only subset.
10. Produce tests that verify both:
    - config immutability
    - network denial

### Why Compile Config In

This is the strongest fit for the stated objective because it:

- eliminates disk-level reconfiguration
- makes the shipped behavior deterministic
- prevents accidental drift between installs
- reduces the attack surface
- simplifies compliance testing

### What Should Be Disabled Entirely

- `config.json`
- `config.yaml`
- `.continuerc.json`
- `config.ts`
- local assistant loading
- local workspace block loading
- prompt file loading from disk
- rule loading from disk
- MCP JSON loading
- Hub profile loading
- control-plane access
- remote config sync
- telemetry
- Sentry
- web search
- URL fetch tools
- docs crawling to remote sites

### What Can Remain

Only features that are strictly local or restricted to explicitly allowed private/local endpoints:

- local/self-hosted model calls
- local codebase indexing
- local context providers
- local editing/autocomplete/chat/agent logic
- optional local docs indexing if source is packaged or points only to preapproved local endpoints

## Best Implementation Scenario for This Assignment

### Preferred Model

Use a built-in secure config module compiled into the extension/binary.

That module should define:

- allowed providers
- allowed models
- allowed `apiBase` values
- allowed roles
- allowed tools
- allowed context providers
- disabled subsystems

### Enforcement Model

Use defense in depth:

1. Compile-time pruning
   Remove unused hosted adapters and cloud integrations.

2. Runtime policy
   Reject any network request whose destination is not loopback/private allowlisted.

3. Config-path removal
   Do not read mutable user/workspace config in secure builds.

4. UI simplification
   Remove settings and commands that imply reconfiguration.

5. Test enforcement
   Add tests that fail if external URLs or external hosts reappear.

## Open Questions / Clarifications Needed Later

These do not block analysis, but they matter before implementation is finalized:

1. Does `localhost` only count as allowed, or are private LAN subnets also allowed?
2. Are packaged docs allowed, or must all docs features be removed?
3. Should terminal execution remain available if network-capable commands are blocked?
4. Should MCP be removed entirely, or can local `stdio` MCP be retained?
5. Does “no references to external URLs in source code” apply only to shipped runtime code, or also tests/build metadata/package-lock files?

My recommendation (approved):

- treat loopback plus an explicit compile-time allowlist of private hosts/IPs as allowed
- remove MCP entirely for phase 1 of hardening
- disable docs crawling unless the source is local/package-bundled
- keep terminal only with a restrictive command policy, or remove it if the security bar is absolute
- interpret the URL requirement against shipped source and runtime assets first, then tighten tests/build files as a second pass if required

## File Map for Modification Planning

Highest-value files for the hardening fork:

- `extensions/vscode/src/extension.ts`
- `extensions/vscode/src/activation/activate.ts`
- `extensions/vscode/src/extension/VsCodeExtension.ts`
- `extensions/vscode/package.json`
- `core/core.ts`
- `core/config/ConfigHandler.ts`
- `core/config/profile/doLoadConfig.ts`
- `core/config/profile/LocalProfileLoader.ts`
- `core/config/load.ts`
- `core/config/yaml/loadYaml.ts`
- `core/config/loadLocalAssistants.ts`
- `core/config/loadContextProviders.ts`
- `core/context/providers/index.ts`
- `core/context/mcp/json/loadJsonMcpConfigs.ts`
- `core/tools/index.ts`
- `core/tools/implementations/searchWeb.ts`
- `core/tools/implementations/fetchUrlContent.ts`
- `core/control-plane/env.ts`
- `core/control-plane/client.ts`
- `core/util/posthog.ts`
- `core/util/sentry/*`
- `core/llm/llms/index.ts`
- selected provider files under `core/llm/llms/`
- `packages/config-yaml/src/load/getBlockType.ts`
- `binary/src/index.ts`

## Bottom Line

Continue upstream is architected as a configurable AI platform with a large online surface. For this assignment, the cleanest and safest path is not to “configure it securely,” but to turn the fork into a policy-locked distribution:

- fixed config
- reduced provider set
- no remote control plane
- no user reconfiguration
- no external network path
- explicit runtime host allowlist for local/self-hosted endpoints only

That preserves the local coding assistant functionality while materially changing the trust model from “user-customizable agent platform” to “locked-down secure enterprise extension”.
