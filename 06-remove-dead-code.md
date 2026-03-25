# Dead Code Removal Report

This report cross-checks the current worktree and lists every source file that has been deleted as part of the secure VS Code-only hardening cleanup.

Deleted files in the current worktree: `48`

## 1. Context Providers Removed

These providers were removed because they enabled external services, remote resources, MCP-driven dynamic context, or other surfaces that are not part of the hardened local-only VS Code build.

- `core/context/providers/ContinueProxyContextProvider.ts`
  - Removed because it depended on Continue proxy / cloud flows.
- `core/context/providers/DatabaseContextProvider.ts`
  - Removed because database-backed remote context is outside the secure local-only scope.
- `core/context/providers/DiscordContextProvider.ts`
  - Removed because it targets an external SaaS integration.
- `core/context/providers/GitHubIssuesContextProvider.ts`
  - Removed because it targets external GitHub network access.
- `core/context/providers/GitLabMergeRequestContextProvider.ts`
  - Removed because it targets external GitLab network access.
- `core/context/providers/GoogleContextProvider.ts`
  - Removed because it depends on Google / web-backed context.
- `core/context/providers/GreptileContextProvider.ts`
  - Removed because it depends on an external hosted service.
- `core/context/providers/HttpContextProvider.ts`
  - Removed because arbitrary HTTP/URL context is incompatible with the hardened network policy.
- `core/context/providers/MCPContextProvider.ts`
  - Removed because dynamic MCP-provided context was intentionally cut from the secure build.
- `core/context/providers/OSContextProvider.ts`
  - Removed as part of pruning non-essential provider surfaces from the shipped secure path.
- `core/context/providers/PostgresContextProvider.ts`
  - Removed because database/network-backed context is outside the target secure surface.

### Related tests removed

- `core/context/providers/HttpContextProvider.test.ts`
  - Removed with `HttpContextProvider.ts`.
- `core/context/providers/_context-providers.vitest.ts`
  - Removed because it covered provider combinations that included deleted providers.

## 2. External / Cloud LLM Provider Sources Removed

These provider implementations were deleted because they are no longer registered or allowed in the secure fork, which is limited to preconfigured local/LAN-compatible model flows.

- `core/llm/llms/Asksage.ts`
- `core/llm/llms/Cerebras.ts`
- `core/llm/llms/Cloudflare.ts`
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

Reason for all files above:

- each implementation represented an external hosted model provider or external-facing integration no longer reachable from the hardened provider registry
- keeping them in-tree would retain dead code and public-service references without contributing to the secure VSIX deliverable

## 3. LLM Test Files Removed With Dead Providers

These tests only existed for providers or compatibility layers that were removed from the secure build.

- `core/llm/llms/Anthropic.vitest.ts`
  - Removed because Anthropic is not part of the hardened local-only shipping path.
- `core/llm/llms/Bedrock.test.ts`
  - Removed with Bedrock-related external-provider cleanup.
- `core/llm/llms/Cohere.vitest.ts`
  - Removed because Cohere is not part of the secure provider set.
- `core/llm/llms/Fireworks.vitest.ts`
  - Removed with `Fireworks.ts`.
- `core/llm/llms/Groq.vitest.ts`
  - Removed with `Groq.ts`.
- `core/llm/llms/OpenAI-compatible-core.vitest.ts`
  - Removed because broad OpenAI-compatible hosted-provider coverage is no longer in scope for the secure fork.
- `core/llm/llms/OpenAI-compatible.vitest.ts`
  - Removed for the same reason.
- `core/llm/llms/test/supportsFim.test.ts`
  - Removed because it only supported the wider provider matrix that was pruned.

## 4. LLM Support / Utility Files Removed

- `core/llm/llms/BedrockImport.ts`
  - Removed as dead support code for Bedrock-related paths that are no longer part of the secure distribution.
- `core/llm/llms/llmTestHarness.ts`
  - Removed because it existed to support the now-deleted provider tests and broader matrix validation.

## 5. VS Code Extension Files Removed

