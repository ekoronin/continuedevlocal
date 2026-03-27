import { LLMOptions } from "../../index.js";

import OpenAI from "./OpenAI.js";

class zAI extends OpenAI {
  static providerName = "zAI";
  static defaultOptions: Partial<LLMOptions> = {
    apiBase: "EXTERNAL_URL_REMOVED",
    useLegacyCompletionsEndpoint: false,
  };
}

export default zAI;
