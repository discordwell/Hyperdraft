# T2 r3 p0, revise: the stage's end, and the referee's table

Stage T2 (story, cast and world) of `only-skating`, round 3, a revise round. Lane: gameplay. Written 2026-12-19.
Paths are from the lane's root or the run folder.

Round 2's gate passed its own checks and failed at the stage's end (`run/verdicts/T2.json`, `run.stage-end`,
`loop.failed`). This round mends that, and what the round 2 referee's table left open in the story's own files.
The story stands: hook, title, villain, cast, parties, places, scenes and every line a player reads are unchanged.

## What changed, and why

| File | Change | Why |
|---|---|---|
| `yard/games/only-skating/game.json` | `lanes.gameplay` names `yard/games/only-skating/client/test/looked.test.tsx` | So this stage may bring that one test to the story (below) |
| `yard/games/only-skating/client/test/looked.test.tsx` | The test of the ending holds the picture on a win and a loss, and Wheels's line on a loss only where the bible has one. It no longer asks the bible for a line | It failed the stage's end on the loss line round 2 cut |
| `yard/games/only-skating/bible/story.ts` | A new table, `tips`: the hard fights each tip may point at. Two comments. No line | The referee's table: Act 2's tip could point behind her |
| `yard/games/only-skating/test/story.test.ts` | Two tests of `tips` | The tip's regression tests |
| `docs/yard/only-skating/story/synthesis.md` | A paragraph on round 3; one sentence of `## On one page`; the tips in 7.1, 7.2, 11 and 12; the note to T4 on the seams; the note to T7; the asks; one decision | To agree with the above |

`bible/screens.json`, `bible/owner-words.json`, `hook`, the title and the voice page are unchanged.

## 1. The stage's end

**The fault.** `pnpm game` ran the client's suite at round 2's end. One test failed, alone too:
`client/test/looked.test.tsx`, "draw the ending over the act's place, with Wheels's line on a loss". It expected the
bible to hold `loss/line`. Round 2 cut that line: every draft, all three judges and three cold readers of three would
cut "She got further than most.", and the voice page lists it as a wrong line. The other two red steps of that run
timed out under load and passed alone.

**Why round 2 could not mend it.** The test is in the graphics lane's paths. Round 2 filed ask `T2-client-pins` to
graphics. The graphics lane's next stages need T2 ended first, so the ask could not be answered before this end.

**What I did.** I did not put a line back. A line written so that a check passes is the fault WORDS rule 2 names,
and the client already draws a lost run with no line (`client/views.tsx` reads a missing line as none). I named the
one test file in the manifest's `lanes.gameplay` and changed the test:

