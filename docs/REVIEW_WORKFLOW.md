# Reviewer workflow (owner)

This is your playbook when Dev A/B/C start pushing. You are the only person who merges `staging` and `main`, and the only person who deploys.

Production: https://findscribe.agbasimere.workers.dev  
Repo: https://github.com/Agbasimere/Findscribe

---

## Why not `main` / `testing` / `prod`?

| Idea | Problem |
|---|---|
| `prod` as well as `main` | Two branches claim to be live. Deploys drift. |
| `testing` | Vague. People dump WIP. Industry name is **`staging`**. |
| Feature branches into `main` | Broken Instagram search can ship to production the same hour. |

**Use this instead:**

```text
feat/tiktok-p0-resolve  ──PR──►  staging  ──promote PR──►  main  ──pnpm run deploy──►  Cloudflare
```

- **`staging`**: all three engines integrate. You can run `pnpm dev` on this branch locally as the “does it still boot?” gate.
- **`main`**: what production is allowed to run. You merge here only after a staging smoke.
- **Feature branches**: one issue, one PR.

You already have `origin/main` and `origin/staging` at the same Lisa commit.

---

## Daily loop (18–24 Sep, 8-hour review SLA)

1. Open https://github.com/Agbasimere/Findscribe/pulls?q=is%3Aopen+base%3Astaging  
2. Ignore Draft PRs unless they ask a question.  
3. For each **Ready** PR, run the checklist below.  
4. Merge squash into `staging` (you click Merge — they do not).  
5. Pull `staging` locally once a day and run `pnpm check && pnpm test`.  
6. Do **not** deploy from `staging` unless you intentionally want a preview worker (we are not using a second Cloudflare worker this week). Production deploys only from `main`.

## Promote to production

Do this after G2, G3, G5, and G6 — not after every skeleton PR.

```bash
git fetch origin
git checkout main
git pull
# Open a PR on GitHub: staging → main  (title: "Promote staging <date>")
# Smoke the checklist in the PR body, then merge.
cd apps/web
pnpm run deploy    # never `pnpm deploy`
```

If an engine is unsafe, revert that adapter on a `fix/` branch into `staging` first, then promote. You can also leave `PROVIDER_CAPABILITIES` empty so the UI stays **Soon**.

---

## PR checklist (copy onto the review)

Reject immediately if any of these fail:

- [ ] Base branch is **`staging`**, not `main`
- [ ] One platform only (folder + registry line + that platform’s capabilities)
- [ ] Linked issue (`Closes #n`)
- [ ] No secrets, no `.env.local`, no live API dumps
- [ ] `pnpm check` / `pnpm lint` / `pnpm test` claimed green
- [ ] Capabilities match methods that actually work
- [ ] Failed calls do not consume credits (they must use existing paid-action / ProviderError paths)
- [ ] Fixture tests, no network in unit tests

Then actually try:

1. `git fetch` and check out the PR branch.  
2. `pnpm test` for shared + any new adapter tests.  
3. Manual: paste the public URL from FEATURE_TEST.  
4. Confirm Instagram/TikTok/Facebook **Soon** still holds for the platforms that are not this PR.

Request changes in the PR thread. Do not fix their engine on `main` for them unless G2 is already missed.

## Comment style

- First line: **Approve**, **Request changes**, or **Blocked** (API access).  
- Then a numbered list. One issue per number.  
- If it is a ToS/API block: tell them to keep P0 and leave search off — do not invent a scraper.

## What you merge vs what you rewrite

| They own | You own |
|---|---|
| `providers/<their-platform>/` | YouTube, credits, Stripe, admin, auth, wrangler, landing |
| Their FEATURE_TEST section | Promote `staging` → `main` |
| `.env.example` placeholders | Wrangler secrets, KV, deploy |

If a PR edits `paid-action.ts` or `middleware.ts` without asking, request changes.

## GitHub setup (do once)

1. Settings → Branches → protect `main` and `staging`:  
   - Require a pull request  
   - Dismiss stale reviews  
   - Do **not** allow bypass for the three developers  
   - You may keep admin bypass for yourself this week  
2. Settings → Collaborators: three seats with **Write**, not Admin.  
3. Create the 24 engine issues from [TEAM_SPRINT.md](./TEAM_SPRINT.md) and assign them.  
4. Watch https://github.com/Agbasimere/Findscribe/issues?q=is%3Aopen+label%3Aengine

## When they say “I pushed”

They should mean: **branch + PR into `staging`**. If they pushed to `main`, reset the commit off `main` (do not force-push unless you are sure no one else pulled it) and ask them to open the PR correctly.

## G6 launch day (Thu 24 Sep)

| Time WAT | You |
|---|---|
| 12:00 | Merge freeze. Only blocker fixes. |
| 12:00–16:00 | Staging smoke: all three P0 URLs, Stripe test payment, admin grant, dark/light theme still works. |
| 16:00 | PR `staging` → `main`. Merge. |
| 17:00 | `pnpm run deploy` from `apps/web`. |
| 18:00 | Demo. If an engine fails, capability off + **Soon**. Product still ships. |
