# Seven-day sprint — engines, payments, admin, security

**Hard stop:** Thursday **24 September 2026, 18:00 WAT**.  
Work not on `main` by that timestamp is late. No silent extensions.

**Kickoff:** Friday 18 September 2026  
**Working time:** 7 days including the weekend  

Owner: **Kay (Agbasimere)** — YouTube, Stripe, admin, security, review, merge, deploy.  
Three contributors — **one platform each**. Fill GitHub handles when invites go out.

| Seat | Platform | GitHub | Folder | Do not touch |
|---|---|---|---|---|
| **Dev A** | Instagram | @toch-man | `apps/web/src/lib/providers/instagram/` | TikTok, Facebook, billing, auth, deploy |
| **Dev B** | TikTok | @wicje| `apps/web/src/lib/providers/tiktok/` | Instagram, Facebook, billing, auth, deploy |
| **Dev C** | Facebook | _TBD_ | `apps/web/src/lib/providers/facebook/` | Instagram, TikTok, billing, auth, deploy |
| **Owner** | YouTube + payments + admin + security | @Agbasimere | `youtube/`, `credits/`, `billing/`, `admin/` | — |

Product contract: [PRD.md](./PRD.md). Workflow: [CONTRIBUTING.md](./CONTRIBUTING.md). Reviewer playbook: [REVIEW_WORKFLOW.md](./REVIEW_WORKFLOW.md).

All times **18:00 WAT** unless noted.

---

## Calendar (strict)

| Gate | Deadline | Engine developers must have **merged to `staging`** | Owner must have **merged to `staging`** |
|---|---|---|---|
| **G0 — Kickoff** | **Fri 18 Sep 2026, 18:00** | Invite accepted, clone, `pnpm dev`, issue assigned, first comment on Issue 1 | `main` + `staging` exist, protection on, secrets plan written |
| **G1 — Spike** | **Sat 19 Sep 2026, 18:00** | Issue 1 + 2 merged: API ADR, env placeholders, skeleton adapter compiling | Meta + TikTok developer apps created; testers added; YouTube quota check |
| **G2 — P0 content** | **Sun 20 Sep 2026, 18:00** | `resolveSource` + `getContent` on a real public URL (no 501) | Rate-limit sketch on search/transcribe/chat; admin route stub behind env |
| **G3 — P0 captions** | **Mon 21 Sep 2026, 18:00** | `getCaptions` **or** clean `NO_CAPTIONS` → paste/upload save path; credit rules correct | Stripe **test** Checkout session created (can be CLI); webhook handler compiles |
| **G4 — P1 search** | **Tue 22 Sep 2026, 18:00** | `searchContent` live **or** documented API-block + capability still off | Stripe webhook credits ledger idempotently in test mode |
| **G5 — P2 + tests** | **Wed 23 Sep 2026, 18:00** | Creators path if API allows; fixture tests; FEATURE_TEST section | Admin: user lookup + credit grant + audit row; security headers + admin guard |
| **G6 — Prod** | **Thu 24 Sep 2026, 18:00** | Harden PR merged to `staging` by **12:00 WAT** | Promote `staging` → `main`, production deploy, 15-min demo per platform |

**Merge freeze:** Thursday 24 Sep **12:00 WAT**. After freeze, only owner-approved P0 blocker fixes.

Miss G1 by more than **12 hours** without a comment on the issue and the owner reassigns the platform.

---

## Shared adapter contract

Implement `ProviderAdapter` from `apps/web/src/lib/providers/types.ts`.

```ts
searchContent(query): Promise<NormalizedContent[]>
searchCreators(query): Promise<NormalizedCreator[]>
resolveSource(url): Promise<ResolvedSource>
resolveCreatorId(sourceId): Promise<string>
getContent(sourceId): Promise<NormalizedContent>
listCreatorContent(sourceId, query): Promise<NormalizedContent[]>
getCaptions(sourceId): Promise<{ language: string; cues: CaptionCue[] }>
```

Throw `ProviderError` with `UNSUPPORTED | NEEDS_CREDENTIALS | NOT_FOUND | NO_CAPTIONS | UPSTREAM | QUOTA | INVALID`.

