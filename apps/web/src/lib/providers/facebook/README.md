# Facebook provider (Dev C)

P0 scope: **public Page / public video URLs only** — never personal profiles, never scraping.
The only official path is the Meta **Graph API** (no Innertube-style fallbacks exist for Facebook, and they would be out of policy anyway).

## P0 — URL ingest + content + captions

- `resolveSource` accepts and canonicalizes:
  - `facebook.com/watch/?v=<id>` (and `facebook.com/watch?v=<id>`)
  - `facebook.com/<page>/videos/<id-or-slug>` (public Page videos)
  - `facebook.com/reel/<id>` and `facebook.com/<page>/reel/<id>` (public Reels)
  - `fb.watch/<code>` short links (resolved by following the official HTTP redirect only)
- Personal-profile URLs (`facebook.com/profile.php?id=…`, `facebook.com/people/…`) return `INVALID` with a clear message. Plain `facebook.com/<slug>/videos/…` URLs cannot be classified as Page vs profile before the API call; if the content is not public, Graph returns 404 and the adapter maps it to `NOT_FOUND`.
- `sourceId` is the **canonical public URL**, not a Graph node ID: node access for third-party Page content requires *Page Public Content Access* (see P1/P2 below), while the oEmbed endpoint works on URLs. This keeps ingest functional without App Review.
- `getContent` calls `GET /{version}/oembed_video` with the app access token (`FACEBOOK_APP_ID|FACEBOOK_CLIENT_TOKEN`). oEmbed returns limited metadata (author, title when present), so counts are `0` and the thumbnail is empty — documented, accepted for P0.
- `getCaptions` throws `NO_CAPTIONS` by design: the public Graph API does not expose captions for third-party content. The existing paste/SRT recovery UI covers transcription (this is the pass bar in the PRD, not a bug).
- Transcripts saved from a Facebook URL use `ref.provider === "facebook"`.

## P1 — `searchContent`: **blocked by Meta App Review**

Keyword/video search on Facebook requires **Page Public Content Access (PPCA)**, an advanced permission gated by Meta App Review (typically weeks). This cannot land inside the 18–24 Sep sprint window. The capability stays off in `PROVIDER_CAPABILITIES`; the adapter returns `UNSUPPORTED` with a clear message. If Meta grants PPCA later, flip the capability and implement `searchContent` on `/{video-id}` fields.

## P2 — creators: **blocked by the same review**

`searchCreators` / `listCreatorContent` need PPCA too. Same treatment: capability off, documented block, owner note on the issue.

## Environment

Server-only (never `NEXT_PUBLIC_`):

```
FACEBOOK_APP_ID=
FACEBOOK_CLIENT_TOKEN=
```

Ask the owner for the FindScribe Meta app credentials (O1 deliverable). Locally they go in `apps/web/.env.local`; in production the owner sets them as Wrangler secrets.

## Files

- `adapter.ts` — `ProviderAdapter` implementation
- `client.ts` — Graph oEmbed fetch + error mapping (`QUOTA`, `NEEDS_CREDENTIALS`, `NOT_FOUND`, `UPSTREAM`)
- `key.ts` — app access token helper
- `normalize.ts` — oEmbed JSON → `NormalizedContent` / `NormalizedCreator`
- `url.ts` — public URL parsing/canonicalization (pure, fixture-tested)
- `__fixtures__/` — oEmbed and URL fixtures for offline tests (no live network in `pnpm test`)
