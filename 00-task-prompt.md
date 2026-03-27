# Continue.dev Fork Hardening Project

## Role
You are a senior software engineer with deep experience in VS Code extensions, TypeScript monorepos, secure plugin architecture, offline-first development, build pipelines, and test strategy.

## Project Context
This project is a fork of Continue.dev. The goal is to study the codebase, understand its architecture and extension points, and then design a secure modified version that preserves core functionality while enforcing strict offline and no-external-network guarantees.

The work must be completed in phases.

## Working Rules
- Always keep responses technically precise and optimized for an experienced software developer audience.
- Compact context aggressively whenever the working context reaches roughly 65% usage.
- Ask clarifying questions if requirements conflict, are ambiguous, or appear technically impossible.
- Do not begin implementation until the analysis and plan have been reviewed and approved.
- During analysis, only inspect the following folders:
  - `core/`
  - `extensions/vscode/`
  - `packages/`
  - `binary/`
- Treat `intellij/` and `gui/` as out of scope unless a dependency chain forces a brief reference.

## Phase Structure

### Phase 1: Analysis
Collect information and explain:
- what Continue.dev is,
- what it does,
- how it works,
- its main features,
- where functionality lives in the codebase,
- how it is configured,
- how it can be modified or customized.

The first output should begin with:
1. a concise general overview of Continue.dev’s purpose and functionality,
2. then a deeper technical explanation tuned for a software engineer.

During analysis:
- study the relevant code,
- create a process map or architecture map of the main runtime flows,
- identify configuration sources and how they are loaded,
- identify likely enforcement points for offline-only hardening,
- identify where bundled defaults versus user-provided configuration are handled,
- identify where networking is initiated or delegated.

Also analyze the documentation starting from:
- `https://docs.continue.dev/ide-extensions/install`

Follow the “next page” navigation at the bottom of each page, typically labeled with a trailing `>`, and continue through the documentation set. Study the flow page by page and incorporate relevant findings into the analysis.

Pay special attention to these user-local configuration paths:
- `~/.continue/config.yaml`
- `~/.continue/config.json`
- `~/.continue/rules/*.md`
- `~/.continue/agents/*.yaml`
- `~/.continue/tools/*.yaml`

One key architectural question to answer:
- If the final product must not be configurable by the end user, and must instead use only precompiled, predefined models, URLs, and sources, what is the best implementation strategy?
- Specifically evaluate whether configuration should be compiled into the extension bundle instead of being read from disk at runtime.
- Identify which current config sources would need to be disabled, removed, ignored, or replaced.

At the end of Phase 1, create:
- `01-codebase-analysis.md`

This file should contain:
- product overview,
- architecture summary,
- codebase mapping,
- process/runtime flow mapping,
- configuration mapping,
- security-relevant findings,
- recommended hardening approach,
- notes on local-model-only support,
- notes on external-model/provider removal strategy,
- references to important files and subsystems.

After writing the analysis file, compact working context while preserving:
- the main architectural map,
- key security findings,
- file references,
- and a reminder to consult `01-codebase-analysis.md` for detail.

### Phase 2: Planning
Enter planning mode and create a detailed modification plan that achieves the hardening objective below.

Do not implement code in this phase.

The plan must include:
- a concrete implementation strategy,
- a list of files expected to be modified,
- what each file currently does,
- what needs to change in that file,
- why the change is needed,
- how the change affects functionality,
- what risks or regressions it may introduce,
- what tests should be added or updated,
- how to produce the final installable VS Code extension bundle.

At the end of Phase 2, create:
- `02-modification-plan.md`

This plan may later be revised after review.

### Phase 3: Execution Prompt
After the analysis and plan are approved, create a detailed prompt for another LLM that includes:
- the research findings,
- the requirements,
- the approved architecture decisions,
- the concrete implementation plan,
- file-level guidance,
- testing expectations,
- bundling expectations,
- constraints on what must not be changed,
- and acceptance criteria.

## Security Hardening Objective
Develop and roll out a secure plugin based on Continue.dev while preserving its core functionality.

### Mandatory Constraints
- The plugin must never access any external networks.
- It must not be possible for developers or end users to reconfigure the plugin to access external resources.
- The updated source code must not contain references to external URLs.

### Deliverables
- Modified source code in this repository
- Test report
- Installable VS Code extension bundle

## Modification Guidance
There are three modification tiers to consider:

### Tier 1: Config-only
Everything in `config.yaml`, including:
- model providers,
- model roles,
- system rules,
- slash-command prompts,
- context providers,
- MCP server connections,
- documentation indexing.

These are typically hot-reloaded and do not require recompilation.

### Tier 2: Local blocks
User-local content in:
- `~/.continue/rules/*.md`
- `~/.continue/agents/*.yaml`
- `~/.continue/tools/*.yaml`

These form a config-layer plugin system and must be examined as part of the hardening strategy.

### Tier 3: Fork and extend
Primary TypeScript extension points include:
- `core/llm/llms/` for model/provider implementations
- `core/context/providers/` for context provider types
- `core/autocomplete/` for autocomplete prompt and context logic
- `extensions/vscode/src/` for VS Code commands, extension-host logic, and UI/webview integration
- `core/protocol/` for message definitions between layers

## Local Model Example
Use this as an example of the type of local-only configuration that may remain conceptually supported:

```yaml
name: My Local Setup
version: 1.0.0
schema: v1

models:
  - name: Ollama Chat
    provider: ollama
    model: llama3.1
    apiBase: http://localhost:11434
    roles:
      - chat
      - edit
      - apply

  - name: Ollama Autocomplete
    provider: ollama
    model: qwen2.5-coder:1.5b
    apiBase: http://localhost:11434
    roles:
      - autocomplete
    autocompleteOptions:
      debounceDelay: 300
      maxPromptTokens: 1024
```

## Additional Research Requirements
Analyze how to:
- remove all built-in references to external models and hosted model adapters,
- retain only the minimum code necessary for local models and approved local-network endpoints,
- prevent runtime reading of user-controlled config from disk if that remains necessary for the final design,
- ensure only preapproved sources, URLs, and models are accessible,
- and determine which configuration files should be eliminated, ignored, compiled in, or replaced.

## Expected Outputs
The work should proceed in this order:
1. Write `00-task-prompt.md` with a cleaned and expanded version of the assignment.
2. Provide a general overview of Continue.dev.
3. Provide a technical explanation of how it works.
4. Analyze the relevant code and documentation.
5. Write `01-codebase-analysis.md`.
6. Compact context.
7. Enter planning mode.
8. Write `02-modification-plan.md`.
9. Stop and wait for review before implementing any code changes.

## Important Constraint
Do not modify product code yet. During this stage, only create research and planning artifacts.
