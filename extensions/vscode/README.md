![Continue Secure Local logo](media/readme.png)

# Continue Secure Local

Continue Secure Local is a network-hardened VS Code extension derived from Continue.dev for local and LAN-hosted AI workflows.

## What It Provides

- Chat over your codebase and selected files
- Inline autocomplete with local or LAN-hosted models
- Edit and apply workflows inside VS Code
- Read-only terminal context through `@terminal`

## Security Model

- Public Internet access is blocked by the extension runtime
- Runtime user reconfiguration is disabled in this build
- Model, tool, and network behavior are compiled into the extension
- Autonomous shell execution is disabled

## Notes

- Use only the preconfigured local or LAN model endpoints baked into this build
- If the assistant needs a shell command, run it yourself in the VS Code terminal and paste the output back into chat

## License

[Apache 2.0](./LICENSE)
