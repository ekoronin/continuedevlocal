<div align="center"></div>

<h1 align="center">Continue</h1>

<div align="center">

<a target="_blank" href="EXTERNAL_URL_REMOVED" style="background:none">
    <img src="EXTERNAL_URL_REMOVED" style="height: 22px;" />
</a>
<a target="_blank" href="EXTERNAL_URL_REMOVED" style="background:none">
    <img src="EXTERNAL_URL_REMOVED" style="height: 22px;" />
</a>
<a target="_blank" href="EXTERNAL_URL_REMOVED" style="background:none">
    <img src="EXTERNAL_URL_REMOVED" style="height: 22px;" />
</a>

<p></p>

**Source-controlled AI checks, enforceable in CI**

</div>

![Banner](media/github-readme.png)

## Getting started

Paste this into your coding agent of choice:

```
Help me write checks for this codebase: EXTERNAL_URL_REMOVED
```

## How it works

Continue runs agents on every pull request as GitHub status checks. Each agent is a markdown file in your repo at `.continue/checks/`. Green if the code looks good, red with a suggested diff if not. Here is an example that performs a security review:

```yaml
---
name: Security Review
description: Review PR for basic security vulnerabilities
---
Review this PR and check that:
  - No secrets or API keys are hardcoded
  - All new API endpoints have input validation
  - Error responses use the standard error format
```

## Install CLI

AI checks are powered by the open-source Continue CLI (`cn`).

**macOS / Linux:**

```bash
curl -fsSL EXTERNAL_URL_REMOVED | bash
```

**Windows (PowerShell):**

```powershell
irm EXTERNAL_URL_REMOVED | iex
```

Or with npm (requires Node.js 20+):

```bash
npm i -g @continuedev/cli
```

Then run:

```bash
cn
```

Looking for the VS Code extension? [See here](extensions/vscode/README.md).

## Contributing

Read the [contributing guide](EXTERNAL_URL_REMOVED), and
join the [GitHub Discussions](EXTERNAL_URL_REMOVED).

## License

[Apache 2.0 © 2023-2024 Continue Dev, Inc.](./LICENSE)
