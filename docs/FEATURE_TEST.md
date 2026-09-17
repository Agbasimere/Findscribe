# FindScribe feature test (no AI keys)

Use this after `pnpm dev` is running at [http://localhost:3000](http://localhost:3000). You do **not** need OpenAI or Gemini. You **do** need YouTube Data API v3 for live search.

## 0. One-time YouTube API key

1. Open [Google Cloud Console](https://console.cloud.google.com/) → the same project as Firebase (`findscribe-fb238` if that is still yours).
2. Enable **YouTube Data API v3**.
3. Create an API key (Application restriction: **None** for local, or IP; do **not** use HTTP-referrer if this key is server-side).
4. Put it in `apps/web/.env.local`:

```
YOUTUBE_API_KEY=your-key-here
```

If that line is missing, the app will try `NEXT_PUBLIC_FIREBASE_API_KEY`. That only works if YouTube Data API v3 is enabled **and** the Firebase key is not locked to browser referrers.

Restart `pnpm dev` after saving env. A running server will not pick up a new key or the live search page.

If Find Content still shows `@techgrowthguy` and **Results (124)**, the old demo bundle is still in memory. Stop the server, start it again, then hard-refresh.

The key in `.env.local` is currently **blocked** for YouTube Data API v3 (typical of a Firebase browser key). Search now falls back to live YouTube player results, including like counts from the public player page. For official quota, create a **new** server key: Application restrictions **None**, API restrictions **YouTube Data API v3** only. Do not reuse the Firebase web key.

---

## 1. Auth gate (no guest)

- [ ] Open `/app` while logged out. You are sent to **Create account**, not a Guest dashboard.
- [ ] Landing **Try Now** does the same.
- [ ] Sign up. You land in the dashboard as a real account, header shows **15 Credits**.
- [ ] Home recent activity is empty (no mock “Alex Morgan” rows).
- [ ] After a search/transcribe, **View All** opens `/app/activity` (mixed searches, transcripts, templates) — not the transcript library.

## 2. Real viral search

- [ ] Go to **Viral Searches**. YouTube is selected; Instagram / TikTok / Facebook show **Soon**.
- [ ] Click Find Content on TikTok → it does **not** charge; it tells you to use YouTube.
- [ ] Switch to YouTube. Keyword: `saas` (or your niche). Date: Past Month. Click **Find Content**.
- [ ] Real thumbnails, titles, view/like counts, and channel names appear (not the old Unsplash mock cards). Likes should not all be 0 on popular videos.
- [ ] Credits drop by 1. A failed API error (missing key / quota) does **not** drop credits.
- [ ] **Extract** on a card downloads JSON. **Open on YouTube** opens the real video.
- [ ] Home → Recent Activity shows the search. The arrow (and title) reopen that same keyword search without charging again.

If you see a message about enabling YouTube Data API v3, go back to step 0.

## 3. Transcribe (captions, no Whisper)

Pick a **talking-head / educational** video. Captions use the Android/iOS player caption tracks (not the PoToken-blocked watch-page URL), then fall back to timedtext / paste.

- [ ] On a result card, click **Transcribe captions**.
- [ ] You land on `/app/transcripts/[id]` with real caption text, not the mock “How I scaled to $10k/mo”.
- [ ] Breakdown copy says it is from captions/heuristics, not an LLM.
- [ ] Videos with **no public captions** open a paste/upload recovery panel. Credits are refunded / not charged until you save pasted text or an SRT/VTT.
- [ ] **Transcribe** page: paste the same YouTube URL → reuses the saved transcript without charging again.
- [ ] **Transcribe** page: paste a few sentences of text → saves a transcript and opens analysis.
- [ ] **Transcribe** page: upload a tiny `.srt` or `.txt` → saves and opens analysis.
- [ ] **Transcripts** library lists what you saved.

## 4. Templates and downloads

- [ ] On a transcript, click **Save Template to Library**.
- [ ] You land on `/app/templates/[id]`. Rename, edit a blank, **Save changes**.
- [ ] **Templates** nav lists it. Home **Saved Templates** shows it.
- [ ] **Download JSON** works. **Downloads** nav lists the export. Clicking the filename downloads it.
- [ ] **Templatize** page: pick the saved transcript (or paste text) → builds another template without an AI key.

## 5. Creators + URL ingest

- [ ] **Viral Creators** → YouTube → niche `personal finance` → **Find Creators**.
- [ ] Cards show subs / videos / views. **See their videos** opens Viral Searches with `channelId` set; **Find Content** returns that channel’s videos.
- [ ] Transcribe a channel URL (not a video) → error tells you to pick a video first.

## 6. Auth and credits (still enforced)

- [ ] Logged out: `/app` and Try Now go to signup. There is no guest trial.
- [ ] Sign up. Header shows ledger credits (starter **15**), not mock 120.
- [ ] Repeat the same search after spending the last credit → out-of-credits modal, balance stays at 0.
- [ ] Settings still shows the live balance.

## 7. What is still later (do not treat as bugs until that engine’s G-date)

- Speech-to-text from raw audio/video when captions are missing (paste/SRT is the recovery path)
- CSV/XLSX extract

Instagram, TikTok, Facebook, Stripe, and admin are **this week’s** work. Track them in [TEAM_SPRINT.md](./TEAM_SPRINT.md). Add a section here when your P0 URL works.

## 8. Instagram (Dev A)

- [ ] Composer Instagram is selectable (not Soon) only after `resolveSource` is in `PROVIDER_CAPABILITIES`.
- [ ] Paste a **public** Reel/post URL from `providers/instagram/README.md` → transcript or paste recovery, no 501.
- [ ] Credits: failure does not charge; successful save charges transcribe cost.

## 9. TikTok (Dev B)

- [ ] Same as §8 for a public `tiktok.com/@…/video/…` URL listed in FEATURE_TEST by Dev B.

## 10. Facebook (Dev C)

- [ ] Same as §8 for a **public Page** video/Reel URL (not a personal profile).
