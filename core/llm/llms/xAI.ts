import { LLMOptions } from "../../index.js";

import OpenAI from "./OpenAI.js";

class xAI extends OpenAI {
  static providerName = "xAI";
  static defaultOptions: Partial<LLMOptions> = {
    apiBase: "EXTERNAL_URL_REMOVED",
  };

  supportsCompletions(): boolean {
    return false;
  }
}

export default xAI;
