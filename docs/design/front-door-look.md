# Front door: an independent look

Goal (owner, 2026-12-06): "I would like visitors to be able to see yard. I
would like them to be able to play Our detective game. We're going to make
more games too by the way. I want you to update the UI for allowing them to
play draft or roguelike. At the beginning". A visitor picks Draft or
Roguelike at `/`, and Four Dollars plays on the site.

This look is at `hd-front` f3f6b496. I fixed nothing. I worked as a
first-time visitor and as the person who deploys. I did not take the
builder's word for anything.

## Verdict

**Safe to deploy.** Nothing that works today breaks. The merge is a
fast-forward of `origin/main` (6036d9d7). The image builds from a
`git archive` of the branch with `--no-cache`. The game plays a whole first
case with its art. The card games still start from Draft.

Before you seed the art, do the two host checks under "Before and after the
deploy". Defects 1 to 3 are worth fixing soon, but they do not block this
deploy.

## What I ran

- **Image.** I built `git archive HEAD` with `docker build --no-cache`, the
  same tree that `deploy.sh` ships. The build passed in 10.6 min. The YARD
  `RUN` step took 524 s, most of it the music downloads; it produced 22
  music files. I then changed one line under `yard/` and rebuilt: that step
  took 63 s, because the download cache mount was warm.
- **Run.** I ran the image with the production mounts, all read-only: card
  art, SCP art, and the frozen `B-frozen-acts` over
  `/app/roguelike/four-dollars/art/B`.
- **Routes.** `/roguelike/four-dollars` returns 308 to the URL with the
  slash. `status.json` lists 430 pictures with `"source": "art/B"`. With no
  YARD mount, `status.json` is empty and `manifest.json` returns 404, so the
  game draws every picture in code.
- **Visitor walk at 1440×900 and 390×844 (Playwright).** I went through the
  door, Draft, back to the door ("Last time" shows), the shelf, and Play.
  There were no console errors, page errors or failed requests. Four Dollars'
  title was usable 0.2 s after Play, after 1.74 MB on localhost. At 390 the
  game shows its rotate message, as the shelf warns.
- **A first case.** I played it through the real controls: cards selected,
  aimed and played, steps spent, END TURN. The page's test hooks only listed
  the legal moves. Twice the case closed and the card reward came up, in 21
  and 28 actions. The way back from mid-run works: Menu → TITLE (which offers
  CONTINUE) → "← HYPERDRAFT YARD" → `/roguelike/`. The shelf then reads
  "Continue the run →" and the door reads "Four Dollars: run in progress".
- **Draft.** "Open match — Magic" starts an MTG match at `/game/<id>`, and
  "← LAB" returns to `/draft`.
- **Art in LFS.** All 430 LFS oids in `B-frozen-acts` at HEAD match the
  sha256 of the frozen folder on disk, and `manifest.json` is identical. One
  batch request to `hyperdraft-lfs.fly.dev` returned a download action for
  all 430 objects and no errors.
- **YARD workflow.** I simulated it on a clean shallow clone with LFS files
  left as pointers, in `node:25.8.1-trixie-slim` limited to 4 CPUs, with no
  git and no pnpm cache. `pnpm install --frozen-lockfile` and then
  `pnpm game --workers 4` both passed in 196 s: 10 typechecks, `wiki:check`,
  and 140 test files with 2918 tests. Nothing in the run needs a file that
  LFS holds.
- **Unit tests.** Frontend `tsc` is clean and `vitest` passes 256 tests.
  `tests/test_server_roguelike.py` passes 4 tests.

## Defects, worst first

1. **A returning visitor is promised a run the game then refuses.** The
   client refuses a save whose `contentHash` differs from the build it runs
   (`save.ts`). The door and the shelf (`shelf.ts` `yardRunInProgress`) look
   only at `state.run` and the screen. While Act 1 is "being tuned", most
   deploys change the content, so after each one a returning visitor sees
   "Four Dollars: run in progress" and "Continue the run →". The game then
   says "This save is from another build." and offers only NEW RUN. I
   reproduced this by changing the saved `contentHash`. The comment in
   `shelf.ts` admits the gap, but a visitor sees a broken promise.
