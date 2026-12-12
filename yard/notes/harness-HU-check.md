# HU check: the independent check of harness unit HU, and its merge (2026-12-11)

The owner (BRIEF 5.27): "ultimately what I want to do is be able to one-shot these roguelikes." This seat built none of
HU-a, HU-b or HU-c. It merged them on `yard-hu-a`, made the changes each left for the checker, fixed the defects it
found (each with a test, red before and green after), and read each of the ten items on the fixture games and on
scratch copies of the live games, read only. The unit's report is `yard/notes/harness-HU.md`. The log, with each theory
written before its run: `yard/notes/hu-check.notes.md`. Scratch: `yard-hu-scratch/check/` (`tools/`, the pages in
`page/`).

## The merge

- `3110890dc` merged `origin/yard-hu-b`, `55ea6539f` merged `origin/yard-hu-c`. `origin/yard-trunk` (`ea07c502e`, the
  second game's G1 round 1 and its run records) was already in both. One conflict each, the ledger's rows: both sides
  added rows after `B5.29-fights-end`. Resolved by a union (every row of one side, the other side's own rows placed
  after the row they follow; scratch `tools/union-rows.mjs`): B's five rows, C's one, A's one. LN138 and LN139 differ
  between A's trunk merge and B's later one; the trunk's later text is kept. No row was bound twice; no other row was
  touched. `pnpm typecheck` clean and `pnpm yard ledger check` ok at the merge.
- PENDING: the final trunk merge.

## What each builder left for the checker, and what was done

| Asked by | What | Done |
|---|---|---|
| A | `screen.truth` held a frame at a step's moment to the step's last numbers (`truthProblems`) | `00eeb5a23` (defect 1 below) |
| A | `launch()` takes the machine's browser slot | `e041216a8`: `openInSlot` in `packages/lock` holds one slot while any browser the process opened is open, gives it back when the last disconnects or fails to start, takes none under a covering job; `launch()` uses it |
| A | WORDS.md's long speech; DESIGN.md 1.3 and 2.4 | `e0f14fac2` |
| A | the shared files (targets, rows, check-files, the stop group) | merged as written |
| B | the text game: a day gone straight on, a junk card's `says` | `2601bfecf`: each said only where the content states it |
| B | the text game: the board's `ahead`, a lead's `harder` mark | not done: neither has a game word yet, and the first game's text must not move; listed under "Not held" |
| B | the shell: `GamePageFacts.ahead`, drawn on the run page | `490fdaaaa` (defect 3 below) |
| B | the shell: `FactsTable.scenes` states an act's closing and opening | not needed in the shell: a game's `FactsTable.scenes` already returns any scene from the observation; the template's pack has one act. A game of several acts states its seams in its own client |
| B | the scaffold: `oneWay: "on"` and a plain lead beside its harder fight | `83f528156` (defect 2 below) |
| B | `screen.words-at-rest-fight` names `content.card-words` | `d2f2511ad`, `words-cause.test.ts` (red before) |
| B, C | the ledger rows | merged as written (`B5.21-one-way-board`, `B5.24-harder-offered`, `B5.21-card-words`, `B5.14-seam-shown`, `B5.29-wins-through`, `B5.29-growth-use`, `B5.4-tip-every-control`; A's `B5.4-stop-page`) |
| C | `yard art check` reads a batch with the kept finals | `6c4e7b70b`, `art-kept.test.ts` |
| C | core lines for asks answered in part (the map's money and relic words, `leaveRelic`, `StatusDef.onOff`, `CaseDef.told`, `ActDef` for a map, a card's amount now, an offer's terms, the forecast's reason, `MapView.hiddenKinds`) | not done: each is a feature of the core, not a defect; B built `HERO`, `EndTurnPayloads.name`, `run.carried` and the cold open among them; the rest are listed as not answered |

## Defects this seat found and fixed

Each with its test, red before and green after (read red by restoring the file's old text, or by construction).

1. **The third game's regate failed `screen.truth` on frames held at a step's moment** (`00eeb5a23`). The task's gap 6
   read it as a stale record; builder A found the record fresh and the cause elsewhere, and I reproduced it on the third
   game's own facts (its graphics lane, read only, the fight frames copied to scratch): the check the gate reads held
   50 of 125 moment pages to the step's last numbers ("the intent of e1 holds 10 and draws 6" on `burst`, the regate's
   own fault) and 0 of 270 pages at rest. HT's T7-moment-truth mend reached the frames pass's own list
   (`gfx/run.ts frameProblems`) and not `truth.check.ts`. Now a moment page is counted and read at the step's end, as
   the frames pass reads it: 0 faults on those 395 pages. Test: `truth.test.ts`.
2. **Every new game would have failed T4's gate first** (`83f528156`). B's `content.board-ways` gates from T4, and the
   scaffold's pack, which `yard new` copies into every new game, failed it: 50 of 80 boards with one way and nothing
   else, its elite never beside a plain fight. My first mend (two pool leads to the cold open's fight) still failed: a
   lead to a case already closed is never dealt (core `leads.ts drawLead`). The pack now states `oneWay: "on"` and deals
   two plain leads, each to a fight of its own: 60 boards, none with one way, the elite beside a plain fight. Test:
   `board-ways.test.ts` (the pack as written passes; as it stood, fails).
3. **No lane could state what lies ahead** (`490fdaaaa`). B's `screen.map-shows-ahead` fails a lead board's run page
   with two ways or more that declares no `ahead` (T7, G2, G4, J1, F1, F6), and the shell had no field to declare it
   in: every game drawn from the template, and the second game, would have failed on a fact no lane could give. The
   shell carries it now (`page.ts AheadFacts`, `GamePageFacts.ahead`, `game.ts RunLayer.ahead`, handed over on the run
   page), and the template's run page draws each day ahead by glyph, day and name. Test: `ahead.test.tsx`; in the
   browser, item 8.
4. **A screen stage would have been held on content only A4 writes** (`6be978629`). B's `screen.seam-unshown` failed
   the screen gates on an act that ends with no scene. That is content, held from T5 by `content.act-seams`; a new game
   meets it there first, but the second game passed T5 before the check existed, and its G2 (graphics, after A1, before
   A4) would have failed on work no graphics lane can do: gap 4's own class. The screen check now names each bare seam
   and `content.act-seams` in its evidence and does not fail on it; the content check's own plant holds the rule.
   (The second game's A1 has since written both its seams: its lane's content passes `content.act-seams`.) Test:
   `scene-shown.test.ts`.
5. **A stop page's first screen named a workshop number** (`51e8cf2ba`). The second game's stop 1, written again from
   its run after G1, put "Promise 34 as worded fails for the cairn road and the mason" fifth on the first screen: the
   plan's own numbering. `PLAIN.ids` now folds an item that names a workshop thing by its number (promise 34, rule 120,
   finding 5, probe 3); a game's own numbered words (Lake Eel 1, day 3, act 2) stay. Test: `first.test.ts`.

Two tests the merge's own changes moved, and why: `fights.test.ts` (the stub's elite now out-pays three plain fights,
not one) and `harder-way.test.ts` (its one-way case takes the pack's new `oneWay` out to read the content's case).

## The ten items

PENDING.

## Suites at the merged head

PENDING.

## Not held

PENDING.
