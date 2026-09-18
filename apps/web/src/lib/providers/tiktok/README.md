# TikTok provider (Dev B)

P0 scope: **public video URLs only** — official endpoints, no scraping, no session hijack.
The pass bar for this sprint is URL ingest + paste-caption recovery, not gated search.

## API ADR (TT-1)

| API | What it offers | Verdict for 18–24 Sep sprint |
|---|---|---|
| **oEmbed** (`GET https://www.tiktok.com/oembed?url=<video_url>`) | Public, no auth. Returns `author_name`, `author_url`, `title`, `thumbnail_url`, `html`. No view/like counts, no captions. | **P0 `getContent` path.** Works today, zero credentials. |
| **Display API** (`open.tiktokapis.com`) | Login-gated: video list / liked videos for the *authorized user only*. Needs Login Kit + approved scopes. Cannot fetch arbitrary public URLs. | **Not P0.** Wrong shape for URL ingest; needs user OAuth + review. |
| **Content Posting API** | Upload/post drafts on behalf of an authorized user. | **Out of scope.** Lisa never posts this week. |
| **Research API** (`/v2/research/video/query/`, `/user/info/`, etc.) | Keyword search, video lookup, user lookup — the only official P1/P2 path. Requires an approved researcher app + bearer token. Access is manually gated (application + ToS agreement), typically weeks. | **Blocked for this sprint.** Capability stays off; adapter returns `UNSUPPORTED` with a clear message. Owner note goes on Issue TT-5/TT-6 the day it is confirmed. |
| Unofficial scraping / embedded-page JSON / third-party downloaders | Full metadata + captions in theory | **Forbidden.** Out of policy per PRD §5/§9. Never the product path. |

Conclusion: ship P0 on **URL parse + oEmbed + `NO_CAPTIONS` → paste/upload**, exactly like the Facebook skeleton does with Graph oEmbed. P1/P2 stay documented blocks until the owner secures Research API access.

## P0 — URL ingest + content + captions

- `resolveSource` accepts and canonicalizes:
  - `tiktok.com/@<user>/video/<id>` (desktop, mobile `m.tiktok.com`, with or without `www.`)
  - `tiktok.com/embed/v2/<id>` (embed URLs → canonicalized to `/@user/video/` when the handle is known, else `/t/<id>` form is rejected as `INVALID` with a clear message)
  - `vm.tiktok.com/<code>`, `vt.tiktok.com/<code>` short links (resolved by following the official HTTP redirect only, then reparsed — never scraped)
- `tiktok.com/@<user>` profile-only URLs and `tiktok.com/@<user>/photo/<id>` are rejected as `INVALID` with a clear message (P0 is video).
- `sourceId` is the **canonical public watch URL** (`https://www.tiktok.com/@<user>/video/<id>`), not a Research API node ID: node access needs Research approval, while oEmbed works on URLs. This keeps ingest functional without app review.
- `getContent` calls the public oEmbed endpoint (no token). oEmbed returns limited metadata (author, title, thumbnail), so counts are `0` — documented, accepted for P0.
- `getCaptions` throws `NO_CAPTIONS` by design: TikTok exposes no public captions endpoint and Research API has no captions field. The existing paste/SRT recovery UI covers transcription (this is the pass bar in the PRD, not a bug).
- Transcripts saved from a TikTok URL use `ref.provider === "tiktok"`.

## P1 — `searchContent`: **blocked by Research API gating**

Keyword/query video search needs an approved Research API app (manual TikTok approval + researcher ToS, typically weeks). This cannot land inside the 18–24 Sep sprint window. The capability stays off in `PROVIDER_CAPABILITIES`; the adapter returns `UNSUPPORTED` with a clear message. If TikTok grants access later, implement `searchContent` on `/v2/research/video/query/` behind `TIKTOK_ACCESS_TOKEN`.

## P2 — creators: **blocked by the same gating**

`searchCreators` / `resolveCreatorId` / `listCreatorContent` need `/v2/research/user/info/` + `/v2/research/video/query/` with the same approval. Same treatment: capability off, documented block, owner note on the issue.

## Environment

oEmbed needs **no credentials** — P0 works with an empty env. Research API (P1/P2, later) is server-only (never `NEXT_PUBLIC_`), in priority order:

1. `TIKTOK_ACCESS_TOKEN` — bearer token for an approved Research API app. Primary token the adapter will use server-side.
2. `TIKTOK_CLIENT_KEY` + `TIKTOK_CLIENT_SECRET` — app pair used to mint/refresh that token via client-credentials.

Locally these go in `apps/web/.env.local`; in production the owner sets them as Wrangler secrets. They must never ship to the browser bundle.

## Files

- `adapter.ts` — `ProviderAdapter` implementation
- `client.ts` — oEmbed fetch + short-link redirect resolver + error mapping (`QUOTA`, `NEEDS_CREDENTIALS`, `NOT_FOUND`, `UPSTREAM`)
- `key.ts` — Research API token helper (unused by P0 oEmbed, ready for P1/P2)
- `normalize.ts` — oEmbed JSON → `NormalizedContent` / `NormalizedCreator`
- `url.ts` — public URL parsing/canonicalization (pure, fixture-tested)
- `__fixtures__/` — oEmbed and URL fixtures for offline tests (no live network in `pnpm test`)
