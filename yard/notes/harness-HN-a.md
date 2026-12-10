# HN-A: the ledger and the briefs (2026-12-10)

The owner, 2026-12-10 (BRIEF 5.27, row LN20): "take all of the iterations that I've done on both this and her mark
and use that because ultimately what I want to do is be able to one-shot these roguelikes." The audit
(`notes/hn-audit/LESSONS.md`) found 143 lessons and 53 gaps; list A was this unit's. Branch `yard-hn-a`, merged with
`origin/yard-trunk` at 09a072843.

## 1. The rule, in structure

**A remark about one game is every game's lesson unless its row says why it is that game's alone.**

- **The data.** `LedgerRow.alone` (`harness/ledger/schema.ts`): why a row of one game is that game's and no lesson for
  the next (its theme, its world, its own content or numbers, a verdict on its build). An every-game row has none.
- **The check.** `pnpm yard ledger check` fails a game's row with no reason and an every-game row with one
  (`ledger/check.ts`, `schema.ts scopeFault`). Regression plants in `harness/test/ledger.test.ts` (a game row with no
  reason; a lesson scoped back to the first game; a reason on an every-game row): the first two fail on the base
  `check.ts` and pass now.
- **Intake.** `Remark.everyGame` is gone; `Remark.alone: string | null` replaces it (`intake/types.ts`). The judge must
  give it for every remark (`judge.ts` refuses a reading without it), and its prompt says the default is every game
  and a remark holding a lesson beside the game's fact is two remarks. `rules.ts scopeOf`: every game unless a reason is
  given; philosophy always every game. `forbidden()` refuses a game row with no reason wherever intake or `yard note`
  writes. The one-word change is now `"L53 Four Dollars because <why>"`; `"every game"` drops the reason.
- **`yard note` (`cmd/note.ts`).** A row is every game's unless `--alone "<why>"`. The owner's words a maintainer files
  have no place but an every-game row: `--by maintainer --quote` must give `--mark` and `--held`, `--alone` is refused
  with a quote (his words reach one game alone only through intake), and a maintainer's note that cites the owner with
  no `--quote` is refused ("name the ledger row that holds his words by its id, or give his words with --quote").
  `maintainerRefusal` is tested on LN13's own words (`intake/test/bind.test.ts`). `bindRow` may rebind an every-game
  row and keeps a rebound brief line's stages when none are named (it used to widen them to every stage).
- **DESIGN.** 1.4 step 3, 1.5 ("A remark is every game's unless its row says why not", with where the reason comes
  from and what was set aside: scope by mark, an every-game flag, copies at `yard new`, a parse fault, proving a
  quote's game), the 1.5 fixture table, and 3.8.

## 2. List A, closed (`notes/hn-audit/list-a.mjs`, idempotent; run from `yard/`)

- **Rescoped to every game: 64 of the first game's rows**, their rules and brief lines put in words that fit any game
  where they named the case, the office, a drink, Rest, style B, Bleed or the four dollars (L57, L59, L60, L61, L62,
  L70, L73, L76, L110, L111, L114, L115, L122, L135, B5.13-summons, B5.13-weak-caller, B5.14-villain, B5.14-tease,
  B5.14-tone, B5.14-office, B5.14-optional-list, B5.14-hook, B5.15-shuffle-marks, LN5, L27). Quotes kept.
- **39 rows stay one game's, each with its reason** (18 of the first game's, 16 of the third's, 5 of the second's,
  LN62 from the trunk included). L24 stays the first game's (four days is its number); its lesson is B5.14-office.
