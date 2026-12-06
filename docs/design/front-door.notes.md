# Front door — notes

Owner, 2026-12-06: "I would like visitors to be able to see yard. I would like
them to be able to play Our detective game. We're going to make more games too
by the way. I want you to update the UI for allowing them to play draft or
roguelike. At the beginning".

Worktree `hd-front`, branch `hd-front`. Fast-forwarded onto 6036d9d7 (YARD's
pictures in Git LFS) first, with LFS smudge off, so the art the site serves is
in git at the ref that deploys.

## 1. Design (written before the code)

### What a first-time visitor sees

`/` is the front door: one screen in the lab frame (paper, ink, one sodium
accent; Instrument Serif, Geist, Geist Mono; hairline rules). The masthead
rule with HYPERDRAFT at the left, a serif question, two doors side by side
(stacked on a phone), and nothing else to read.

- Eyebrow: `HYPERDRAFT · open shelf · no signup`
- Headline: *What are we playing tonight?* (the sleepover cabinet from
  brand.md, said as the question it is; "tonight" in sodium italic)
- Door 1, **Draft**: "Card games no one in the room has played. Pick a deck,
  sit across from a bot, read the rules as you go." Meta row: the number of
  games on the rack, read from `LAB_ENGINES` (never hardcoded). Its plate
  shows a fanned hand of blank card backs drawn in CSS: cards, nothing
  engine-specific.
- Door 2, **Roguelike**: "Deckbuilders you play alone. Start with a few cards,
  take better ones as you go, and when the run ends, start again knowing
  more." Meta row: the number of games on the shelf, read from the registry.
  Its plate is the cover of the newest game on the shelf (Four Dollars).

Each door is one big link. The words lead with what you do, never with how
the engine works (no pipeline, no interceptors, no "engines").

### The one choice

Draft or Roguelike. Nothing else on the page competes: no live ticker, no
rack, no match builder. A small footer line keeps the colophon.

### Where each leads

- **Draft** → `/draft`: today's home, the engine rack and match builder,
  unchanged (`Home.tsx`; its tests render it directly and stay green). Its
  masthead gains a crumb back to the front door.
- **Roguelike** → `/roguelike`: the shelf. One row per game from
  `frontend/src/roguelike/shelf.ts`, the registry: `id`, `title`, `line`,
  `cover`, `href` (where it is played), `state` (for example "In development:
  Act 1 being tuned"), and `saveKey` (the localStorage key its client saves
  under, so the shelf and the door can say a case is in progress). The next
  YARD game is one entry there plus one served folder.
- **Four Dollars** → `/roguelike/four-dollars/`, a plain link out of the SPA
  (it is its own static app): the YARD client's build, served by the same
  server, in its own look.

### A returning visitor

- The door remembers the last door taken (`hd.door` in localStorage) and
  marks it "Last time" — it does not skip the door: the owner wants the
  choice at the beginning.
- When the Four Dollars save exists (`yard.noir.save`, same origin as the
  site), the Roguelike door and the shelf row say "Case in progress" and the
  shelf's button reads CONTINUE; the game's own title then offers CONTINUE.
- Every way out of a card game (exit buttons, game-over redirects, the
  gatherers' and deckbuilder's back buttons) goes to `/draft`, where the
  visitor was, not to the door. The HYPERDRAFT wordmark goes to `/`, the
  door.
- Inside Four Dollars the title's "HYPERDRAFT YARD" kicker becomes a link to
  `/roguelike/` when the build is made for the site (`YARD_HOME` at build
  time); in the client's own dev server and loops it stays plain text, so
  its look and its checks do not change.

## 2. Four Dollars on the site

