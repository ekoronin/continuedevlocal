import * as vscode from "vscode";

let currentExtensionUri: vscode.Uri | undefined;
let currentExtensionVersion: string | undefined;

export function setCurrentExtensionMetadata(
  extension: vscode.Extension<any>,
): void {
  currentExtensionUri = extension.extensionUri;
  currentExtensionVersion = extension.packageJSON.version;
}

export function getCurrentExtensionUri(): vscode.Uri | undefined {
  return currentExtensionUri;
}

export function getCurrentExtensionVersion(): string | undefined {
  return currentExtensionVersion;
}