2. **Nothing tells browsers to check Four Dollars' `index.html` again.** It
   has an ETag and a Last-Modified header but no Cache-Control. Browsers then
   guess a freshness time from the file's age. A visitor whose copy is still
   "fresh" after a redeploy loads an `index.html` that names
   `assets/index-<old hash>.js`. The new container no longer has that file,
   so the game is a blank page until a hard reload. The SPA's `index.html`
   already has the same gap. The game is new ground for it and will be
   deployed often. I read this from the headers; I did not reproduce it in a
   browser.
3. **`deploy.sh` can report success while the game is broken.** Its only
   check is `/api/health`. Three failures would still print "Deploy
   successful!":
   - No `roguelike/` folder in the image: `mount_roguelikes` serves nothing,
     and `/roguelike/four-dollars/` falls to the SPA, which has no route for
     it, so the page is blank.
   - Music downloads fail: the beds are silent, and the only warning is in
     the build output.
   - The art folder is not seeded: every picture is drawn in code. Step 4
     does warn about this one.

   The builder lists manual curl and `ssh` checks for these. They are not in
   the script, and this repo's own history is a deploy that looked green
   while serving something stale.
4. **Disk on ovh2.** The `yard-builder` stage is 1.58 GB: node 25 on
   trixie, 428 MB of ffmpeg libraries, and 247 MB of `node_modules`. It
   stays in the host's build cache, and every deploy that changes `yard/` or
   `docs/yard` adds new install and build layers of a few hundred MB. The
   runtime image grows by 48 MB. The repo's memory records ovh2 running out
   of disk. Its safe fix, `docker builder prune -f`, also empties the music
   download cache. The next build then downloads the music again, which took
   about 7 min here and needs OpenGameArt and Freesound to answer from the
   server.
5. **The Draft page scrolls sideways on a phone.** At 390 wide the page is
   411 px: the hero and engine-rack grid keeps a 395 px minimum content
   width, so "10 LOADED" and the sort buttons are clipped at the right. The
   builder says the Draft page was made to fit a phone; at this width it does
   not quite.
6. **`make seed-yard-art` needs `git fetch origin` on ovh2.** `make
   seed-art` never needed it: it runs `git lfs pull` on whatever HEAD the
   host has. Whether the host checkout's `origin` can fetch is unverified,
   because I may not ssh there. An SSH remote with no key fails loudly, so
   the risk is a failed seed, not a wrong one.
7. **Each deploy's local stage now holds 3.3 GB more.** `git archive`
   applies the LFS smudge filter when git-lfs is installed, so the archive
   step writes every LFS file in `art-runs/yard-noir` (5463 files) into the
   temp stage: 7.4 GB in total, up from about 4 GB. The builder's "git
   archive holds only LFS pointers" is not true on this machine. The image
   is unaffected, because rsync and `.dockerignore` both leave `art-runs/`
   out. The cost is local disk and time. A checkout without those objects
   cached would also download them on every deploy.
8. **Nit: `pnpm/action-setup@v4` runs on node20,** which GitHub has
   deprecated; v6.1.1 is current. `actions/checkout@v6` and
   `actions/setup-node@v6` exist, and Node 25.8.1 is published. The workflow
   passed in my simulation.
9. **Nit: a folder URL without its slash is redirected to `http://`.** For
   example, `/roguelike/four-dollars/wiki` returns 307 to an `http://` URL.
   Uvicorn does not trust Caddy's forwarded headers from the Docker bridge,
   so Caddy needs one more hop to return to https. The shelf's links include
   `index.html`, so this happens only to hand-typed URLs.
10. **Nit: copy and polish.** None of this breaks `brand.md`: HYPERDRAFT is
    in caps everywhere, the copy does not lead with the pipeline, and "No
    metas, no tutorial" is on the door.
    - The door says "no one here has played any of it", but the shelf says
      "Deckbuilders made here".
    - In the game the way back reads "HYPERDRAFT YARD", the harness's name,
      while the site calls the same shelf "Roguelike".
    - "In development: Act 1 being tuned" reads as unfinished, which is the
      point; the owner may want it.
    - At 1440 the two doors' footer rows sit at different heights (787 and
      813 px).
    - Nothing is gzipped: Caddy has no `encode`, and the main game bundle is
      sent as 1.43 MB raw. The site already had this.