- Docker: a `yard-builder` stage on `node:25-slim` with pnpm 10.28.2 (the
  workspace's `packageManager`), `pnpm install --frozen-lockfile` against
  `yard/pnpm-lock.yaml`, `pnpm wiki:build`, then `pnpm client:build` with
  `YARD_HOME=/roguelike/`. ffmpeg and unzip are installed in that stage only
  so `music.ts --ensure` can build the music beds; its download cache is a
  BuildKit cache mount.
- Runtime: the build's `dist/` is copied to `/app/roguelike/four-dollars/`.
  The server mounts every folder under `roguelike/` at
  `/roguelike/<id>/` (StaticFiles, html mode, so `/roguelike/four-dollars`
  redirects to the slash and `index.html` is the folder's page).
- Art: see the decision below.

## 3. Decisions

(appended as they are made)

### D1. Routes: `/` door, `/draft` rack, `/roguelike` shelf

`Home.tsx` moved from `/` to `/draft` unchanged (its tests render it directly
and pass untouched). A codemod (`navigate('/')` and the one
`window.location.href = '/'` → `routes.DRAFT`, 37 sites in 19 files) points
every way out of a card game back at the rack; the HYPERDRAFT wordmarks
(brand Header, GameViewLayout, PublicMatch) go to the door; the brand
Header's "Play" goes to `/draft`. Why not keep the rack at `/` and put the
door elsewhere: the owner wants the choice "at the beginning", and `/` is
where a visitor begins.

### D2. The registry

`frontend/src/roguelike/shelf.ts`: `id, title, line, cover, href, state,
saveKey, runInProgress`. `runInProgress` reads a YARD save envelope
(`state.run` set and `state.screen.screen !== "over"`), so "run in progress"
never shows for a won or lost run; a save from another build still reads as
in progress (the game then says "This save is from another build"). Covers
live in `frontend/public/covers/`, outside `/roguelike/<id>/`, which is the
game's own folder on the server.

### D3. The cover

`scripts/roguelike/make_cover.py <finals>` composes the title screen's own
picture (the Flats plate, Augie's idle at the manifest's height and
baseline) and crops it to 16:10, 1200×750 WebP, 53 KB, committed as a plain
file (not LFS: the container build sees LFS pointers only).

### D4. Serving Four Dollars

Server: `src/server/roguelike.py` mounts each `roguelike/<id>/` folder that
holds an `index.html` (StaticFiles, html mode) before the SPA catch-all, with
a 308 from `/roguelike/<id>` to the slash (the page's URLs are relative).
Docker: stage `yard-builder` on `node:25.8.1-slim`, pnpm 10.28.2,
`pnpm fetch` on the lockfile then `pnpm install --offline --frozen-lockfile`,
`docs/yard` copied beside the workspace (the wiki builds its rules from the
bible), `pnpm wiki:build && pnpm client:build` with `VITE_YARD_HOME=/roguelike/`.
The runtime copies `packages/client/dist` to `/app/roguelike/four-dollars`.

### D5. The art (the decision)

The same pattern as the card art, with one change in what the server does.

- The image holds no YARD art. The host pulls one frozen finals folder,
  `art-runs/yard-noir/final/B-frozen-acts`, from Git LFS
  (`make seed-yard-art`: `git restore --source=origin/main --worktree --
  <folder>` with LFS smudge, refusing to finish while a pointer is left;
  HEAD and the index are untouched, and deploy.sh's rsync already excludes
  `art-runs/`, so it survives deploys).
- docker-compose.prod.yml bind-mounts that folder read-only over
  `/app/roguelike/four-dollars/art/B`, exactly where the page looks for its
  art, manifest.json included.
- The page learns which pictures exist from `art/B/status.json`, which the
  client's `sync-art.ts` writes at build time; the build saw no art. So the
  server answers `art/<style>/status.json` itself, listing the images on
  disk now (WebP before PNG, stand-ins from `standin/`), the same shape
  sync-art writes. With no mount the list is empty and every picture is drawn
  in code, the client's designed fallback, instead of broken images.
- Changing the folder later needs no rebuild: `make seed-yard-art
  YARD_ART_FOLDER=<folder>`, set `HYPERDRAFT_YARD_ART_PATH` in the host's
  `.env`, recreate the container.

Rejected: baking the art into the image (deploys ship `git archive`, which
holds LFS pointers, and the repo's pattern keeps art out of images);
building status.json at image build time from the pointer files' names
(it would claim pictures exist when the mount is missing, and tie the folder
choice to a rebuild).

### D6. The way back from the game

The title's "HYPERDRAFT YARD" kicker becomes "← HYPERDRAFT YARD", a link to
`/roguelike/`, only in a build made with `VITE_YARD_HOME` (the site's). Same
type, same place, same words; the client's own builds, its gfx loop and its
e2e see the plain kicker they always did.

### D7. Music in the image

`music.ts --ensure` downloads the CC0 beds from OpenGameArt and Freesound,
checks pinned hashes and encodes with ffmpeg; ffmpeg and unzip are in the
yard-builder stage only, and the download cache is a BuildKit cache mount.
A failed download warns and leaves that bed silent (the tool's own choice);
the build step prints how many music files it produced.

### D8. The GitHub check

`.github/workflows/yard.yml`: on pushes and pull requests touching `yard/**`,
`docs/yard/**` (wiki:check reads the bible) or the workflow;
`pnpm/action-setup@v4` reads pnpm from `yard/package.json`, setup-node
25.8.1 with the pnpm cache on `yard/pnpm-lock.yaml`, `pnpm install
--frozen-lockfile`, `pnpm game --workers 4` (the loop's default is cores
less 4, one worker on a hosted runner). No LFS checkout: the loop needs no
art.

### D9. Phones

- The door and the shelf are one column under 760px with a 16px gutter.
- The Draft page (today's home) had no phone layout: `home.css` stacks its
  masthead, hero, builder and duel grids, gives the library two columns and
  hides the fixed caption rail under 760px (inline styles overridden; above
  760px nothing changes). The card games' own screens are not phone layouts;
  that is theirs and unchanged.
- Four Dollars refuses windows under 1024 by 700 ("Turn the device to
  landscape, or widen the window"; client `MIN_SIZE`), a phone held sideways
  included. The registry's `screen` field says so on the shelf before the
  visitor taps Play.

## 4. Proof (2026-12-06)

Image built from this branch (`docker build -t hyperdraft-front:local .`)
and run with the production mounts: card art and SCP art from the main
checkout, Four Dollars' art from a `B-frozen-acts` folder, all read-only, on
127.0.0.1:8039. Shots at 1440×900 and 390×844 in `front-door-shots/` (WebP):

| Shot | What it shows |
|---|---|
| 01 | The door, first visit (phone also full page) |
| 02 | Draft → the rack (phone layout from D9) |
| 03 | The door again: Draft marked "Last time" |
| 04 | Roguelike → the shelf (phone also full page) |
| 05 | Play → Four Dollars' title with real art and "← HYPERDRAFT YARD"; the phone shot is the game's own rotate message |
| 06a–d | NEW RUN → Regular → the first case; Jab chosen, played on the Ragpicker (18 → 12), END TURN, the enemy turn (Augie 70 → 64), turn 2's hand |
| 07a–b | Reload: the title offers CONTINUE (day 1, 64/70); continuing returns to the same turn (12/18, 64/70) |
| 08 | The title's way back → the shelf, now "Continue the run" |
| 09 | The door: "Four Dollars: run in progress" (phone full page shows both marks) |
| 10 | Draft → "Open match" → an MTG match against the bot (`/game/<id>`) |

No page errors or failed requests on any step. `/roguelike/four-dollars`
308s to the slash; `art/B/status.json` lists 430 pictures from the mount.
An unshared mount (Docker Desktop could not see a /private/tmp folder) gave
an empty `art/B/`: status listed nothing and the game drew everything in
code, no broken images, which is the fallback D5 promises.

Found and fixed on the way:

- The wiki builds its rules from `docs/yard`, outside the workspace: the
  stage copies it, and the GitHub check also runs on `docs/yard/**`.
- Debian 12's ffmpeg 5.1 fails music.ts's raw-PCM loudness pass, so every
  bed came out silent with only a warning: the stage is on trixie (ffmpeg
  7.1); 22 music files built.
- `git restore` skips pointer files git thinks are clean, so the first seed
  target left pointers: `scripts/roguelike/seed-yard-art.sh` writes each file
  through `git lfs smudge`. Proven twice on a clean clone (431 files,
  byte-identical to the frozen folder on disk; the second run is a no-op).
- The title's h1 line box covered the way-back link, so clicks landed on the
  h1: the link sits above it now.

## 5. The next deploy

1. Merge `hd-front` (it carries 6036d9d7, YARD's art in LFS; its LFS objects
   are already on the LFS server: a batch request for
   `char.augie.idle.webp` answered with a download link).
2. `./deploy.sh`: rebuilds with the yard-builder stage (first build several
   minutes: pnpm fetch, music downloads; later builds read the BuildKit
   cache). Step 4 now also creates the YARD art folder as the deploy user
   (so Docker does not create the mount point as root) and warns while it is
   empty; until it is seeded the game draws every picture in code.
3. `make seed-yard-art` (from a checkout whose `origin/main` holds the
   merge), after the deploy: the seed reads the host's `.gitattributes`,
   which the deploy's rsync brings. It writes into the folder the container
   already mounts and the server reads the art status per request, so no
   restart is needed. Idempotent.
4. Check: `curl -sI https://hyperdraft.discordwell.com/roguelike/four-dollars/`
   (200), `curl -s https://hyperdraft.discordwell.com/roguelike/four-dollars/art/B/status.json | head -c 200`
   (`"source": "art/B"` and a non-empty `real`), and
   `ssh ovh2 'docker exec hyperdraft-hyperdraft-1 ls /app/roguelike/four-dollars/audio/music | wc -l'`
   (22; 0 means the music downloads failed during the build).
