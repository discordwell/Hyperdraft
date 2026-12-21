# T2 r5 p0, revise: Acts 2 and 3 open on their page

Stage T2 (story, cast and world) of `only-skating`, round 5 (a revise round), seat `revise`. Lane: gameplay. Paths are
from the lane's root or the run folder.

## Why this round

Round 4's gate passed. Its one finding left standing was `story.seams` (advisory): on the pack, Acts 2 and 3 dealt
their first fight with no page before it. Round 4 left it for a later stage. This round takes it.

The story was already right. Its seams put the zine's page between an act's opening and its first fight (synthesis
8.2, 8.3; `seams` in the bible). The pack did not play it that way. So the story's lines, names, scenes and strings
are unchanged, and the pack is brought to the story.

## The finding is two things

1. **A fault a player meets.** Row 1 of the pack's page was one stop in every act. Core goes straight on from a page
   with one way on. So after a boss the run played the closing, the heal, the act card and the opening, and then
   started a fight. Mended this round.
2. **A fault in what the check can read.** `story.seams` gives a pack's seam a safe place only when the harness hands
   it one, and the harness hands it none. So the check lists the same entries whatever the pack shows. It is the
   harness's to mend: ask `T2-seams-safe`.

## What changed

| File | Change |
|---|---|
| `yard/packages/core/src/content.ts` | `MapRules.opens`, a new optional rule. With `"fork"`, the first row of an act after the first holds one stop for each of the act's cold opens |
| `yard/packages/core/src/run/map.ts` | `stopsThrough` counts that row's stops; the map's maker and `mapFaults` read it |
| `yard/games/only-skating/content/map.ts` | `opens: "fork"`, and the header says what row 0 now is |
| `docs/yard/only-skating/story/synthesis.md` | Header, 6.3, the first-fights line of 7.2 and 7.3, two rows of 11, 12, the asks table, 15 and 16 |
| `yard/packages/core/test/run/map-opens-fork.test.ts` | New: 7 tests of the rule on the map's fixture |
| `yard/games/only-skating/test/map.test.ts` | One test rewritten for Act 1, one new for Acts 2 and 3 |
| `yard/games/only-skating/test/pack.test.ts` | New: both seams played from the boss's last reward |
| `yard/games/only-skating/client/test/looked.test.tsx` | New: the client draws the page before any stop is taken |

The bible, the voice page, the screen list, the searched names and `game.json` are unchanged. `## On one page` is
still true. No name was added, so none was searched.

## What a player now sees

- **Acts 2 and 3:** the boss falls, the rewards, the closing, the heal, the act card, the opening, then the zine's
  page. Both of the act's first fights are stops of row 1. The fight starts when the player sets out for one.
- **Act 1:** as played. The intro and the call lead into the run's first fight, one of three.

The rule is off unless a game turns it on, so no other game's maps change.

## Evidence

- **Maps over 300 seeds, the trunk against the lane.** Act 1's maps are the same on every seed. Acts 2 and 3 hold two
  stops on row 1 on every seed: both first fights, neither twice, and no map fault.
- **The text game at each seam** prints the page with two ways on: "go to 1a (Fight)" and "go to 1b (Fight)".
- **Each new test fails with its fix off.** I switched the rule off in core, then took `opens` out of the pack, and
  put both back.
- **The fast tier, whole:** 517 files, 7,912 tests pass. I ran it once because core changed.
- **The client's suite:** 21 files, 208 tests pass. **The harness's tests:** 109 files, 745 pass. **The story check's
  tests:** 56 pass.
- `tsc` passes on core, sim, protocol, lint, the shell, the client package, the harness, the game, its tests, its
  client and the client's tests.

## The gate

`pnpm yard check --stage T2 --game only-skating`: 16 of 17 pass, and every gate passes.

`story.seams` (advisory) lists the same six entries, all on the pack: two seams with no safe place and four first
fights read as forced. The bible's three seams pass. The pack now shows the page, and the check cannot see it.
`yard/packages/lint/src/story/content.ts` takes a seam's safe step from `ContentExtras.safe`.
`yard/harness/checks/story/run.ts` builds those extras and passes no `safe`. Both files are the harness's.

## Ask

| Ask | To | What |
|---|---|---|
| `T2-seams-safe` | harness | `story.seams` should give a pack's seam its safe step where the pack shows a place to choose from before the act's first fight, or read the place from the bible's seam |

Beast's ask `A4-seams-safe` names the same fault.

## Tests

- `yard/packages/core/test/run/map-opens-fork.test.ts`: "holds each of a later act's cold opens as a stop of its first
  row, none twice, and keeps every promise"; "shows the page as the next act starts: the board, with a way to each
  first fight, and the fight starts when one is taken"; and five more on the rule's edges and on a game without it.
- `yard/games/only-skating/test/map.test.ts`: "opens Acts 2 and 3 on a fork of the act's first fights, each a stop of
  row 0 and none twice (story 6.3, 8.2, 8.3)". It also holds the bible's seams to opening, safe place, case.
- `yard/games/only-skating/test/pack.test.ts`: "comes out of each seam on the next act's page, healed, with each of
  the act's first fights a way on, and fights only once one is taken".
- `yard/games/only-skating/client/test/looked.test.tsx`: "draw the page of Acts 2 and 3 as the act starts, with both
  first fights open and Scuff on no stop yet".

## Choices made without the owner

- **Act 1 keeps its one first fight after the call.** The other way is a fork in every act, as the reference game's
  map has. The fault is a forced fight after a boss, which Act 1 cannot have, and the owner liked Act 1's opening as
  played (LN578). Act 1's maps are unchanged on every seed. To overrule: one line of `stopsThrough` forks the first
  act too.
- **The rule went into core, off by default.** The other way was to drop the one-stop row in the pack alone. A row's
  width is one range for the whole map, so row 1 would then hold three or four stops on some seeds and repeat a first
  fight. Beast and delve open their later acts the same way and can turn the rule on with one line.
- **The pack was mended here, not left for T4.** The page between an act's opening and its first fight is the
  story's own seam, and the pack's map is in this lane.

## Late notes

Read whole at the start, at each append to my notes and before finishing: 201 rows, LN257 to LN629, unchanged
throughout. LN547 is taken by the build above. The rows placed at T2 are held as round 4 left them: this round
changed no line, name, scene or string, and `test/story.test.ts` (88 tests) and the gate still pass. Every other row
is another stage's. My result lists each.

## Done

- Acts 2 and 3 open on the zine's page in the pack, as the story writes it, with tests in core, the pack and the
  client.
- The story document says what is built and no longer hands the fork to T4.
- An ask to the harness is filed for the check's reading.

## Open

- `story.seams` (advisory) lists six entries on the pack until ask `T2-seams-safe` is answered.
- No cold reader has read round 4's new lines. This round wrote none.
- The players' measures of Acts 2 and 3 were made on maps with one first stop. They are measured again when T5 goes
  round.