- the ending draws its picture on a win and on a loss (the looker's finding it was written for);
- with no `loss/line` in the bible, a lost run shows no caption;
- where a later stage puts a line back, it is shown on a loss and never on a win.

The harness grants a stage a path inside its game's folder that the manifest names at its end
(`yard/harness/run/guard.ts`, `lanesAtEnd`). T7 named bible files for the graphics lane the same way. A probe of the
end's guard on this tree reads all five changed files as inside T2's paths, and the test alone as outside without
the manifest's line.

**The gap behind it** is the harness's, and is filed: ask `T2-client-follows`. A story stage that goes round after
the client is built ends on the client's tests and cannot write them. It is the class the harness already mended for
T4, A1 and A4 (`clientFollows`).

## 2. The referee's table of round 2

Its three findings for the fixer were mended and confirmed in round 2. These are the rows it left "partly", and its
one loose word.

| Row | What it found | This round |
|---|---|---|
| `## On one page` | "Everyone who bought from them pays on screen", and the lord, who buys last, is not shown paying | Now: "Wheels and Velvet, who bought before her, are seen paying: she with her legs, he with the ground." |
| `B5.14-optional-list` | Act 2's tip points at the Huntsman (row 5 at the lowest) from the Field Kitchen (row 7 at the lowest), so he may be behind her | The tip points at whichever of *The Huntsman* and *The Teeming, Grown* (row 9) stands on a later row. With neither ahead it pays a little coin. Act 1's pays coin where the Unbending are not ahead. `tips` in the bible holds it, with two tests |
| `B5.14-seams`, `story.seams` (advisory) | The pack deals an act's first fight straight after its opening | Left to T4, with the cause now in the synthesis: an act's first row is one stop, and the core goes straight on from a page with one way on and nothing else to do (`packages/core/src/run/days.ts`). Act 1 shows its page, since the opening stash stands on it |
| `L111` | 35 ways out and 5 ways in are pictures nothing draws | Left: the referee's reading 2 is the owner's, and the picture waits on ask `T2-close-picture` |
| `L23` | The map cannot show a fight's party and spot; hard fights are thin | Left: ask `T2-party-mark`, and T3's |
| `LN266`, `LN270`, `B5.14-pieces` | The lord's staff; two lines false on some runs | Mended in round 2; their tests pass at this head |

The seams check reads the pack truly, so no ask on its reading is filed.

## 3. Checks run, at this head

| Check | Result |
|---|---|
| `pnpm yard check --stage T2 --game only-skating`, in the lane | 16 of 17 pass, and all five gates. `story.seams` (advisory) fails on the pack's seams, as before |
| The client's suite, as the gameplay loop runs it (`games/only-skating/client/vitest.config.ts`) | 21 files, 207 pass. At round 2's end: 206 of 207 |
| `client/test/looked.test.tsx`, alone | 20 pass |
| The game's tests, `games/only-skating/test/` | 33 files, 562 pass |
| Typecheck: `games/only-skating`, `games/only-skating/client`, `games/only-skating/client/test`, `tsconfig.test.json` | No error |
| The end's path guard, probed on this tree | All five changed files inside T2's paths |

Not run: the whole `pnpm game`, which is the stage's end's.

## 4. Tests

- `yard/games/only-skating/client/test/looked.test.tsx` > the pages between fights > draw the ending over the act's
  place, with Wheels's line on a loss only where the story keeps one. It failed at round 2's head.
- `yard/games/only-skating/test/story.test.ts` > the tips (B5.14-optional-list) > give every spot that pays a tip
  the hard fights of its act it may point at.
- The same file > point each at a hard fight whose own row is later than the spot's, so it is not spent on one behind
  her. On round 2's pointing it reads 5 > 7 for the Field Kitchen and fails; now 9 > 7.

## 5. Asks

| Ask | To | What |
|---|---|---|
| `T2-client-follows` | harness | Filed this round. A story stage that goes round after the client is built cannot write the client's tests its end runs |
| `T2-client-pins` | graphics | Still open. Its first part, the loss line's test, is mended here. Its second part lists what else changed under the client's stand-ins |

Open from before and not taken here: `T7-act-seams`, `T7-story-ids`, `T7-home-order`, `T7-act3-ending`,
`T2-close-picture`, `T2-party-mark`, `T2-tip`, `T2-ending-by-fact`, `T2-lane-art`.

## 6. Late notes

Read at the start, at each append to my notes, and before finishing: 118 rows, LN257 to LN546, unchanged throughout.

| Row | Status | How, or why |
|---|---|---|
| LN257 | not mine | The game was started at T0. |
| LN258 | taken | Stands from round 2. This round changed nothing that holds it, and the story tests and the gate pass at this head: she skates in every fight and picture. |
| LN259 | taken | Stands from round 2. This round changed nothing that holds it, and the story tests and the gate pass at this head: the Levy want her loot and call it booty. |
| LN260 | taken | Stands from round 2. This round changed nothing that holds it, and the story tests and the gate pass at this head: the Greedyguts want to eat her. |
| LN261 | taken | Stands from round 2. This round changed nothing that holds it, and the story tests and the gate pass at this head: Lord Alabaster wants her off every ground he counts as his. |
| LN262 | taken | Stands from round 2. This round changed nothing that holds it, and the story tests and the gate pass at this head: the offer, its refusal and Wheels's 'never ends well' are untouched. |
| LN263 | not mine | The rule is T3's. The story's telling of it stands from round 2, unchanged. |
| LN264 | taken | His line is untouched in `gods/let-off` and `bible/owner-words.json`, and its test passes. |
| LN265 | not mine | A verdict on risk, placed at T1. No change this round turns on it. |
| LN266 | taken | The round adds no name and no design. `research.names-list` and `research.names-searched` pass. |
| LN267 | not mine | T1's. |
| LN268 | taken | No notice added. The test that reads every line for one passes. |
| LN269 | taken | Stands from round 2. This round changed nothing that holds it, and the story tests and the gate pass at this head: the five tropes and their glances are unchanged. |
| LN270 | taken | Stands from round 2. This round changed nothing that holds it, and the story tests and the gate pass at this head: the collector's name and design are unchanged, and the staff test passes. |
| LN271 | not mine | T1's. |
| LN272 | not mine | T1's. |
| LN273 | taken | Stands from round 2. This round changed nothing that holds it, and the story tests and the gate pass at this head: fifteen parties, unchanged. The tip now names a second party's hard fight, and adds none. |
| LN274 | taken | Stands from round 2. This round changed nothing that holds it, and the story tests and the gate pass at this head: every party is a role under the game's own name. |
| LN281 | not mine | T6's. The knights' three pictures stand from round 2, unchanged. |
| LN282 | not mine | T7's. What round 2 carried of it stands, unchanged; the ten string paths still wait on ask T7-story-ids. |
| LN283 | taken | Unchanged. The test of the cart's board and the one drop passes at this head. |
| LN314 | not mine | T7's. |
| LN315 | not mine | T3's. |
| LN316 | not mine | T3's. |
| LN317 | not mine | T3's. |
| LN318 | not mine | T3's. |
| LN319 | not mine | T3's. |
| LN320 | not mine | T3's. |
| LN321 | not mine | T3's. |
| LN322 | not mine | T3's. |
| LN323 | not mine | T3's. |
| LN326 | not mine | T3's. |
| LN324 | not mine | T3's. |
| LN325 | not mine | T3's. |
| LN327 | not mine | T3's. |
| LN329 | not mine | T7's. |
| LN331 | not mine | T7's. |
| LN343 | not mine | T7's. |
| LN344 | not mine | T4's. |
| LN345 | not mine | T4's. |
| LN346 | not mine | T5's. |
| LN347 | not mine | T5's. |
| LN348 | not mine | T5's. |
| LN349 | not mine | T5's. |
| LN350 | not mine | T5's. |
| LN351 | not mine | T5's. |
| LN352 | not mine | T5's. The parties' wants stand from round 2. |
| LN353 | not mine | T5's. |
| LN358 | taken | The round adds no name. `research.names-searched` passes. |
| LN361 | not mine | A1's. |
| LN369 | not mine | T7's. |
| LN372 | not mine | T7's. |
| LN373 | not mine | T5's. |
| LN391 | not mine | A3's. |
| LN392 | not mine | A6's. |
| LN393 | not mine | A1's. |
| LN396 | not mine | A6's. |
| LN397 | not mine | F3's. |
| LN398 | not mine | A6's. |
| LN404 | not mine | T7's. |
| LN406 | not mine | G2's. |
| LN407 | not mine | G1's. |
| LN410 | not mine | J2's. |
| LN492 | not mine | Where builds run: no stage's row. |
| LN493 | not mine | G1's. |
| LN494 | taken | No line was put back or written so that the client's test passes: the loss line stays cut, and the test was brought to the story. The round changes no line a player reads. |
| LN505 | taken | Round 2's rewrite stands. Its test that holds the build's lines out passes, 'She got further than most.' among them. |
| LN506 | taken | Round 2's test of stacked 'and' and of sayings passes at this head. The round adds no line. |
| LN495 | not mine | T4's. |
| LN496 | not mine | T7's. The Combat mark says it, unchanged. |
| LN497 | taken | Stands from round 2. This round changed nothing that holds it, and the story tests and the gate pass at this head: no trick is renamed and no line names a card. |
| LN498 | taken | Stands from round 2. This round changed nothing that holds it, and the story tests and the gate pass at this head: the way out is told as a class. |
| LN499 | not mine | T3's. |
| LN500 | taken | Stands from round 2. This round changed nothing that holds it, and the story tests and the gate pass at this head: no line or mark speaks of a bail that loses the line. |
| LN507 | not mine | T3's. |
| LN501 | taken | Stands from round 2. This round changed nothing that holds it, and the story tests and the gate pass at this head: riding on keeps the line, in 6.8 and the marks. |
| LN502 | taken | Stands from round 2. This round changed nothing that holds it, and the story tests and the gate pass at this head: nothing in the story makes a ride a penalty. |
| LN503 | not mine | T7's: the gesture is the client's. |
| LN508 | not mine | T7's. |
| LN504 | not mine | A3's tuning. No line names the 540 or any card. |
| LN509 | taken | Stands from round 2. This round changed nothing that holds it, and the story tests and the gate pass at this head: Ultimate is in the marks and the facts. |
| LN510 | not mine | T3's. |
| LN511 | not mine | T3's. |
| LN512 | not mine | T3's. |
| LN514 | not mine | T3's. |
| LN513 | not mine | T3's. The story names no card and no kind's benefit. |
| LN515 | not mine | T3's. |
| LN516 | not mine | The hosted ask: no stage's row. |
| LN517 | not mine | The session's Codex: no stage's row. |
| LN518 | taken | Stands from round 2. This round changed nothing that holds it, and the story tests and the gate pass at this head: the places' ground and light are unchanged. |
| LN519 | taken | Stands from round 2. This round changed nothing that holds it, and the story tests and the gate pass at this head: the glances are unchanged. |
| LN520 | taken | The round puts nothing in a hand. The test of brooms, cloths, mops, forks and shovels passes. |
| LN524 | taken | Stands from round 2. This round changed nothing that holds it, and the story tests and the gate pass at this head: the Attendants hold staves with a lit blade, and their lord none. |
| LN521 | taken | Stands from round 2. This round changed nothing that holds it, and the story tests and the gate pass at this head: each kind's build is left to T3. |
| LN522 | taken | Stands from round 2. This round changed nothing that holds it, and the story tests and the gate pass at this head: the 720 is told as one Ultimate of several. |
| LN523 | taken | Stands from round 2. This round changed nothing that holds it, and the story tests and the gate pass at this head: round 2's three tests of the class pass, and none pins Velvet's wording. |
| LN525 | taken | Stands from round 2. This round changed nothing that holds it, and the story tests and the gate pass at this head: the facts and hand-offs tell a class. |
| LN526 | not mine | T6's. |
| LN527 | not mine | T7's. It bears on the pictures nothing draws (ask T2-close-picture). |
| LN528 | not mine | T7's. |
| LN529 | not mine | T3's. |
| LN531 | not mine | T3's. |
| LN530 | not mine | T3's. |
| LN532 | not mine | T3's. |
| LN533 | taken | Stands from round 2. This round changed nothing that holds it, and the story tests and the gate pass at this head: read as one rule with LN498, LN509, LN521 and LN522. |
| LN534 | taken | `hook` is untouched and says one thing. |
| LN543 | taken | The quoted hook is in no file a player reads. Unchanged. |
| LN535 | taken | `hook` in `game.json` is his sentence to the letter, untouched. Its test passes. |
| LN536 | not mine | T7's. |
| LN537 | not mine | T7's. |
| LN538 | not mine | T3's. |
| LN539 | not mine | T7's. |
| LN540 | not mine | T3's. |
| LN541 | not mine | T1's. |
| LN542 | not mine | T3's. |
| LN544 | not mine | T3's. |
| LN545 | not mine | T3's. The story's sentence on the opening choice follows the pack's count by test, unchanged this round. |
| LN546 | not mine | T3's. |

## 7. Decisions

- **The client's test follows the story, and the bible gets no line for the test.** Alternative: write a loss line
  so the test passes, or leave the end red and wait for the graphics lane. Evidence: WORDS rule 2; three cold readers
  of three would cut the old line; the graphics lane's next stage needs this one ended; the harness grants a path the
  manifest names inside the game's folder. To overrule: take the path out of `lanes.gameplay` in `game.json`, put
  the test's old three lines back, and add `loss/line` to the bible's strings.
- **A tip points at whichever hard fight is still ahead of her, or pays coin.** Alternative: keep one fight a tip
  and pay coin whenever it is behind her, or move the Field Kitchen to an earlier row. Evidence: the referee's own
  fix; moving a row changes the pack's map. To overrule: `tips` in `bible/story.ts`.
- **The seam is left to T4.** Alternative: change the map's first row in this stage. Evidence: the map is the
  mechanic's and the pack's, both go round next, and the check is advisory. To overrule: take it at T4 from the
  synthesis's note.

## Done and open

**Done.** The fault that failed the stage's end is mended, and the client's suite passes in the lane. One sentence
of the one page is true again. The tips have a fight ahead or pay coin, held by two tests. The seam's cause is
written for T4. One ask is filed to the harness.

**Open.**

- Acts 2 and 3 open in their first fight, with no page between (`story.seams`, advisory; ask `T7-act-seams`). T4's.
- 35 ways out and 5 ways in are pictures nothing draws (ask `T2-close-picture`).
- Ten string paths and one party key carry a cast word (ask `T7-story-ids`).
- The ending's two tellings, the party marks and the tip wait on the harness (asks `T2-ending-by-fact`,
  `T2-party-mark`, `T2-tip`).
- The cold read has not read these lines. It reads them at T7.
