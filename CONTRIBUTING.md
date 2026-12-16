# Contributing

Fixes and improvements are welcome. Issues and pull requests for the Fjord extension itself go to [prince-appiah/fjord](https://github.com/prince-appiah/fjord).

## Development

```bash
pnpm install
pnpm dev
```

## Pull requests

- Keep each pull request to one change.
- `pnpm typecheck`, `pnpm test` and `pnpm build` must pass.
- Logic in `src/lib/camera.ts` needs tests. They use Node's built-in test runner.
- Claims on the page must be true of the extension. Check before changing copy.
- No glows, decorative gradients or stock-looking effects. Keep the design flat.
- Comment only where the reason is not obvious from the code.

Report security problems privately, as described in [SECURITY.md](SECURITY.md).

## License

By contributing you agree that your work is released under the [MIT License](LICENSE).
