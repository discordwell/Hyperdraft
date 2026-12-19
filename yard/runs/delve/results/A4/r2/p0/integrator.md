# A4 round 2, the integrator: the acts joined, the reminder words read against the engine

The three authors' units are joined in the lane, every card's and keepsake's reminder words were read against what the
engine does, eight mismatches were mended at their causes with a test each, the art handoff was written again, and the
whole-game loop, the whole runs and the gate were run on the joined tree. What is open is at the end.

## What was carried, and what was dropped

All three units are carried whole. Nothing was dropped.

- **author-act-one** (the light, LN442, LN444, LN459; the starters of Cracks, LN452, LN453, LN460). Its last three
  files were uncommitted at the start and are its checkpoint `a064b6187`: Wren's plate passes the lights lit
  (`yard/games/delve/client/fight.tsx`), the players' record reads the one test of a light (`players/record.ts`
  `holdsLight` by `isLight`), and the view fixture in `test/probes-r9.test.ts`. rules.json was synced again after the
  join (`node games/delve/bible/sync-rules.ts --check`: in step).
- **author-act-two** (the smith's road with no "worked", LN449, LN445, LN450, LN451, LN456; the late offers, LN439,
  LN440, LN461), from its checkpoints as they stand.
- **author-act-three** (the preview that is the fight, LN446, LN457; the later fires, LN447, LN458), from its
  checkpoints as they stand.

One test of the joined tree failed at the join: `test/room-waves.test.ts`'s planted break (A4 r1's, mine). Since the
late offers and Temper's count of every edge, the strongest rung ends the Crawlers on its seed in 7 turns with or
without the pack's `roomWaves`, so the whole-run break no longer catches anything (author-act-two's open item 6). The
break is now read where the word acts: on delve's own Crawlers, the leaf prices the wave the cleared room brings as
its foes in the room with `roomWaves`, and at nothing without it (checkpoint `308fe56d1`). The first test, the
strongest rung's Crawlers on run seed 1000773 Hard ending before the cap, is kept.

## The reminder words against the engine (LN443, LN448)

How it was read: every card face at stone and at tier 3 and every keepsake's words, dumped from the pack, and each
read against the real turn end through act-three's `preview` (`mechanics/course/forecast.ts`, the function the fight
and the preview share): each card alone and in context (things standing, statuses, ore, lights), and the keepsakes
through their points (`test/pool/keepsakes.test.ts` and `test/noise.test.ts` name every one of the 48). The keyword
tooltips, the hovers of things beside the course, the scale chips and the counts' sentences were read too.

**Mismatches mended: 8.** Each has a test that fails without its mend (checked by putting the old file back).