Wire in `registry.ts`. Flip flags in `packages/shared/src/providers.ts` **only** for methods you implemented.

Copy YouTube’s file split. Do not import Innertube helpers into other platforms.

---

## Dev A — Instagram (daily tasks)

Work only under `apps/web/src/lib/providers/instagram/` plus your registry/capability lines.

| When | Issue | Must be done |
|---|---|---|
| Fri 18 → Sat 19 18:00 | IG-1 Spike | Official Graph / Content Publishing / Instagram API path written in `providers/instagram/README.md`. State: URL ingest yes/no, hashtag/keyword search yes/no, app review days. `.env.example` placeholders only (`INSTAGRAM_APP_ID`, etc.). |
| Fri 18 → Sat 19 18:00 | IG-2 Skeleton | Folder + `adapter.ts` registered. Fixture JSON + normalize test. `pnpm check` / `pnpm test` green. Capabilities still `[]`. |
| Sat 19 → Sun 20 18:00 | IG-3 P0 resolve + content | Parse `instagram.com/p/`, `/reel/`, `/tv/` (document which work). Return `NormalizedContent`. Invalid → `INVALID`. Missing → `NOT_FOUND`. Manual: paste URL in chat or `/app/transcribe` without 501. |
| Sun 20 → Mon 21 18:00 | IG-4 P0 captions | `getCaptions` **or** `NO_CAPTIONS` into existing paste UI. Saved transcript `ref.provider === "instagram"`. No charge until save. |
| Mon 21 → Tue 22 18:00 | IG-5 P1 search | Hashtag or keyword search if the official API allows. Else comment **blocked** same day; keep capability off. |
| Tue 22 → Wed 23 18:00 | IG-6 P2 creators | Business/creator lookup + list media if API allows. Else owner note. |
| Tue 22 → Wed 23 18:00 | IG-7 Tests | Fixture tests: URL parse, normalize, error codes. No live network in `pnpm test`. `docs/FEATURE_TEST.md` Instagram section with one public URL. |
| Wed 23 → Thu 24 12:00 | IG-8 Harden | `QUOTA` mapping, Workers-safe `fetch`, env names documented, 375px check if UI copy changed. |

**Instagram likely trap:** keyword viral search often needs app review. **Do not stall P0 waiting for review.** URL + captions/paste is the pass bar.

---

## Dev B — TikTok (daily tasks)

Work only under `apps/web/src/lib/providers/tiktok/`.

| When | Issue | Must be done |
|---|---|---|
| Fri 18 → Sat 19 18:00 | TT-1 Spike | TikTok Research API vs Display API vs Content Posting. Write `providers/tiktok/README.md`: what P0/P1 can ship by Thu without ToS breach. Placeholders in `.env.example`. |
| Fri 18 → Sat 19 18:00 | TT-2 Skeleton | Adapter registered, fixtures, tests green, capabilities `[]`. |
| Sat 19 → Sun 20 18:00 | TT-3 P0 resolve + content | Parse `tiktok.com/@user/video/<id>` (and short `vm.tiktok.com` if you can resolve without scraping). `NormalizedContent` with thumbnail + watch URL. |
| Sun 20 → Mon 21 18:00 | TT-4 P0 captions | Official captions if offered; otherwise `NO_CAPTIONS` → paste/upload. Transcript provider `tiktok`. |
| Mon 21 → Tue 22 18:00 | TT-5 P1 search | Research/query API if credentials exist. Else **blocked** comment + capability off. |
| Tue 22 → Wed 23 18:00 | TT-6 P2 creators | User lookup + video list if allowed. |
| Tue 22 → Wed 23 18:00 | TT-7 Tests | Fixtures + FEATURE_TEST TikTok section with one public URL. |
| Wed 23 → Thu 24 12:00 | TT-8 Harden | Quota, Workers `fetch`, env doc, no committed user dumps. |

**TikTok likely trap:** Research API access is gated. P0 URL metadata + paste captions is still a pass.

---

## Dev C — Facebook (daily tasks)

Work only under `apps/web/src/lib/providers/facebook/`.

