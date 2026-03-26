# Dead Code Removal Report

This report summarizes the deleted-file set in the current worktree after the secure VS Code-only hardening and repo-wide external-URL cleanup.

Deleted files currently tracked by `git diff --name-status`: `1101`

## 1. Targeted Code Deletions

These are source files removed directly because they were dead or incompatible with the hardened secure build.

### Context providers

- `core/context/providers/ContinueProxyContextProvider.ts`
- `core/context/providers/DatabaseContextProvider.ts`
- `core/context/providers/DiscordContextProvider.ts`
- `core/context/providers/GitHubIssuesContextProvider.ts`
- `core/context/providers/GitLabMergeRequestContextProvider.ts`
- `core/context/providers/GoogleContextProvider.ts`
- `core/context/providers/GreptileContextProvider.ts`
- `core/context/providers/HttpContextProvider.ts`
- `core/context/providers/JiraIssuesContextProvider/index.ts`
- `core/context/providers/JiraIssuesContextProvider/JiraClient.ts`
- `core/context/providers/MCPContextProvider.ts`
- `core/context/providers/OSContextProvider.ts`
- `core/context/providers/PostgresContextProvider.ts`

Reason:

- external SaaS / web / database / MCP context surfaces were removed from the shipped secure path
- Jira was deprecated, externally networked, and no longer registered in the hardened provider index

### Related provider tests

- `core/context/providers/HttpContextProvider.test.ts`
- `core/context/providers/_context-providers.vitest.ts`

Reason:

- these only covered deleted provider paths

### Cloud / hosted LLM provider implementations

- `core/llm/llms/Asksage.ts`
- `core/llm/llms/Bedrock.ts`
- `core/llm/llms/Cerebras.ts`
- `core/llm/llms/Cloudflare.ts`
- `core/llm/llms/DeepInfra.ts`
- `core/llm/llms/Fireworks.ts`
- `core/llm/llms/Flowise.ts`
- `core/llm/llms/FunctionNetwork.ts`
- `core/llm/llms/Groq.ts`
- `core/llm/llms/HuggingFaceInferenceAPI.ts`
- `core/llm/llms/NCompass.ts`
- `core/llm/llms/Nous.ts`
- `core/llm/llms/Nvidia.ts`
- `core/llm/llms/SageMaker.ts`
- `core/llm/llms/SambaNova.ts`
- `core/llm/llms/SiliconFlow.ts`
- `core/llm/llms/TARS.ts`
- `core/llm/llms/Tensorix.ts`
- `core/llm/llms/Venice.ts`
- `core/llm/llms/VertexAI.ts`
- `core/llm/llms/WatsonX.ts`

Reason:

- these providers are not part of the hardened local/LAN allowlist
- they were dead from the secure VS Code registry perspective
- removing them also removed large amounts of external-provider logic and URL-bearing metadata

### Related LLM tests / support files

- `core/llm/llms/Anthropic.vitest.ts`
- `core/llm/llms/Bedrock.test.ts`
- `core/llm/llms/Cohere.vitest.ts`
- `core/llm/llms/Fireworks.vitest.ts`
- `core/llm/llms/Groq.vitest.ts`
- `core/llm/llms/OpenAI-compatible-core.vitest.ts`
- `core/llm/llms/OpenAI-compatible.vitest.ts`
- `core/llm/llms/test/supportsFim.test.ts`
- `core/llm/llms/BedrockImport.ts`
- `core/llm/llms/llmTestHarness.ts`

Reason:

- these existed only to support deleted provider branches or the wider hosted-provider matrix

### VS Code / GUI files

- `extensions/vscode/src/lang-server/codeLens/providers/DownloadYamlExtensionCodeLensProvider.ts`
- `gui/src/components/CliInstallBanner.tsx`
- `gui/src/components/CliInstallBanner.test.tsx`
- `gui/src/forms/AddModelForm.tsx`
- `gui/src/pages/AddNewModel/configs/completionParamsInputs.ts`
- `gui/src/pages/AddNewModel/configs/models.ts`
- `gui/src/pages/AddNewModel/configs/openRouterModel.ts`
- `gui/src/pages/AddNewModel/configs/providers.ts`

Reason:

- these files exposed public docs links, CLI promotion, or add-model/provider catalog flows that are intentionally disabled in the secure extension

## 2. Non-Deliverable Trees Removed

These deletions were broader. They were removed because they are outside the secure `.vsix` deliverable and contained large amounts of public-URL-heavy content.

### `docs/` removed in full

Reason:

- documentation tree only
- not needed for the shipped secure extension
- carried extensive public-site references, assets, and examples

### `extensions/cli/` removed in full

Reason:

- the deliverable scope is the hardened VS Code extension only
- the CLI is a separate product surface with unrelated UI, tests, docs, and remote/help flows

### `packages/continue-sdk/` removed in full

Reason:

- generated SDK / API surface not needed for the VS Code `.vsix`
- carried control-plane and public API material outside the hardened extension scope

## 3. Related Non-Deletion Cleanup

These files were not deleted, but were rewritten or sanitized to support the URL purge and secure build:

- `core/context/mcp/MCPOauth.vitest.ts`
- `core/util/ollamaHelper.ts`
- `core/util/repoUrl.ts`
- `core/util/repoUrl.vitest.ts`
- `core/util/sanitization.vitest.ts`
- `core/vendor/modules/@xenova/transformers/src/env.js`
- `core/vendor/modules/@xenova/transformers/src/models.js`
- `core/vendor/modules/@xenova/transformers/src/tokenizers.js`
- `gui/src/components/UnifiedTerminal/UnifiedTerminal.tsx`
- `gui/src/components/UnifiedTerminal/UnifiedTerminal.test.tsx`

Reason:

- these still participate in the shipped build and needed to be repaired after the repo-wide URL sanitization
- they now avoid public URL literals while preserving the secure VS Code build

## 4. Validation

- `core` TypeScript build passed
- `gui` TypeScript build passed
- `extensions/vscode` TypeScript build passed
- strict literal URL scan passed with:
  - `rg --pcre2 -n "https://|http://(?!localhost|127\\.0\\.0\\.1)|www\\." ...`

## 5. Notes

- The `1101` count is the current deleted-file count in the worktree, not just the hand-picked source deletions.
- The largest contributors are the full removals of `docs/`, `extensions/cli/`, and `packages/continue-sdk/`.
- The secure VS Code path is restored to a buildable state after the repo-wide URL purge.
