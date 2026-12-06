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