- **15 new every-game rows, his words as BRIEF has them** (or the owner-ledger, for P19): B5.27-run-page,
  B5.24-intro-pictured, B5.25-kind, B5.23-act1, B5.19-lone-card, B5.23-hidden, B5.23-undo, B5.26-send-up,
  B1.4-risk-relics, P19, B5.16-own-turn, and for the four missing lessons with no list: B5.22-story-shown,
  B5.19-elite-pay, B5.26-licence, B5.17-hook-swept. BRIEF.md gains 5.27 from `main` (B5.27-run-page's source);
  owner-ledger.md gains P19.
- **Bound.** Brief lines carried to the stages that decide them (carry.json): every new row but B5.24-intro-pictured,
  B5.22-story-shown and B5.16-own-turn; L7, L23, L28, B5.14-rarity-guidelines, B5.15-shuffle-marks, B5.14-office.
  Checks that already name the row: L109 to `screen.intro-read`, L9 to `mechanic.contract`. Defaults that hold it:
  L6 (scaffold offerSize), L50, L8, L107, L31, L117, L144, L85, L99, L90, L94, P7 (head.md), L139 (cast.ts).
  L33, L133, P1 from pending to bound brief lines. The third game's LN19, LN21 and LN23 waited on censuses of one game,
  which the harness never writes (DESIGN 1.5): now brief lines of its own stages.
- **Pending, each with what it waits for.** LN22 and L20 on `check:gate:screen.map-shows-ahead`; B5.24-intro-pictured
  on `check:gate:screen.intro-pictured`; L103 and L54 on `check:gate:wiki.pages`; B5.22-story-shown on the default in
  `harness/stop/story.ts`. Pending brief lines name their later check in the observation (L7 balance.healthy-run-death,
  L23 balance.lopsided-route, L28 content.pays-for-variety, B5.14-rarity-guidelines content.rarity-identity,
  B5.14-office content.services-at-home, B5.19-elite-pay fights.harder-pays, B5.26-licence research.credits,
  B5.17-hook-swept story.hook-swept).
- **Kept from the audit's list as asked, changed on reading:** L5 and L80 stay carried brief lines (T1 T3; T3 A6 F3)
  instead of being bound to their checks: the checks read them at T1, T2 and G2 only, and the mechanic and tuning
  stages decide by them too. P7's line is head.md's Defects line, so it is no longer carried twice.
- **Stage texts.** T2.draft (the run page as a thing of the world; the genre's branching map allowed under its golden
  rule; the intro as two or three pictured screens), T2.judge (the kind the theme names), T1.architect (the genre's
  verbs, run and looks; a sent-up person's or company's marks on the belongs list), T3.draft (hidden intent only with a
  visible answer; B5.16-own-turn by id), T6.synthesis (the asked step and one beyond, L138), A6 (a card strong by
  itself may be trimmed without a growth trial, B5.19-lone-card; an expert's easy Act 1 is no finding, B5.23-act1).
  head.md: an owner's number or worked example built first exactly as given, with a dated comment naming its row
  (P8). No scratch line: HM-A builds each seat's scratch folder (`run/scratch.ts` on `origin/yard-hm-a`).

Ledger at the end: 244 rows (205 every game, 39 one game's with a reason), 98 pending (113 at base), 8 held by prose
alone (10), 227 quotes checked (212), ok.

## 3. Room

Stage texts keep their page: A6 499 words, T2.draft 480, T1.architect 426, T3.draft 303, T6.synthesis 340, T2.judge
181 (the test's limit is 500, unchanged). A rule is said once where it is decided (a stage text or a carried line) and
by its row's id elsewhere. Briefs have no line limit, and no stage's carried lines needed grouping: the longest brief
(F1) is 166 lines. Lines of each stage's first-seat brief for a new game, base → now (owner rows, carried lines,
whole brief):

| Stage | Owner rows | Carried lines | Lines, first seat |
|---|---|---|---|
| T0 | 1 → 1 | 2 → 1 | 94 → 94 |
| T1 | 3 → 3 | 5 → 6 | 114 → 116 |
| T2 | 5 → 13 | 5 → 11 | 118 → 133 |
| T6 | 1 → 3 | 4 → 6 | 119 → 124 |
| T3 | 3 → 3 | 7 → 12 | 114 → 121 |
| T4 | 3 → 4 | 3 → 2 | 106 → 107 |
| T5 | 1 → 1 | 2 → 1 | 107 → 107 |
| T7 | 7 → 11 | 2 → 4 | 121 → 128 |
| A1 | 1 → 1 | 3 → 2 | 121 → 121 |
| A2 | 1 → 1 | 3 → 2 | 116 → 116 |
| A3 | 2 → 3 | 6 → 11 | 125 → 132 |
| A4 | 9 → 17 | 5 → 13 | 129 → 146 |
| A5 | 1 → 2 | 3 → 2 | 120 → 121 |
| A6 | 4 → 5 | 5 → 11 | 134 → 142 |
| A7 | 0 → 0 | 2 → 3 | 119 → 121 |
| G1 | 1 → 3 | 3 → 2 | 124 → 126 |
| G2 | 8 → 10 | 2 → 5 | 128 → 134 |
| G3 | 2 → 6 | 3 → 2 | 132 → 136 |
| G4 | 9 → 13 | 2 → 5 | 121 → 129 |
| G5 | 0 → 1 | 2 → 1 | 114 → 114 |
| W1 | 0 → 0 | 2 → 3 | 125 → 127 |
| J1 | 12 → 18 | 2 → 1 | 141 → 147 |
| F1 | 14 → 30 | 6 → 10 | 145 → 166 |
| F2 | 1 → 2 | 3 → 2 | 118 → 119 |
| F3 | 4 → 5 | 5 → 10 | 125 → 132 |
| F4 | 2 → 2 | 2 → 1 | 118 → 118 |
| F5 | 2 → 2 | 2 → 4 | 118 → 121 |
| F6 | 12 → 16 | 2 → 1 | 138 → 142 |
| F7 | 0 → 0 | 2 → 1 | 120 → 120 |

Against base, a new game's briefs lose only P7 (head.md says it in every brief) and L139 (`brief/cast.ts` casts it; no
seat chooses its model).

## 4. The proof

`harness/brief/test/carried.test.ts` (6 tests, in the brief suite) generates every brief of every stage for a game with
no rows of its own and holds: no row is its own, and every other game's row says why it is that game's; every kept
every-game row a brief line holds is named in each stage it is carried to; every check- or edge-held every-game row at
its stages; no other game's row leaks; a row held by nothing a seat is told names its judge, or the check or default it
waits for; and 25 of the audit's gaps reach the stages that decide them. Two of its tests fail on the base ledger.

The briefs for a scratch new game, every stage and seat: `/Users/discordwell/.paradev/worktrees/HYPERDRAFT/yard-hn-scratch/a/briefs/`
(`counts.tsv`); the base's in `briefs-before/`. Lesson by lesson, where a new game meets each:
`notes/hn-audit/where-met.md` (written by `where-met.ts`, which generates the briefs itself): told 75 (a carried
line, a stage text or head.md names it to the deciding seats), told in prose with its check waiting 13, held in code
29, held as the audit found it 20, waits 5 (L143 on S2, L46 on Q6, L89 on N4b, B5.14-rarity-boss on Y1 and list B's
rare-pity, B5.22-story-shown on the stop default), not yet 1 (seat-scratch-folders: HM-A's scratch folders, not on
the trunk yet).

## 5. The third game

Its stages about to run (story T2 and style T6 again, mechanic T3 next) are now told, beside their stage texts'
changes above (rendered for `beast`, first round, base → now):

- **T2:** B5.27-run-page, B5.25-kind, B5.26-send-up, B5.14-office, B5.14-tone, B5.17-hook-swept, L23,
  B5.14-optional-list, and the story checks' rows now every game's (B5.14-boss-reason, -hook, -optional-pays,
  -outline, -seams, -tease, -villain, L111); its own LN19 and LN21, which waited on censuses no one writes.
- **T6:** B5.27-run-page, B5.25-kind, B5.26-send-up, L61 (the controls touched most in the game's own character),
  L57 and L58; its own LN21 and LN23 (the map of the Site, drawn in-universe).
- **T3:** B1.4-risk-relics, B5.25-kind, B5.14-office, L21, L25, L27, L28.
- Every stage: head.md's P8 line. Gone from all three: P7 (in head.md) and L139 (in cast.ts).

**LN13 and LN14** were the maintainer's late notes carrying the second game's scaling words (BRIEF 5.24) into the
third by hand, with no row. They become nothing to file: B5.24-routes holds his words for every game (philosophy,
kept), read by `mechanic.scales` at T4 and `bold.routes`, `bold.spike-proved` and `bold.one-route` at A3, A6 and F3,
and T3.draft asks every draft for its routes and what each scaler grows with. A new game's T3 meets LN13 in its stage
text and its T4 meets LN14 as B5.24-routes in the brief. Filed today as they were, LN13 is refused ("this note cites the
owner"); LN14 cites no owner and stays a late note of its run.

## For the checker

- **HN-B's checks** (`origin/yard-hn-b`): `screen.map-shows-ahead` names LN22 and holds game rows by `gameRows`; L20 is
  now every game's, so its `rows` should name L20 too. `screen.intro-pictured` has `rows: []`: add
  B5.24-intro-pictured. Then `pnpm yard ledger check` lists LN22, L20, B5.24-intro-pictured (and P8 if
  content.owner-numbers names it) as ready, and each is bound with `pnpm yard note --game <any run> --bind <row> --held
  "check:<id>"` (an every-game row may be rebound from any game's run now). `content.owner-numbers` reads only a
  game's own owner-number rows: L6 is held by the scaffold's offerSize default and L43 by its advisory, so neither is
  read there.
- **Live runs' open asks**: the third game's `LN19-holder`, `LN21-holder`, `LN23-holder` (now brief lines) and
  `LN22-holder` (waits on screen.map-shows-ahead) can be answered in `runs/beast/asks.jsonl`, which this unit does not
  edit.
- **A row written on the trunk after this merge** with a game scope and no `alone` fails `pnpm yard ledger check` and
  `pnpm game`; give it a reason or make it every game's (`list-a.mjs` prints any such row).
- **HM**: DESIGN.md is changed on `origin/yard-hm-a` too (its own sections); this unit changed 1.4, 1.5 and 3.8.
- **The audit's join** (`notes/hn-audit/join.mjs`) is the record of the ledger at 8505dccdf: run on this ledger it stops
  at its census of rows ("rows in no lesson": the 15 new rows and the trunk's LN62). `where-met.ts` is the live view;
  the join is left as the audit wrote it.
- **Rule kept, once broken**: I ran `git reset -q docs/yard/BRIEF.md` once, to unstage a path after `git checkout
  origin/main -- docs/yard/BRIEF.md`. Nothing was lost.

## Runs at the end (from `yard/`, at the pushed head)

| Command | Result |
|---|---|
| `pnpm typecheck` | 31 projects clean |
| `vitest --config harness/test/vitest.config.ts` | 313 passed (310 at base) |
| `vitest --config harness/brief/test/vitest.config.ts` | 80 passed (74 at base; +6 in carried.test.ts) |
| `vitest --config harness/checks/story/test/vitest.config.ts` | 50 passed, 1 skipped |
| `vitest --config harness/intake/test/vitest.config.ts` | 79 passed |
| `vitest --config harness/test/dryrun/vitest.config.ts` | 29 passed |
| `pnpm yard ledger check` | ok: 244 rows, 98 pending, 8 held by prose alone, 227 quotes checked |
| `pnpm game --workers 2 --game four-dollars` | ok in 392.6 s |
| `pnpm game --workers 2 --game stub` | ok in 289.0 s |

The first `pnpm game` on the first game failed its art check on LFS pointers in this worktree (`art-runs/yard-noir/review`
was never pulled here); `git lfs pull --include "art-runs/yard-noir/review/**"` and it passed. The trunk was fetched
again at the end and had nothing new since the merge.
