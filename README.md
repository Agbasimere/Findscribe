# FindScribe

Discover what is performing, transcribe it, and turn the pattern into a reusable template.

Production: [https://findscribe.agbasimere.workers.dev](https://findscribe.agbasimere.workers.dev)

## Docs (start here)

| Doc | For |
|---|---|
| [docs/PRD.md](docs/PRD.md) | Product, status, tech stack, ship bar |
| [docs/TEAM_SPRINT.md](docs/TEAM_SPRINT.md) | Who owns which platform, GitHub issues, **17 Oct 2026** deadline |
| [docs/CONTRIBUTING.md](docs/CONTRIBUTING.md) | Branches, PRs, review rules (owner merges) |
| [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) | Layers and routes |
| [docs/IMPLEMENTATION.md](docs/IMPLEMENTATION.md) | Historical phase list |
| [docs/FEATURE_TEST.md](docs/FEATURE_TEST.md) | Manual QA |

## Quick start

```bash
pnpm install
cp .env.example apps/web/.env.local
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000). Node 20+, pnpm 10.

## Scripts

| Command | Purpose |
|---|---|
| `pnpm dev` | Next.js dev server |
| `pnpm build` | Production build |
| `pnpm check` | Typecheck |
| `pnpm lint` | ESLint |
| `pnpm test` | Unit tests |
| `pnpm run deploy` | OpenNext → Cloudflare Worker (**owner only**; not `pnpm deploy`) |

## Visual source of truth

Figma screens live in [`/design`](design/). Recreate those layouts; do not invent replacements for screens that already exist.
