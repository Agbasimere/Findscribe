# Lisa (FindScribe repo)

Discover what is performing, transcribe it, and turn the pattern into a reusable template.

Production: [https://findscribe.agbasimere.workers.dev](https://findscribe.agbasimere.workers.dev)

## Docs (start here)

| Doc | For |
|---|---|
| [docs/PRD.md](docs/PRD.md) | Product, 7-day ship bar, branch model |
| [docs/TEAM_SPRINT.md](docs/TEAM_SPRINT.md) | Dev A/B/C daily tasks, **24 Sep 2026 18:00 WAT** hard stop |
| [docs/CONTRIBUTING.md](docs/CONTRIBUTING.md) | `feat/*` → `staging` → `main` |
| [docs/REVIEW_WORKFLOW.md](docs/REVIEW_WORKFLOW.md) | Owner review + deploy loop |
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
| `pnpm run deploy` | OpenNext → Cloudflare Worker from **`apps/web`** (**owner only**; not `pnpm deploy`) |

## Visual source of truth

Figma screens live in [`/design`](design/). Recreate those layouts; do not invent replacements for screens that already exist.
