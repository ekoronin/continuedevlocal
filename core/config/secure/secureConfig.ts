import { AssistantUnrolled } from "@continuedev/config-yaml";

export const SECURE_PROFILE_ID = "secure-local";
export const SECURE_PROFILE_TITLE = "Secure Local Config";
export const SECURE_CONFIGURATION_EDITING_DISABLED_MESSAGE =
  "Configuration editing is disabled in the secure local build.";

export const SECURE_ALLOWED_LLM_PROVIDERS = [
  "docker",
  "huggingface-tgi",
  "huggingface-tei",
  "llamacpp",
  "llamafile",
  "lmstudio",
  "ollama",
  "openai",
  "test",
  "text-gen-webui",
  "vllm",
] as const;

export const SECURE_BUILT_IN_CONFIG: AssistantUnrolled = {
  name: SECURE_PROFILE_TITLE,
  version: "1.0.0",
  schema: "v1",
  requestOptions: {
    timeout: 600000,
    verifySsl: true,
  },
  models: [
    {
      name: "Local Chat",
      provider: "ollama",
      model: "qwen3.5:35b",
      apiBase: "http://127.0.0.1:11434",
      roles: ["chat", "edit", "apply"],
      capabilities: ["tool_use"],
    },
    {
      name: "Local Autocomplete",
      provider: "ollama",
      model: "qwen3.5:35b",
      apiBase: "http://127.0.0.1:11434",
      roles: ["autocomplete"],
      autocompleteOptions: {
        debounceDelay: 300,
        maxPromptTokens: 1024,
      },
    },
  ],
  rules: [
    {
      name: "secure-local-only",
      description:
        "Operate only against local files and approved LAN services.",
      alwaysApply: true,
      rule: [
        "This secure build must never rely on public Internet resources.",
        "Use only the built-in local/LAN models and local workspace context.",
        "Do not suggest changing provider endpoints or configuration at runtime.",
      ].join(" "),
    },
    {
      name: "manual-terminal-workflow",
      description: "Ask the user to run shell commands manually.",
      alwaysApply: true,
      rule: [
        "The extension cannot execute shell commands.",
        "When a command is needed, tell the user the exact command to run in the VS Code terminal and ask them to paste the output back into chat.",
      ].join(" "),
    },
  ],
};
