const GITHUB_HOST = "github.com";
const SSH_PREFIX = `git@${GITHUB_HOST}:`;
const SSH_PROTOCOL_PREFIX = `ssh://git@${GITHUB_HOST}`;

/**
 * Normalizes repository identifiers to a stable, host-free slug.
 *
 * Supported inputs include GitHub SSH forms, GitHub HTTPS forms, and shorthand
 * `owner/repo` values. GitHub inputs normalize to `owner/repo`. Other inputs are
 * returned trimmed, lowercased, without a trailing slash or `.git` suffix.
 */
export function normalizeRepoUrl(url: string): string {
  if (!url) return "";

  let normalized = url.trim();
  if (!normalized) {
    return "";
  }

  normalized = normalized.replace(/\/+$/, "");
  normalized = normalized.replace(/\.git$/i, "");
  normalized = normalized.toLowerCase();

  if (normalized.startsWith(SSH_PREFIX.toLowerCase())) {
    return normalized.slice(SSH_PREFIX.length).replace(/\.git$/i, "");
  }

  if (normalized.startsWith(SSH_PROTOCOL_PREFIX.toLowerCase())) {
    return normalized
      .slice(SSH_PROTOCOL_PREFIX.length)
      .replace(/^[:/]+/, "")
      .replace(/\.git$/i, "");
  }

  const schemeMatch = normalized.match(/^[a-z]+:\/\//i);
  if (schemeMatch) {
    const withoutScheme = normalized.slice(schemeMatch[0].length);
    const [, host = "", ...pathParts] = withoutScheme.split("/");
    const path = pathParts.join("/");
    if (host === GITHUB_HOST && path) {
      return path.replace(/\.git$/i, "").replace(/\/+$/, "");
    }
    return normalized;
  }

  return normalized;
}
