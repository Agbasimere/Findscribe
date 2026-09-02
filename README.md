# FindScribe

Discover what is performing, transcribe it, and turn the pattern into a reusable template.

Web-only v1. Next.js App Router, TypeScript, Tailwind. Backend (Firebase, Cloud Run, Stripe, STT/LLM) lands in later phases — see [docs/IMPLEMENTATION.md](docs/IMPLEMENTATION.md).

## Quick start

```bash
pnpm install
cp .env.example apps/web/.env.local
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000).

## Scripts

| Command | Purpose |
|---|---|
| `pnpm dev` | Next.js dev server |
| `pnpm build` | Production build |
| `pnpm check` | Typecheck |
| `pnpm lint` | ESLint |
| `pnpm test` | Unit tests |

## Visual source of truth

Figma screens live in [`/design`](design/). Recreate those layouts; do not invent replacements for screens that already exist.

## Architecture

See [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).
