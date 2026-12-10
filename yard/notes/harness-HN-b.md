# Harness unit HN-B: the checks

The owner, BRIEF 5.27: "take all of the iterations that I've done on both this and her mark and use that because
ultimately what I want to do is be able to one-shot these roguelikes." This unit builds the lessons of the audit's
list B (`origin/yard-hn-a`, `yard/notes/hn-audit/LESSONS.md`) that a machine can hold. Each one is a registered check
with a plant that fails it and a clean case that passes it. It gates the stage that decides the thing, and the
harness names no game. The relayed request of this run, "an in-universe map of the SCP facility that you're plotting
your course out on", is in part 1: the golden rule of a branching map, read from the map as the shell draws it, and a
map the shell draws whole by default.

Branch `yard-hn-b`, cut from the trunk at 8505dccdf, with `origin/yard-trunk` merged at its head. The progress log is
`harness-HN-b.notes.md`.

## What now exists

| # | Check | Class, stages | Rows it names | What it reads | What a game declares | Plants |
|---|---|---|---|---|---|---|
| 1 | `screen.map-shows-ahead` | gate T7 G2 G4 J1 F1 F6 | LN22 (+ a game's own rows bound to it) | frame facts: the act's map the run page declares (`game.map`), and every `[data-stop]` and `[data-path]` the walker records, at every size | `RunLayer.map` (shell `game.ts`, `page.ts` `MapFacts`: stops with kinds, paths, the kinds' words, where the player stands); nothing for a run with no such map | `screen.map-next-row-only`, `screen.map-kind-unsaid` |
| 2 | `screen.intro-pictured` | gate G4 J1 F1 F6 | none yet (see "For the checker") | frame facts of the intro (`intro`, `intro-page:<n>`): pages, each page's picture key and whether the art table has it | `Intro.pages` (shell `game.ts`: a picture and a line or two a page) | `screen.intro-text-only`, `screen.intro-stand-in` |
| 3 | `content.owner-numbers` | gate A1 A3 A4 F3 | P8 (+ game rows) | the game's own kept owner-number rows (those no other check holds), and every comment in `games/<id>/` and its manifest's gameplay lane | nothing: a dated comment that names the row or quotes the owner, in code and in a test | `content.owner-number-unmarked` |
| 4 | `balance.proposal-gate` | gate A6 A7 F3 | L64 L66 L128 P2 P4 P9 (+ game rows) | `runs/<game>/changes.tsv` | each change: `target`, `cause`, `probe`, `rung`, `confirm` (`+3.1 [0.8, 5.4]`), `power`, `effect`; a cut also `grounds` (`growth-failed`, `infinite` or `rarity-spread`) | `balance.cut-ungrounded` |
| 5 | `content.summons-census` | advisory A4 F1 | none (game rows join) | enemy patterns and encounter steps: calls per action; crowds printed, never listed | nothing | `content.two-called-at-once` |
| 6 | `content.iterations-carried-census` | advisory T0 F8 | LN20 | `ledger/rows.json`, the registry, `intake/carry.json` | nothing | `content.lesson-kept-to-one-game` |
| 7 | `wiki.pages` | gate W1 F5 | L51 L101 L104 | the wiki built in memory from the manifest's wiki module (about 12 s on the first game) | `game.json` `wiki` | `wiki.no-wiki`, `wiki.card-unpictured` |
| 8 | `content.rare-pity` | advisory A3 A4 F3 | B5.14-rarity-boss | `economy.rarePity`; boss encounters' card grants | nothing | `content.pity-off` |
| 9 | `balance.hard-beatable` | band A6 F3, target `hard.beatable` | L53 L131 | the getting-good job's ladder (F2, else A5): the reference rung's Hard win rate and interval | nothing | `balance.reference-at-ten` |
| 10 | `engine.player-text-words` | gate A1 A3 A4 F5 | L102 | every content string a player reads (names, titles, lines) and each card's rules text as the engine renders it | nothing | `engine.card-marked-draft` |
| 11 | `content.fire-census` | gate A3 A5 F1 | P6 | `runs/<game>/lab/coverage.json` (`pnpm sim:coverage --game <id> --out runs/<id>/lab/coverage.json`) | `Plan.unfired` (`checks/types.ts`): an id with why it never fires | `content.card-never-fired` |

The parts of the shell these checks read:

- **The map** (`packages/shell/src/page.ts` `MapFacts`, `ATTR.stop`, `ATTR.stopKind`, `ATTR.path`;
  `game.ts` `RunLayer.map`; `hooks/hooks.ts` puts the run layer's map in the run page's facts;
  `gfx/facts.ts` records every stop and path drawn, with its words, box, clip and whether a box scrolls to it). The
  contract page (`gfx/test/page/index.html`) draws a map frame, `contract/map`. The walker read that frame in a
  browser, and the screen plants' v2 base was made again from that read (`plants/screen/base-v2.json.gz`, with
  `BASE_V2_IDS.map`).
- **`ui/RunMap.tsx`** draws a declared map whole by default. It draws every stop with its kind's glyph, word and
  tooltip, and every path. The stops the player can take now are buttons. An art key of the place is drawn under the
  map, so the map can look like a thing of the game's world. A game that draws its map with it holds the golden rule
  by construction.
- **The pictured intro** (`game.ts` `Intro.pages`, `introPages`; `app/store.ts` `openIntro(page)`, `introOn`;
  `app/App.tsx` draws each page's picture over its words; `hooks/hooks.ts` `withIntroPages` records a frame of every
  later page, copied from the game's own intro frame, and the intro's facts carry `page`, `pages`, `picture` and
  `pictured`). An intro of `lines` still draws as one page.

## Proof

- **Tests (red before, green after).** Each check fails its plants and passes its clean case:
  - `checks/screen/test/map-shows-ahead.test.ts` (7) and `intro-pictured.test.ts` (5); the screen registry test lists
    both new checks.
  - `harness/test/` `owner-numbers` (5), `proposal-gate` (5), `content-census` (8: summons, carried, rare pity),
    `wiki-pages` (5), `hard-beatable` (4), `player-text-words` (3), `fire-census` (3).
  - `packages/shell/test/intro.test.ts` (+4) and `run-map.test.tsx` (2).
- **Gates.** Each new gate has a plant that fails it in the registry's own plant run.
- **The walker on a real page.** `node loops/facts.ts --contract` recorded 8 stops and 10 paths, every one shown and
  unclipped, at all five sizes. The walker's own plants showed 22 of 26, the same as at the base (two plants, label cut
  and bar over the cards, are not shown at the base either).

