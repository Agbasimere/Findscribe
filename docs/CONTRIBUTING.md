# Contributing to FindScribe

Owner reviews and merges every pull request. Contributors **do not** push to `main`.

Read [PRD.md](./PRD.md) and [TEAM_SPRINT.md](./TEAM_SPRINT.md) before you write code.

## 1. Access

1. Accept the GitHub invite to https://github.com/Agbasimere/Findscribe (**write** on your feature branches, **not** admin).
2. Clone the repo. Use **pnpm 10** and **Node 20+**.
3. Copy env:

```bash
pnpm install
cp .env.example apps/web/.env.local
```

4. Ask the owner for any platform app IDs/secrets you need. Put them only in `apps/web/.env.local`. Never commit `.env.local`, `.dev.vars`, or Wrangler secrets.

5. Run:

```bash
pnpm dev          # http://localhost:3000
pnpm check
pnpm lint
pnpm test
```

YouTube search needs `YOUTUBE_API_KEY` locally. Your platform engine should run its **fixture tests** without live keys. Live calls are manual.

## 2. Branching

```text
main                    # protected. owner merges only
feat/<platform>-<slug>  # your work
fix/<platform>-<slug>
chore/<slug>
```

Examples:

- `feat/instagram-adapter-skeleton`
- `feat/tiktok-search-content`
- `fix/facebook-caption-empty`

Rules:

- Branch from an up-to-date `main`.
- One concern per branch. Do not mix Instagram work with Stripe or TikTok.
- Rebase onto `main` (or merge `main`) before you ask for review if you are behind.
- Do **not** `--force` push after a review has started unless the owner asks.
- Do **not** commit to `main`. Direct pushes will be rejected once branch protection is on.

## 3. What you may touch

Stay in your lane unless the owner agrees in the PR.

| You own | You may also change | You do not change |
|---|---|---|
| `apps/web/src/lib/providers/<your-platform>/` | `registry.ts` (your adapter only) | Other platforms’ folders |
| Fixture tests next to that adapter | `packages/shared/src/providers.ts` **only your platform’s capabilities** | Credit math, auth, billing UI |
| `docs/FEATURE_TEST.md` section for your platform | `.env.example` empty placeholders for your new env vars | Wrangler secrets, KV, deploy scripts |
| | Shared types **only if** a field is missing and you add it as optional | Landing, app shell, unrelated pages |

If YouTube’s adapter is the example, **copy the pattern, do not edit YouTube** unless you are the owner.

## 4. Pull requests

1. Push your branch.
2. Open a PR against `main` using the template.
3. Fill **Platform**, **Capabilities shipped**, **How to test**, **API used**.
4. Wait. The owner reviews. Address comments on the same PR.
5. The owner merges (squash preferred). You do not merge your own PR.
6. Delete the branch after merge.

PR checklist (enforced in review):

- [ ] Linked GitHub issue (`Closes #n`)
- [ ] `pnpm check && pnpm lint && pnpm test` pass locally
- [ ] Fixture tests for new adapter methods
- [ ] Capabilities enabled **only** for methods that work
- [ ] No secrets, no `console.log` of tokens, no committed API responses with PII
- [ ] UI still works at 375px if you changed any page
- [ ] Failed provider calls do not consume credits

Keep PRs small. Prefer:

1. Skeleton + fixtures  
2. P0 URL ingest + captions  
3. P1 search  
4. P2 creators  

over one 3,000-line dump.

## 5. Review SLA (owner)

- First review within **one business day** of a ready PR.
- Requesting changes does not reset the 17 October deadline. Plan for a second round.
- “Ready” means CI-equivalent commands pass and the template is complete. Draft PRs are welcome for early feedback; they are not in the SLA.

## 6. Issues

Work only tickets assigned to you in [TEAM_SPRINT.md](./TEAM_SPRINT.md) / GitHub Issues.

- One issue → one PR when possible.
- If blocked on Meta/TikTok app review, comment on the issue the **same day** with the blocker. Do not sit silent.
- Do not open drive-by refactors.

## 7. Secrets and compliance

- Official, documented APIs only.
- No scraping behind login walls, no sharing of someone else’s cookies, no committing harvested dumps.
- Rotate any key that lands in a PR by accident; tell the owner immediately.
- Production deploy is **owner-only**: `pnpm run deploy` from `apps/web` (not `pnpm deploy`).

## 8. Definition of done (per issue)

The issue is done when the PR is **merged to `main`**, not when it is opened.

## 9. Communication

Use the GitHub issue and PR thread as the system of record. If you use a chat, paste decisions back onto the issue.
