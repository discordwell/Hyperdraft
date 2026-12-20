# T4 r4 p0 unit-15-docs: the mechanic's page

Unit `docs` of the architect's plan (`run/results/T4/r4/p0/architect.md`). One path, in the gameplay lane:
`docs/yard/only-skating/mechanic/synthesis.md`. Nothing is committed.

## What changed on the page

| Where | Change | Row |
|---|---|---|
| Section 1 | "here the power comes first and a feat lets the debt go" is now "here every blessing she takes is a debt, and a feat lets the debt go", which holds in both arms | LN653 |
| 2.10, section 3's Q5 row, 11.2's promise 32, section 12's row 30 to 32 | *Skate with her* by arm: the session arm lists it in place of the landing that would put Velvet to 1; the codex arm lists it while she stands at 1. The words are `yard/games/only-skating/bible/plan.ts`'s | LN649 |
| 2.12 | The Teeming eat the spot by a move their intent shows, as `yard/games/only-skating/mechanics/line/foes.ts` and `yard/games/only-skating/content/act2.ts` build it, not "after two turns" | LN651 |
| Section 3, after the table | The codex line ends when its queue is spent: "five hands at most" is the queue's size, fifteen symbol cards dealt face up, three to a hand. No rule reads a hand's number | LN651 |
| 6.3, 5.2, 11.7, 18 | The ten fixes that raised a number alone now change a cost, a symbol or a clause, as `yard/games/only-skating/mechanics/line/cards.ts` has them. Scout's fix looks at two cards before it draws. Death Grip is Handplant, Grinder's Due is Darkslide, and the four added readers' fixes are listed | LN650 |
| 11.2 | Promises 7, 19 and 24 now use the plan's words: an empty turn closes in, and 19 and 24 name LN263 and LN262. A line says the promises are the plan's words | LN652, LN262, LN263 |
| 9.1 to 9.3 | Match the built events. The line emits `landed` and `ultimate` and no `feat` event, and the debt works out the feats from the bar. The session arm's Bailiffs come in at `init`, before the first intents | architect's contract; unit debt-fight |
| Section 12 | Each promise's example is a test in `yard/games/only-skating/test/` titled `promise N: ...`, not a file in `examples/` | `engine.promise-examples` |
| Section 16 | A row for LN649 to LN653 | |
| Section 20 (new) | What T4 built, what the build changed or settled, and what waits on which ask. It points to `yard/games/only-skating/mechanics/debt/weigh.ts` for the weighing's rule (LN345) | LN345 |

The page's header says that T4 round 4 brought the page in line with the build.

## Carried and dropped

Everything else on the page is carried as T3 round 5 wrote it. That includes section 19, T3's own done and open list,
which section 20 updates. Nothing was dropped.

## Checks

No test and no T4 check reads this page. `yard/games/only-skating/test/story.test.ts` reads the story's synthesis.
`research.names-list` reads the bible, the pack, the wiki and the client.

I ran the gate once in the lane, while the other units were still building. Its log is in my scratch folder. Six
checks pass: `content.board-ways`, `content.card-words`, `content.map-made`, `mechanic.contract`, `mechanic.scales`
and `mechanic.scales-said`. `engine.promise-examples` fails because promise 3 and five others have no test yet. Those
tests belong to other units, and promise 3 is unit line-view's. The advisory `page.look-alike` fails on the pair unit
line-words names, Sign Here beside Scout. Neither failure is on this page.

## Done

- The four items of my unit (LN649 to LN653 on the page) and the note of what T4 built.
- The page agrees word for word with the 53 promises in `yard/games/only-skating/bible/plan.ts`. It agrees with the
  fixes and names in `yard/games/only-skating/mechanics/line/cards.ts`.

## Open

1. The codex line's end is a reading: the queue running out, not the fifth hand. It holds only while L75's check is
   told rather than built. If that check reads a capped queue as a count, the cap goes: the queue holds every symbol
   card, and promise 50 and `mech.debt.codex.hands` drop "five hands at most". This waits on ask `T3-judge-line`.
2. Section 20 records the units' build as it stood at my last read: Handplant and Darkslide (unit pool), the Bailiffs
   at `init` (unit debt-fight), and Velvet leaving as the Receiver comes in (unit line-ride). If the integrator
   changes any of these, the page changes with it.

## Late notes

230 rows, LN257 to LN658, unchanged at my last read. Taken on the page: LN649, LN650, LN651, LN652, LN653, and LN345
(the page points to the rule). Each other row is `not mine`: placed at another stage, or at T4 for another unit, or
an owner's direction to the session.