## On the first two games (read only)

| Check | The first game (Her Mark) | The second game (delve) |
|---|---|---|
| `screen.map-shows-ahead` | 1835 pages, no map declared or drawn: nothing asked | 260 pages, no map: nothing asked |
| `screen.intro-pictured` | fails: no frame of an intro (as `screen.intro-read` does today; L109 waits on Y1, and the owner never accepted an intro's absence) | fails: one page of 145 words with no picture, what the owner asked to change (5.24) |
| `content.owner-numbers` | fails on L6 (the card reward of three or four, built as three, with no dated comment and no test); L72-ten is marked and tested. Not an accepted state: he asked for the dated comment (P8); the fix is a comment and a test in `packages/content-noir` | no owner number of its own |
| `balance.proposal-gate` | no change list (no game has reached A6 under the harness): passes, nothing examined | the same |
| `content.summons-census` | lists nothing: after his 5.13 fix, eleven calls of one | lists nothing: Maren and Stowe each call one, with no cap, printed (5.24: a crowd around the last boss is welcome) |
| `wiki.pages` | passes: 360 pages, 12 of 12 of the wiki's own checks | fails: game.json names no wiki (its W1 has not run) |
| `content.rare-pity` | lists nothing (start -500, +100 a common) | lists the pity off (0, 0), as the beast and the scaffold have it |
| `balance.hard-beatable` | no ladder result under the harness: fails by `players.no-result`, as `players.ladder` does | the same (A5 not run) |
| `engine.player-text-words` | 1176 strings, none from the workshop | 222 strings, none (the beast: 37, none) |
| `content.fire-census` | the 2026-12-03 census on disk reads as of other content (8 newer cards and relics): it is stale, and the check says so. A fresh census was started and stopped for the machine's load | no census on disk |

No check fails the first game on something the owner accepted.

## For the checker

**Ledger holders** (`pnpm yard ledger check` lists all of these as "ready to bind"). For each row:
`pnpm yard note --game <id> --bind <row> --held "check:<check>"`

| Rows | Holder |
|---|---|
| LN22 | `check:screen.map-shows-ahead` (its pending then names `check:band:design.map-shows-ahead`: the check is a gate at this id) |
| P8, L72-ten | `check:content.owner-numbers` |
| L6 | `check:content.owner-numbers`, once `packages/content-noir` has a dated comment and a test for the offer of three or four. Bound before that, the gate fails the first game on it |
| L64, L66, L128, P2, P4, P9, and the first game's L70, L115 | `check:balance.proposal-gate` |
| L126, B5.13-summons | `check:content.summons-census` (the readings in `ledger/check.ts` want both held by a census; they are) |
| LN20 | `check:content.iterations-carried-census` |
| L51, L101, L104 | `check:wiki.pages`. L103 could join it, since the build's every-term-linked check runs inside it; its then names `wiki.links` |
| L53, L131 | `check:balance.hard-beatable` |
| L102 | `check:engine.player-text-words` |
| P6 | `check:content.fire-census` |
| B5.14-rarity-boss | `check:content.rare-pity` (loose, so a census) |

`B5.24-intro-pictured`, the row list A writes: bind it with `check:screen.intro-pictured`. In
`harness/checks/screen/intro-pictured.check.ts`, set `rows: ["B5.24-intro-pictured"]`, and in its plants
`intro-text-only` and `intro-stand-in`, set `rows: ["B5.24-intro-pictured"]`. The row was not in rows.json, so the
check holds none until then.

**Lines in list A's files:**

- `stages/A6.md`, `F3.md`, `A7.md`: write each change kept in `run/changes.tsv` with the columns target, cause,
  probe, rung (reference), confirm (the paired-seed difference with its interval, `+3.1 [0.8, 5.4]`), power (up, down,
  none) and effect (eases, hardens). A cut also writes grounds: growth-failed, infinite, or rarity-spread (5.19: a card
  far over its rarity's spread by itself).
- `stages/T7.md` and `G2.md`: a run travelled on a map of branching paths declares the act's map in its run layer
  (`RunLayer.map`) and draws it with `packages/shell/src/ui/RunMap.tsx`, or with its attributes. A picture of the
  place goes under it.
- `stages/T2.draft.md` and `G4`: the intro is two or three pages (`Intro.pages`), each a picture of the game's own with
  a line or two.
- `stages/A3.md` and `A5.md`: run the fire census to `runs/<game>/lab/coverage.json` before the gate. `T4` writes
  `unfired` in the plan for anything that by design never fires.

**Lines in files neither builder owns:**

- `harness/scaffold/content/index.ts:93`: write `rarePity: { start: -500, perCommon: 100 }`, the first game's, so a
  new game starts with the pity on.
- `packages/sim/bin/coverage.ts`: write `contentHash: contentHash(game.content)` in its JSON. The fire census then
  reads a stale file by its hash. Until then it reads one by its ids, which misses a changed effect.
- `packages/wiki/src/manual.ts:155` names the first game's hero (the audit's finding).
- `packages/content-noir`: a dated comment and a test for L6.

## Not built, and what each would read

- **`players.go-line`** (L129). DESIGN 4.4 names the go line `players.go` (`graph.ts` `PLAYER_CHECKS.goLine`;
  `run/state.ts` degrades a run whose player stands short of it). It defines the go line as the reference winning 25%
  on the anchor with every clause of C2, which is Q4b's work, and DESIGN 12 cut C0 as a gate (BC 6). As a band at F2,
  it would read `players.c0`'s replay of people's runs by the reference (who got further, on the same seeds) once there
  are `cert.c0-runs` runs, beside the F2 ladder. The owner's finding on the second game (the shipped players won 0 of
  500 Hard runs while he won 2 of 5) is today printed by `players.c0`, an advisory.