| # | Words | What the engine does | Mended at | Test |
|---|---|---|---|---|
| 1 | Pen Them In: "for each wall standing on the course" | Raise the Fold wears "Wall 10" and was not counted (the wall count read only cards that feed `wall`) | `mechanics/course/ops/counts.ts` `isWall`: a thing with a wall's health is a wall to every count of walls. The Fold's own count stays "other walls" (`standing.ts` `foldCounted`), so its steps are unchanged | `test/pool/mason.test.ts`: the Fold and two walls give every foe 3 Blinded; the Fold's step with 0, 1 or 2 Folds is unchanged |
| 2 | The Fold's count chip: "N drystone walls stand"; "With one wall standing" when none stood | It counts every other wall, Turf Walls and Ramparts too | `client/table.tsx` `scaleWords`: "N other walls stand", "No other wall stands" | `client/test/words.test.tsx` |
| 3 | Keyword edge: "A card that hits, like a Pick" | Fourteen cards hit and are no edge; an edge is the card whose words open with "Edge" | `client/index.tsx`: "A card whose words open with Edge ... Not every card that hits is an edge." | `client/test/words.test.tsx`, read against the pool's data |
| 4 | Keyword Cairn: "every card to its right gains a tier" | Waymark, Standing Stone, Guide Stone and Heaped Cairn count as a Cairn and lift nothing to their right | `client/index.tsx`: what a Cairn is to the cards that count it; the lift stays on the Cairn's own face | `client/test/words.test.tsx` |
| 5 | Keyword lit (LN376) | On the meadow a foe in the dark hides its next move and its hits get past Guard, though not walls (rule light.fell) | `client/index.tsx`, built from the tuning's `fellDark` | `client/test/words.test.tsx` |
| 6 | Rings of Felt: "cards make no noise as they fire" | No ring is heard in such a Work, a keepsake's (Double Hook's, Pick Strap's loose ore) as well as a card's | `mechanics/noise/keepsakes.ts`: "nothing rings: no card and no keepsake makes noise" | `test/noise.test.ts` |
| 7 | Sacking Cloth: "Noise your cards make as they fire" | Every ring's noise stays in its fight, a keepsake's too | `mechanics/noise/keepsakes.ts` | `test/noise.test.ts` |
| 8 | The Cairns' count: "Every Cairn I build ... lifts the cards to its right" | As 4; and the Cairns give Guard most of all in play (Standing Stone, Stand Behind the Stones) | `mechanics/course/counts.ts`: the sentence and its claims | `test/pool/cairn.test.ts` |

Beside these, the count of ore beyond the seam's own said only that Burst the Vein hits, where play shows it felling
foes most: its sentence and claims now say so (`test/pool/lode.test.ts`). That one was short, not false, so it is not
in the eight.

What reads true, by probe: every starter; every card of the five roads at stone and tier 3, Drive Home's 1, 2, 4, 7,
11 hits, Landslide's falls, Temper's flat 2 an edge, Light the Room at two lights, Struck Lode's growth and loose ore,
the walls' health and mends, Topple's exception, Moonstone's two lights, Mirror Stone's doubling; the three new
Cracks starters; the seam's reach. **The census is held by a test**: `test/reminder-words.test.ts` reads every
sentence in the pool that names whom a card hits and for how much against `preview`, the card laid alone at stone
and two tiers up (Pick, Mattock, Sledge, Chisel, Hammer, Crowbar, Keld's Heirloom, Cave-In and the rest): all agree.

Ask `A3-keyword-words` (the four keyword lines) is answered: the client is in the gameplay lane, and lines 1, 2 and 4
are the mends above; line 3 ("worked") went with the word.

## The art handoff

Written again from the joined pack (`pnpm art:handoff --game delve`, out to `run/`): `run/art-handoff.md` and
`run/art-handoff.json`. Its change list since the handoff of 2026-12-18: **added** `card.delve_drillline`,
`card.delve_freezethaw`, `card.delve_scoring`; dropped none; renamed none; words changed none; finals gained or lost
none. 388 keys, 119 with a final.

## The run policy (LN166): fitted, not installed

`pnpm sim:fit` ran on the joined pool (20 runs of dev[5000..5020), census 20, 3 workers, the current table as its
start). Under a machine load of 7 to 8 it slowed to about one label a minute and stood at 518 of 599 labels after
95 minutes. I fitted the table on its 478 saved labels with the tool's own `fitWeights` and defaults, as A3 r2 did.
Held out (every fifth seed, 110 decisions) the fitted table loses **19.8 health an act against the start table's
16.7** (cards 21.7 against 20.3, board days 19.3 against 10.1, fences 14.4 against 14.7). It is worse, so it is not
installed: `games/delve/players/run-policy.json` stays A3 r2's, and the fit is stopped. The three new cards have no
fitted weight. The labels say Drill the Line is worth taking (+17.7 health an act over skipping, 10 offers, SE 4.5)
and Scoring Iron likely so (+8.0, SE 5.2); Freeze and Thaw was offered too seldom to read.

## Checks

CHECKS_SECTION

## Done, and open

OPEN_SECTION