- `extensions/vscode/src/lang-server/codeLens/providers/DownloadYamlExtensionCodeLensProvider.ts`
  - Removed because it injected a public documentation link into YAML files.
  - The secure build keeps editor behavior local and no longer opens public reference pages from CodeLens.

## 6. GUI Files Removed

### CLI promotion surfaces

- `gui/src/components/CliInstallBanner.tsx`
  - Removed because it promoted installation of the external Continue CLI and linked to public docs.
  - That workflow is not needed for the hardened local VS Code extension.
- `gui/src/components/CliInstallBanner.test.tsx`
  - Removed because it only tested the deleted CLI banner.

### Add-model and provider catalog surfaces

- `gui/src/forms/AddModelForm.tsx`
  - Removed because the secure build does not allow adding models from the UI.
  - The form also depended on large external-provider metadata and public setup links.
- `gui/src/pages/AddNewModel/configs/completionParamsInputs.ts`
  - Removed because it only supported the deleted add-model form.
- `gui/src/pages/AddNewModel/configs/models.ts`
  - Removed because it was a large external/open catalog of model presets no longer exposed by the secure build.
- `gui/src/pages/AddNewModel/configs/openRouterModel.ts`
  - Removed because OpenRouter discovery is external-network functionality and the add-model flow was removed.
- `gui/src/pages/AddNewModel/configs/providers.ts`
  - Removed because it contained external provider definitions, API-key links, download links, and dynamic remote model discovery.

## 7. Summary By Area

- Context provider sources and tests removed: `13`
- LLM provider / support / test files removed: `28`
- VS Code host files removed: `1`
- GUI files removed: `6`

Total removed files: `48`

## 8. Related Non-Deletion Cleanup

These files were not deleted, but were simplified to detach them from removed code and public-link behavior:

- `core/core.ts`
- `core/config/createNewAssistantFile.ts`
- `core/config/util.ts`
- `core/config/validation.ts`
- `core/config/workspace/workspaceBlocks.ts`
- `core/context/mcp/MCPConnection.ts`
- `core/context/providers/JiraIssuesContextProvider/JiraClient.ts`
- `core/indexing/docs/DocsService.ts`
- `core/promptFiles/createNewPromptFile.ts`
- `core/util/constants.ts`
- `extensions/vscode/src/autocomplete/completionProvider.ts`
- `extensions/vscode/src/commands.ts`
- `extensions/vscode/src/extension/ConfigYamlDocumentLinkProvider.ts`
- `extensions/vscode/src/lang-server/codeLens/providers/index.ts`
- `extensions/vscode/src/lang-server/codeLens/registerAllCodeLensProviders.ts`
- `extensions/vscode/src/util/errorHandling.ts`
- `extensions/vscode/src/webviewProtocol.ts`
- `gui/src/components/OnboardingCard/components/OllamaStatus.tsx`
- `gui/src/components/OnboardingCard/components/OnboardingProvidersTab.tsx`
- `gui/src/components/config/FatalErrorNotice.tsx`
- `gui/src/components/mainInput/TipTapEditor/utils/getSuggestion.ts`
- `gui/src/components/modelSelection/ModelCard.tsx`
- `gui/src/components/modelSelection/ModelSelect.tsx`
- `gui/src/components/modelSelection/ModelSelectionListbox.tsx`
- `gui/src/pages/config/features/account/AccountDropdown.tsx`
- `gui/src/pages/config/features/indexing/IndexingProgressErrorText.tsx`
- `gui/src/pages/config/index.tsx`
- `gui/src/pages/config/sections/HelpSection.tsx`
- `gui/src/pages/config/sections/IndexingSettingsSection.tsx`
- `gui/src/pages/config/sections/ModelsSection.tsx`
- `gui/src/pages/error.tsx`
- `gui/src/pages/gui/Chat.tsx`
- `gui/src/pages/gui/StreamError.tsx`
- `gui/src/util/errorAnalysis.ts`
- `gui/src/util/localStorage.ts`

## 9. Validation

- `core` TypeScript build passed.
- `gui` TypeScript/Vite build passed.
- VS Code packaging passed.
- Current artifact: `extensions/vscode/build/continue-1.4.0.vsix`
