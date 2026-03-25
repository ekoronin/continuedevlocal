import { ArrowPathIcon } from "@heroicons/react/24/outline";
import { useEffect, useState } from "react";
import { OllamaConnectionStatuses } from "../utils";
import OllamaCompletedStep from "./OllamaCompletedStep";

interface OllamaStatusProps {
  isOllamaConnected: boolean;
}

export function OllamaStatus({ isOllamaConnected }: OllamaStatusProps) {
  const [status, setStatus] = useState<OllamaConnectionStatuses>(
    OllamaConnectionStatuses.WaitingToDownload,
  );
  useEffect(() => {
    if (isOllamaConnected) {
      setStatus(OllamaConnectionStatuses.Connected);
    } else if (status !== OllamaConnectionStatuses.Downloading) {
      setStatus(OllamaConnectionStatuses.WaitingToDownload);
    }
  }, [status, isOllamaConnected]);

  switch (status) {
    case OllamaConnectionStatuses.WaitingToDownload:
      return (
        <div className="text-sm">
          Install Ollama locally on this machine, then start the local service.
        </div>
      );
    case OllamaConnectionStatuses.Downloading:
      return (
        <div className="flex items-center justify-between">
          <p className="lines mr-1 w-3/4 font-mono text-sm">
            Checking for connection to Ollama at http://localhost:11434
          </p>
          <ArrowPathIcon className="animate-spin-slow mr-1 h-3 w-3" />
        </div>
      );
    case OllamaConnectionStatuses.Connected:
      return (
        <OllamaCompletedStep text="Ollama is running at http://localhost:11434" />
      );
  }
}
