# Team sprint — platform engines

**Hard deadline for everyone:** Friday **17 October 2026, 18:00 WAT**.  
Work not on `main` by that timestamp is late. No silent extensions. If a platform’s official API is blocked, the P0 URL path must still ship; search slips only with a written owner exception on the issue.

**Today:** Wednesday 16 September 2026  
**Working time:** 5 weeks  

Owner: **Kay (Agbasimere)** — YouTube, Stripe, access, review, merge, deploy.  
Three contributors — one platform each. Fill GitHub handles when invites go out.

| Seat | Platform | GitHub | Folder |
|---|---|---|---|
| Dev A | Instagram | _TBD_ | `apps/web/src/lib/providers/instagram/` |
| Dev B | TikTok | _TBD_ | `apps/web/src/lib/providers/tiktok/` |
| Dev C | Facebook | _TBD_ | `apps/web/src/lib/providers/facebook/` |
| Owner | YouTube + payments + review | @Agbasimere | `apps/web/src/lib/providers/youtube/` + `apps/web/src/lib/credits` + billing |

Product contract: [PRD.md](./PRD.md). Workflow: [CONTRIBUTING.md](./CONTRIBUTING.md).

---

## Calendar (strict)

All times 18:00 WAT on the Friday unless noted.

| Gate | Date | Everyone must have **merged** |
|---|---|---|
| **G0 — Kickoff** | Wed 16 Sep 2026 | Access, clone, local `pnpm dev`, issue assignment |
| **G1 — Spike** | Fri 22 Sep 2026 | Spike issue closed: API path ADR in the PR, env placeholders, stub folder compiling |
| **G2 — P0** | Fri 3 Oct 2026 | `resolveSource` + `getContent` + `getCaptions` (or clean `NO_CAPTIONS` → paste UI) on a real public URL |
| **G3 — P1** | Fri 10 Oct 2026 | `searchContent` **or** a documented API-block + owner-acked fallback (URL-only) on the issue |
| **G4 — P2 + harden** | Fri 17 Oct 2026 | Creators path if API allows; tests; FEATURE_TEST; production deploy by owner |

Miss G1 by more than 48 hours without a comment on the issue and the owner reassigns the platform.

Merge freeze: **Thu 16 Oct 2026, 18:00 WAT**. After freeze, only owner-approved blocker fixes.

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

Copy YouTube’s file split (`adapter`, `normalize`, `client`, captions). Do not import Innertube helpers into other platforms.

---

## Issue backlog (create these on GitHub)

Use the [platform-engine issue template](../.github/ISSUE_TEMPLATE/platform-engine.md). Labels: `engine`, `instagram` \| `tiktok` \| `facebook`, `p0` \| `p1` \| `p2`.

Replace `<platform>` with `instagram`, `tiktok`, or `facebook`. **Each developer gets the same eight issues for their platform only.**

### Issue 1 — Spike and API decision  
**Gate G1 · 22 Sep**  
- [ ] List official APIs and required app review  
- [ ] State what P0/P1/P2 can ship by 17 Oct without breaking ToS  
- [ ] PR: `docs` note or `README` in `providers/<platform>/` + empty adapter exporting `unsupported` until real methods land  
- [ ] `.env.example` placeholders only  

**Acceptance:** Owner can read in one page: “we will use X; viral search is yes/no; URL ingest is yes.”

### Issue 2 — Adapter skeleton + fixtures  
**Gate G1 · 22 Sep**  
- [ ] Folder `apps/web/src/lib/providers/<platform>/`  
- [ ] `adapter.ts` registered in `registry.ts` (still empty capabilities until a method works)  
- [ ] Fixture JSON + a failing-then-passing normalize test  
- [ ] `pnpm check` / `pnpm test` green  

### Issue 3 — P0 resolveSource + getContent  
**Gate G2 · 3 Oct**  
- [ ] Parse public post URLs for that platform  
- [ ] Return `NormalizedContent` with thumbnail, title, creator, watch URL  
- [ ] Invalid URL → `INVALID`; missing post → `NOT_FOUND`  
- [ ] Manual: paste URL on `/app/transcribe` (or ingest) without 501  

### Issue 4 — P0 captions  
**Gate G2 · 3 Oct**  
- [ ] `getCaptions` returns cues **or** `NO_CAPTIONS` (triggers existing paste/upload recovery)  
- [ ] Success path saves a `LibraryTranscript` with `ref.provider === "<platform>"`  
- [ ] Credits: success charges transcribe cost; `NO_CAPTIONS` before save does not  

### Issue 5 — P1 searchContent  
**Gate G3 · 10 Oct**  
- [ ] Keywords + date range; honor `minViews` / `minLikes` when the API returns counts  
- [ ] Viral Searches: platform picker live (capability on)  
- [ ] Charges 1 credit on success only; library search saved  
- [ ] If official search is impossible: comment **blocked**, keep capability **off**, still pass G2  

### Issue 6 — P2 searchCreators + listCreatorContent  
**Gate G4 · 17 Oct**  
- [ ] Creator cards + “see their videos” using `sourceId`  
- [ ] Skip only with owner note on the issue if the API cannot list a creator’s posts  

### Issue 7 — Tests and FEATURE_TEST  
**Gate G4 · 17 Oct**  
- [ ] Fixture tests for normalize + URL parse + error codes  
- [ ] Section in `docs/FEATURE_TEST.md` with a real public URL the owner can retry  
- [ ] No live network in `pnpm test`  

### Issue 8 — Production harden  
**Gate G4 · 17 Oct**  
- [ ] Rate-limit / quota mapped to `QUOTA`  
- [ ] Workers-safe `fetch` only  
- [ ] Env names documented; owner has values in Wrangler  
- [ ] 375px check on Viral Search / transcript if UI copy changed  

---

## Owner issues (Kay)

Not for the three engine developers.

| ID | Work | Done by |
|---|---|---|
| O1 | Push current product to `main` (or a release branch) **before** inviting contributors so they do not clone the empty initial commit | 17 Sep |
| O2 | GitHub: branch protection on `main` (PR required, owner merge only); invite the three seats; paste handles into the table above | 17 Sep |
| O3 | Create the 24 engine issues (8 × 3) from this doc and assign them | 17 Sep |
| O4 | YouTube: dedicated server API key, caption failure rate, Transcribe All reliability | 3 Oct |
| O5 | Stripe test Checkout + webhook replacing free test packs on `/app/billing` | 17 Oct |
| O6 | Developer apps: Meta (IG + FB) and TikTok — create apps, add the three as testers, put secrets in Wrangler | 22 Sep (apps exist); review may run through Oct |
| O7 | Review SLA: one business day; deploy after each G2/G3/G4 merge batch | ongoing |
| O8 | Friday demo: 15 min per platform, recorded in the issue | 22 Sep, 3 Oct, 10 Oct, 17 Oct |

---

## Friday demo script (15 minutes)

1. Show the capability flags.  
2. Paste one public URL → transcript or paste recovery.  
3. If P1 is on: one keyword search, credit drops by 1, reopen from Activity.  
4. Show the fixture test command.  
5. Name one blocker in one sentence.

---

## Escalation

| Situation | Action |
|---|---|
| App review pending | Keep P0 URL path; search stays 501; write it on Issue 5 |
| Need a secret | Comment @ owner; do not DM a key in a screenshot of `.env` on GitHub |
| Touching shared credit/auth code | Stop. Open a question on the issue. Owner does that change. |
| Scope fight (“we need STT”) | Out of scope. Use paste recovery. |

Late policy: G2 missed → owner pairs for 24 hours. G4 missed → platform stays **Soon** in production and the seat is done for this sprint.
