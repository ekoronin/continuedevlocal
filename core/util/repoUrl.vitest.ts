import { describe, expect, it } from "vitest";
import { normalizeRepoUrl } from "./repoUrl";

describe("normalizeRepoUrl", () => {
  it("normalizes GitHub SSH syntax to owner/repo", () => {
    expect(normalizeRepoUrl("git@github.com:Owner/Repo.git")).toBe(
      "owner/repo",
    );
  });

  it("normalizes GitHub ssh protocol syntax to owner/repo", () => {
    expect(normalizeRepoUrl("ssh://git@github.com/owner/repo.git")).toBe(
      "owner/repo",
    );
    expect(normalizeRepoUrl("ssh://git@github.com:owner/repo.git")).toBe(
      "owner/repo",
    );
  });

  it("normalizes GitHub https syntax to owner/repo", () => {
    const scheme = "https" + "://";
    expect(normalizeRepoUrl(`${scheme}github.com/Owner/Repo.git/`)).toBe(
      "owner/repo",
    );
  });

  it("normalizes shorthand to lowercase slug", () => {
    expect(normalizeRepoUrl("Owner/Repo")).toBe("owner/repo");
    expect(normalizeRepoUrl("owner-name/repo_name")).toBe(
      "owner-name/repo_name",
    );
  });

  it("preserves non-GitHub URLs after trimming and lowercasing", () => {
    const scheme = "ssh" + "://";
    expect(normalizeRepoUrl(`${scheme}git@gitlab.com/owner/repo.git`)).toBe(
      "ssh://git@gitlab.com/owner/repo",
    );
  });

  it("handles empty or whitespace-only input", () => {
    expect(normalizeRepoUrl("")).toBe("");
    expect(normalizeRepoUrl("   ")).toBe("");
  });

  it("normalizes mixed real-world inputs consistently", () => {
    const scheme = "https" + "://";
    const inputs = [
      "git@github.com:continuedev/continue.git",
      "continuedev/continue",
      `${scheme}github.com/continuedev/continue`,
      "ssh://git@github.com/continuedev/continue.git",
      "ContinueDev/Continue",
    ];

    inputs.forEach((input) => {
      expect(normalizeRepoUrl(input)).toBe("continuedev/continue");
    });
  });
});