- **`fights.first-turn` as a gate** (5.24: a first hand never without a defence, or the game says why). Its probe
  (`packages/sim/src/fight-asks.ts`, not this unit's) reads one card at a time. A gate needs the probe to read the hand
  whole: the turn's best play against the turn's best play with every answer taken out. It also needs a plan field
  naming each fight whose first-turn hit is meant. Until then it stays an advisory, as its header says.
- **Held already, so not built:**
  - A harder fight marked and paying more: `screen.harder-way` and `fights.harder-pays`.
  - The last boss acting: `fights.boss-acts`.
  - No page with one choice before the game: `screen.harder-way`'s one-way fault and `screen.one-tuning`. The play
    copy's shelf rule was fixed at 4b8f87e2.
- **The join's other pending checks** stay as its "Pending" table names them. These include `screen.run-page-read`
  (a reader of the in-universe run page), `fights.hidden-answered`, `screen.input`, the Z2 balance bands,
  `content.cap-census`, `run.job-bill`, `research.credits` and `story.hook-swept`.

## Finish

All of these were run at the branch's head, with `origin/yard-trunk` merged (the trunk had nothing newer at the end;
HM had not landed):

- `pnpm typecheck`: clean.
- `harness/test`: 343 pass (310 at the base).
- `harness/brief/test`: 74. `checks/story/test`: 50, one skipped as at the base. `checks/screen/test`: 197.
- `harness/test/dryrun`: 29.
- The shell's own tests: 300 (294 at the base).
- `pnpm yard ledger check`: ok.
- `pnpm game --workers 2` passes every step for the first game and the stub but one: the art check's screens test,
  which reads `art-runs/yard-noir/review/b-quiet/img/*.jpg`. In this checkout those files are Git LFS pointers (not
  pulled), as they were before this unit. On the stub, the intake step timed out under load, and run again alone, it
  passed.
