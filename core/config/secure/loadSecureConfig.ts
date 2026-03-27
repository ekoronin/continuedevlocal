import { ConfigResult } from "@continuedev/config-yaml";

import { ContinueConfig, IDE, ILLMLogger } from "../../index.js";
import { configYamlToContinueConfig } from "../yaml/loadYaml.js";
import { rectifySelectedModelsFromGlobalContext } from "../selectedModels.js";
import { getConfigDependentToolDefinitions } from "../../tools/index.js";
import { SECURE_BUILT_IN_CONFIG, SECURE_PROFILE_ID } from "./secureConfig.js";

export async function loadSecureContinueConfig(options: {
  ide: IDE;
  ideInfo: Awaited<ReturnType<IDE["getIdeInfo"]>>;
  uniqueId: string;
  llmLogger: ILLMLogger;
  profileId?: string;
}): Promise<ConfigResult<ContinueConfig>> {
  const {
    ide,
    ideInfo,
    uniqueId,
    llmLogger,
    profileId = SECURE_PROFILE_ID,
  } = options;

  const { config, errors } = await configYamlToContinueConfig({
    unrolledAssistant: SECURE_BUILT_IN_CONFIG,
    ide,
    ideInfo,
    uniqueId,
    llmLogger,
    workOsAccessToken: undefined,
    options: {
      includePromptFiles: false,
      includeMcpServers: false,
      includeDocs: false,
      addDefaultEmbeddingsModel: false,
    },
  });

  config.docs = [];
  config.disableIndexing = true;
  config.allowAnonymousTelemetry = false;
  config.analytics = undefined;
  config.tools.push(
    ...(await getConfigDependentToolDefinitions({
      rules: config.rules,
      enableExperimentalTools: false,
      isSignedIn: false,
      isRemote: await ide.isWorkspaceRemote(),
      modelName: config.selectedModelByRole.chat?.model,
      ide,
    })),
  );

  const securedConfig = rectifySelectedModelsFromGlobalContext(
    config,
    profileId,
  );

  return {
    config: securedConfig,
    errors,
    configLoadInterrupted: false,
  };
}
