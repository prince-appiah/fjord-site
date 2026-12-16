# Fjord site

Landing page for [Fjord](https://github.com/prince-appiah/fjord), the VS Code extension that manages Docker Compose projects and containers on OrbStack from the sidebar.

Built with [Astro](https://astro.build) as a static site and deployed on Vercel.

## Development

Requires Node 22.12 or newer and pnpm.

```bash
pnpm install
pnpm dev
```

| Command | Purpose |
| --- | --- |
| `pnpm dev` | Dev server |
| `pnpm build` | Static build to `dist/` |
| `pnpm preview` | Serve the build |
| `pnpm test` | Unit tests for the hero camera maths |
| `pnpm typecheck` | TypeScript check |

## Structure

- `src/lib/camera.ts`: pure scroll-zoom maths, unit tested.
- `src/lib/hero.ts`: DOM wiring for the hero.
- `src/components/`: page sections.
- `src/assets/`: hero photo and screenshots. Screenshots use demo data only.

## Credits

Hero photo by [Chuck Henjes](https://www.pexels.com/@chuck-henjes-1956132/) on Pexels, under the [Pexels license](https://www.pexels.com/license/).

## License

[MIT](LICENSE)