| When | Issue | Must be done |
|---|---|---|
| Fri 18 → Sat 19 18:00 | FB-1 Spike | Graph API for **public Page videos / Reels** vs personal profiles. `providers/facebook/README.md`: P0 is Page/public video URLs, not private profiles. Placeholders in `.env.example`. |
| Fri 18 → Sat 19 18:00 | FB-2 Skeleton | Adapter registered, fixtures, tests green, capabilities `[]`. |
| Sat 19 → Sun 20 18:00 | FB-3 P0 resolve + content | Parse `facebook.com/watch`, `/reel/`, `/videos/` Page URLs you document. `NormalizedContent`. Personal-profile-only URLs → `INVALID` with a clear message. |
| Sun 20 → Mon 21 18:00 | FB-4 P0 captions | Graph captions if present; else `NO_CAPTIONS` → paste/upload. Provider `facebook`. |
| Mon 21 → Tue 22 18:00 | FB-5 P1 search | Page video search or documented block. |
| Tue 22 → Wed 23 18:00 | FB-6 P2 creators | Page-as-creator search + list videos if allowed. |
| Tue 22 → Wed 23 18:00 | FB-7 Tests | Fixtures + FEATURE_TEST Facebook section with one **public Page** URL. |
| Wed 23 → Thu 24 12:00 | FB-8 Harden | Quota, Workers `fetch`, env doc. |

**Facebook likely trap:** personal profiles are a dead end. Scope P0 to **public Page / public video** URLs and say so in the README on G1.

---

## Owner — YouTube, payments, admin, security

Not for the three engine developers. Parallel to their gates.

| ID | Deadline | Work |
|---|---|---|
| O0 | Fri 18 18:00 | `main` + `staging` pushed; this doc live; invites; branch protection; review SLA starts |
| O1 | Sat 19 18:00 | Meta app (IG + FB) + TikTok app; add three as testers; Wrangler secret names listed; YouTube Data API quota snapshot |
| O2 | Sun 20 18:00 | Rate limit on `/api/search/*`, `/api/chat`, transcribe; fail closed |
| O3 | Mon 21 18:00 | Stripe test Checkout session endpoint; webhook route compiles; billing UI copy for “test mode” |
| O4 | Tue 22 18:00 | Webhook credits ledger idempotently; no double-grant on retry |
| O5 | Wed 23 18:00 | `/app/admin`: email search, balance, grant/revoke credits, audit; `ADMIN_EMAILS` guard; security headers |
| O6 | Thu 24 12:00 | Review SLA caught up; promote `staging` → `main` |
| O7 | Thu 24 18:00 | Production deploy; 15 min demo per platform; kill switch if an engine is unsafe |
| O8 | Continuous | First review within **8 hours** of a ready PR (weekend included this week) |

YouTube this week: caption failure rate, quota errors as `QUOTA`, no new product surface unless a bug blocks demos.

---

## GitHub issues to create (24 engine + 8 owner)

Use [platform-engine.md](../.github/ISSUE_TEMPLATE/platform-engine.md). Labels: `engine`, `instagram` \| `tiktok` \| `facebook`, `p0` \| `p1` \| `p2`, `due:<gate>`.

Each developer gets **eight issues for their platform only** (tables above). Owner creates them on kickoff and assigns the seat.

---

## Friday–Thursday demo script (10 minutes per platform)

1. Capability flags in `providers.ts`.  
2. Paste one public URL → transcript or paste recovery.  
3. If P1 is on: one keyword search, credit drops by 1.  
4. Show `pnpm test` for that adapter.  
5. One blocker, one sentence.

---

## Escalation

| Situation | Action |
|---|---|
| App review pending | Keep P0 URL path; search stays 501; write it on Issue 5 **the same day** |
| Need a secret | Comment @ owner on the issue. Never paste a live key. |
| Touching credits/auth/Stripe | Stop. Owner does that change. |
| “We need Whisper” | Out of scope. Use paste/SRT recovery. |
| G2 missed | Owner pairs for the next 8 hours. |
| G6 missed | Platform stays **Soon** in production. Seat is done for this sprint. |

Late policy is binary: merged to `main` by 24 Sep 18:00 WAT, or it is not in the product.
