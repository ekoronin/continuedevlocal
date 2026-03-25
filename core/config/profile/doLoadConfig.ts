import {
  AssistantUnrolled,
  ConfigResult,
  PackageIdentifier,
} from "@continuedev/config-yaml";

import {
  ContinueConfig,
  IDE,
  ILLMLogger,
  SerializedContinueConfig,
} from "../../index.js";
import { ControlPlaneClient } from "../../control-plane/client.js";
import { loadSecureContinueConfig } from "../secure/loadSecureConfig.js";

export default async function doLoadConfig(options: {
  ide: IDE;
  controlPlaneClient: ControlPlaneClient;
  llmLogger: ILLMLogger;
  overrideConfigJson?: SerializedContinueConfig;
  overrideConfigYaml?: AssistantUnrolled;
  profileId: string;
  overrideConfigYamlByPath?: string;
  orgScopeId: string | null;
  packageIdentifier: PackageIdentifier;
}): Promise<ConfigResult<ContinueConfig>> {
  const { ide, llmLogger, profileId } = options;
  const ideInfo = await ide.getIdeInfo();
  const uniqueId = await ide.getUniqueId();

  return loadSecureContinueConfig({
    ide,
    ideInfo,
    uniqueId,
    llmLogger,
    profileId,
  });
}
