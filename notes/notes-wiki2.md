# Lane wiki2: notes (go on from here)
- 16:15 worktree ~/wt/wiki2 on pelagic/wiki2 from pelagic/screen; `pnpm install --offline --frozen-lockfile` (without the flag it fails).
- Found: core `Words.upgrade` {act, done} exists and Pelagic sets {practise, Practised}; the kit's pages do not read it yet (only plan/). `drawn: "client"` + `pictures` in pack.ts is all the pictures need; but client art's `standIn` (later.tsx) gives an EMPTY svg until DEEP is loaded.
- Baseline builds (before any change) go to /tmp/wiki2/base/<game>; after to /tmp/wiki2/new/<game>; `diff -r` proves other games unchanged.
- 16:20 yardkit (owner of packages/wiki): welcome; plan/look.ts `--pl-*` must follow the game's look too; GLYPH_INK in pictures.ts; a game with no look must come out BYTE FOR BYTE the same (delve before/after).
- 16:40 commit 6bd1f32d9: pictures done (`drawn: "client"`; `loadDrawingClient` in packages/shell/node/load.ts waits for ArtTable.part; client/flat.tsx draws `enemy/<id>`). 292 SVGs, a card's ~2 KB packed; the kit's loading=lazy works: cards page opens at 152 KB packed at 1728x934 (78 before).
- Plan for the look: `PackWikiData.look` (type WikiLook, new file packages/wiki/src/site/look.ts) -> Source -> Model.look -> appended to assets/site.css; no look = no byte changed. Dark green page, cream cards. Words: core `Words.upgrade` read by the pages.
- Tools: /tmp/wiki2/quick.ts <out> [game] (fast build), /tmp/wiki2/shots.ts <site> <outdir> pages... (pictures at both sizes + KB). Worker's baselines of the other games: /tmp/wiki2-base there.