## Before and after the deploy

- Before: `ssh ovh2 'df -h /; docker system df'` (defect 4).
- Before: `ssh ovh2 'git -C /opt/hyperdraft remote -v && git -C /opt/hyperdraft fetch --dry-run origin'`
  (defect 6).
- After: the builder's three checks, plus
  `curl -s https://hyperdraft.discordwell.com/roguelike/four-dollars/ | grep -c 'assets/index-'`
  (expect 1). This catches the blank-page case in defect 3.

## Claims checked against the builder's

| Builder's claim | Result |
|---|---|
| The door asks one question and offers two doors; the rack count comes from `LAB_ENGINES` | True: "10 games on the rack" |
| "Last time" and "run in progress" marks | True, with defect 1 for saves from another build |
| `/draft` is today's Home, and card games start unchanged | True: MTG match started, "← LAB" returns to `/draft` |
| The shelf is one registry entry; Play becomes "Continue the run" | True |
| 308 to the slash; `status.json` from disk; empty without the mount | True |
| The first build takes several minutes, later builds use the cache | True: 10.6 min cold; 63 s for the YARD step after a `yard/` edit with the download cache warm |
| `git archive` holds only LFS pointers | False on a machine with git-lfs; no effect on the image (defect 7) |
| The door, shelf and Draft page fit a phone | Door and shelf yes; Draft overflows by 21 px (defect 5) |
| LFS objects are on the LFS server | True for all 430 |
| `yard.yml` passes on a clean runner | Passed in a clean Linux container; not run on GitHub |

## 2026-12-19: the home page shows the roguelikes first

The owner, 2026-12-19: "okay well when I go to hyperdraft.discordwell.com
let's have it show the roguelikes first and foremost because they're new, and
then at the end there's a link to the traditional deckbuilders!"

The page keeps the door's look: the same masthead, plates, type and tokens.
Only the order and the sizes changed.

- **`/` is the shelf.** It has the heading "Roguelike deckbuilders" and the
  shelf's line. Then each game in `/roguelike/games.json` gets a row, in the
  list's order: cover, title, hook, difficulties, note, Play or Continue, and
  the rules wiki. The page reads the list once (`ShelfList` in `Shelf.tsx`).
  The two doors and "Choose a game mode" are gone.
- **One link at the end** goes to `/draft`, after the last game. It is the
  Draft door's plate made smaller: the card fan, "Traditional deckbuilders",
  "Pick a deck and play a card game against a bot.", "Draft · 10 games" and
  "Choose game →". "Traditional deckbuilders" is the owner's name for these
  games, and it matches the page's "Roguelike deckbuilders". The line says
  what they are, and the foot names the page the link opens. Nothing on it is
  promotional (`brand.md`). The code marks this placement and order with a
  comment dated 2026-12-19.
- **The old address still works.** `/roguelike`, and `/roguelike/` (the
  games' own link back), redirect to `/`. Draft's "Roguelike →" now goes to
  `/`.
- **A returning visitor.** "Last visited" marks either the Draft link or the
  game played last. `hd.door` now holds `draft` or `roguelike:<id>`. A bare
  `roguelike` saved by the two-door page marks nothing. Continue works as
  before: a game shows it only for a saved run that the served build will
  load.
- **On a phone.** These sizes have no sideways scroll: 390×844, 844×390,
  932×430, 430×932, 800×360 and 360×800. Every link is at least 44 px on its
  smaller side. "Rules wiki" was 13 px tall before. On a phone, in either
  orientation, the small mono words are 12 px (they were 9.5 to 11 px).
  While the list loads, it holds a screen's height, so the Draft link never
  shows first and then jumps down. On a screen 500 px tall or less (a phone
  on its side), the space above the games and before the Draft link is the
  phone's, so more of the first game shows.
- **A link opens its page at the top.** The Draft link is at the end of a
  long page, and the router kept the scroll offset from page to page, so
  `/draft` opened at its third section. Now a link opens its page at the
  top. The browser's Back and Forward still return the visitor to where
  they were (`App.tsx`).
- **Shots.** 11 is the first view and 12 is the end of the page, each at
  1440×900 and 390×844. They show the five games the site lists today.
  Shots 01, 03, 04 and 09 show the page before this change.
