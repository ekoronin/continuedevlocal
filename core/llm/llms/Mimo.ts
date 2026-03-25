import { LLMOptions } from "../../index.js";

import OpenAI from "./OpenAI.js";

class Mimo extends OpenAI {
  static providerName = "mimo";
  static defaultOptions: Partial<LLMOptions> = {
    apiBase: "EXTERNAL_URL_REMOVED",
    model: "mimo-v2-flash",
  };
}

export default Mimo;
