# Pollen Studio v2 — review branch (`v2-wip`)

Private review copy of `danieljbinns/pollen-studio`. **Not deployed anywhere.** No GitHub Pages, no workflow files.

`main` here = the full history of the public repo up to `fafc755` (live v9, Dec 1 2026), which already shipped most of the v2 wishlist.
`v2-wip` adds the remaining items on top (cache-bust v10).

Source list: Daniel's Pollen Studio v2 wishlist, Dec 1 2026 (17 items).

| # | Wishlist item | Status | Where |
|---|---|---|---|
| 1 | Model sorting + provider filters | **Done** (v9) | Image/Video: Sort (price, name, newest, health) and Provider; Models tab has the same, per category |
| 2 | "Free only" checkbox | **Done** (v9) | Image/Video "Free only" (with quest-pollen / no-key option); Models tab "Quest-pollen OK only" |
| 3 | Video in its own tab | **Done** (v9) | Video tab shows only video models |
| 4 | Current session history tab | **Done** (v9) | History tab: this session + saved generations |
| 5 | Gallery view with sort (client-side data) | **Done** (v9) | Gallery tab: sort by date, model, cost; open / reuse / download / delete / send to references |
| 6 | Temp reference gallery from uploads; multi-select as references | **Done** (v9) | Image tab reference gallery: pick, drag or paste; tap to select up to the model's limit |
| 7 | Prompt history with edit + reuse | **Done** (v9) | History tab: prompts are editable; Reuse restores model, settings, add-ons |
| 8 | Raw request/response log, linked to each generation, with cost | **Done** (v9) | Log tab: masked request, status, headers, body summary, cost from `x-usage-*`; linked from gallery items |
| 9 | Save via "Export all" + restore from file | **Done** (v9) | Storage tab. Browser storage moved to **IndexedDB** (localStorage only for tiny prefs) with a Storage manager: usage per category, clear a category, delete single items, Clear all, "Remember my work" switch |
| 10 | Local folder connect (File System Access API, Chrome/Edge) | **Done** (v2-wip) | `folder.js`, Storage tab: Connect a folder, auto-save new work (file + .json sidecar), Save all now, Reconnect after reload, Disconnect. Other browsers see a note to use Export all |
| 11 | Simple Voice and Text tabs | **Done** (v9) | Text: chat with per-reply cost. Voice: TTS with real voices + transcription |
| 12 | Model list tab, Help tab, FAQ tab | **Done** (v9, extended in v2-wip) | Models tab (descriptions, filter, sort, Use); Help gains Tips and Links/code/agents sections; FAQ gains folder + freshness answers |
| 13 | Dark/light toggle | **Done** (v9) | ◐ button; follows system until picked |
| 14 | Our own RPC/API/agent access? (discuss) | **Partial / stub** | v9: Advanced → Copy as code (URL, curl, JS, Python, Agent brief). v2-wip: `deeplink.js` prefill links `?prompt=&model=&tab=` (never auto-generates, never takes a key). **TODO:** a real RPC/API/agent endpoint needs a server (e.g. a small Cloudflare Worker) — still to discuss |
| 15 | Auto-update model list | **Partial** | v2-wip: Models → ↻ Refresh, "updated N min ago", quiet refresh when you return after 30 min. **Left out:** the daily snapshot GitHub Action (`update-models.yml`) — the PAT has no `workflow` scope, and this review copy must not carry workflow files. The YAML is on the box at `/workspace/pollen-studio-build/workflow/update-models.yml` for Daniel to add by hand |
| 16 | Tips | **Done** (v2-wip) | `tips.js`: hideable rotating tip bar under the tabs + full list in Help. (The optional tip-jar link still needs Daniel's URL in `<meta name="tip-url">`) |
| 17 | Link to Daniel's other apps | **Done** (v9) | Footer "More by Daniel" (10 apps) |

Also requested in the review brief:
- **Appearance kept simple** — done in v9 (light-theme contrast, compact cards); v2-wip only adds the small tip bar styled with the existing theme variables.
- **Tabs** Image, Video, Text, Voice, History, Gallery, Models, Log, Storage, Help, FAQ — all present.

## Commits on `v2-wip`
See `git log main..v2-wip`. Each item is its own commit, tagged with its wishlist number.

## Testing done
- `node --check` on every JS file.
- Served with `python3 -m http.server`, loaded in headless Chrome: all 11 tabs switch, no page/console errors, live image (85) and text (238) catalogs load, all four sorts work, Refresh updates the status, prefill link selects prompt + model, folder auto-save and Save all write file + sidecar (picker mocked in the test), tips hide/show.
- No generation calls were made (no pollen spent).

## Before any public release
- Remove `<meta name="robots" content="noindex">` from `index.html`.
- Decide on #14 (server or not) and add the #15 workflow manually.
