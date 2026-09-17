# Contributing to Lisa (FindScribe repo)

Owner reviews and merges every pull request. Contributors **do not** push to `main` or `staging`.

Read [PRD.md](./PRD.md) and [TEAM_SPRINT.md](./TEAM_SPRINT.md) before you write code. Reviewer steps: [REVIEW_WORKFLOW.md](./REVIEW_WORKFLOW.md).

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

YouTube search needs `YOUTUBE_API_KEY` locally. Your engine must run **fixture tests** without live keys. Live calls are manual.

## 2. Branching (this is the production setup)

```text
main                         # production. protected. owner merge only. Cloudflare deploys this.
staging                      # QA / integration. protected. owner merge only. all PRs land here first.
feat/<platform>-<slug>       # your work
fix/<platform>-<slug>
chore/<slug>
```

Examples:

- `feat/instagram-p0-resolve`
- `feat/tiktok-captions`
- `fix/facebook-invalid-url`

There is **no** `prod` branch and **no** `testing` branch. `main` is production. `staging` is the test integration branch. A third `prod` branch would duplicate `main` and nobody would know which commit is live.

Rules:

- Branch from an up-to-date **`staging`** (not `main`, unless the owner says otherwise).
- One concern per branch. Do not mix Instagram work with Stripe or TikTok.
- Rebase onto `staging` (or merge `staging`) before you ask for review if you are behind.
- Do **not** `--force` push after a review has started unless the owner asks.
- Do **not** commit to `main` or `staging`. Direct pushes should be rejected.

```bash
git fetch origin
git checkout staging
git pull
git checkout -b feat/instagram-p0-resolve
# ... work, commit ...
git push -u origin HEAD
```

Then open a PR **into `staging`**.

## 3. What you may touch

Stay in your lane unless the owner agrees in the PR.

| You own | You may also change | You do not change |
|---|---|---|
| `apps/web/src/lib/providers/<your-platform>/` | `registry.ts` (your adapter only) | Other platforms’ folders |
| Fixture tests next to that adapter | `packages/shared/src/providers.ts` **only your platform’s capabilities** | Credit math, auth, billing, admin, deploy |
| `docs/FEATURE_TEST.md` section for your platform | `.env.example` empty placeholders for your new env vars | Wrangler secrets, KV, `wrangler.jsonc` |
| `providers/<platform>/README.md` | Shared types **only if** a field is missing and you add it as optional | Landing, app shell, unrelated pages |

If YouTube’s adapter is the example, **copy the pattern, do not edit YouTube**.

## 4. Pull requests

1. Push your branch.
2. Open a PR **against `staging`** using the template.
3. Fill **Platform**, **Capabilities shipped**, **How to test**, **API used**.
4. Wait. The owner reviews. Address comments on the **same** PR.
5. The owner merges (squash preferred). You do not merge your own PR.
6. Delete the branch after merge.

PR checklist (enforced in review):

- [ ] Linked GitHub issue (`Closes #n`)
- [ ] `pnpm check && pnpm lint && pnpm test` pass locally
- [ ] Fixture tests for new adapter methods
- [ ] Capabilities enabled **only** for methods that work
- [ ] Failed provider calls do not consume credits
- [ ] No secrets, no `console.log` of tokens, no committed API responses with PII
- [ ] UI still works at 375px if you changed any page
- [ ] Target branch is `staging`

Keep PRs small. Prefer:

1. Skeleton + fixtures  
2. P0 URL ingest + content  
3. P0 captions  
4. P1 search  
5. P2 creators + harden  

over one 3,000-line dump.

## 5. Review SLA (owner)

This week (18–24 Sep): first review within **8 hours** of a ready PR, including the weekend.  
“Ready” means checks pass locally and the template is complete. Draft PRs are for early feedback; they are not in the SLA.

Requesting changes does **not** move the 24 September deadline.

## 6. Issues

Work only tickets assigned to you in [TEAM_SPRINT.md](./TEAM_SPRINT.md) / GitHub Issues.

- One issue → one PR when possible.
- If blocked on Meta/TikTok app review, comment on the issue **the same day**.
- Do not open drive-by refactors.

## 7. Secrets and compliance

- Official, documented APIs only.
- No scraping behind login walls, no sharing of someone else’s cookies, no committing harvested dumps.
- Rotate any key that lands in a PR by accident; tell the owner immediately.
- Production deploy is **owner-only**: `pnpm run deploy` from `apps/web` (not `pnpm deploy`).

## 8. Definition of done (per issue)

The issue is done when the PR is **merged to `staging`**. It is **in production** when the owner promotes `staging` → `main` and deploys.

## 9. Communication

Use the GitHub issue and PR thread as the system of record. If you use a chat, paste decisions back onto the issue.
