# T2 r4 p0, confirm: the referee's gate findings, read again

Stage T2 (story, cast and world) of `only-skating`, round 4, seat `confirm`. Lane: gameplay. Paths are from the lane's
root or the run folder. I changed no file in the lane.

**Read:** the referee's report and its result (19 found: 9 of the gate, 5 of tuning, 5 of the owner's), the fixer's
report, and the result as it stands: `yard/games/only-skating/bible/story.ts`, `bible/screens.json`,
`test/story.test.ts`, `docs/yard/only-skating/story/synthesis.md` (3.2, 6.1, 6.2, 6.5, 7.5, 8.1, 8.5, 8.6, 10, 12, 15),
`docs/yard/only-skating/research/names/searched.json`, and `run/asks.jsonl`.

**Ran in the lane:** `test/story.test.ts`, 88 of 88. The other game tests that read the bible (`map`, `acts`, `plan`),
48 of 48. The client's `words`, `looked`, `looked-r2`, `offer` and `rest-seen`, 63 of 63. The stage's gate,
`pnpm yard check --stage T2 --game only-skating`: 16 of 17 pass, and every gate passes. `story.seams` (advisory) fails
on the pack alone, as it did before this round (LN547, T4's). It is no finding of the gate's.

## The nine findings of the gate

| # | The referee's finding | Mended? | Where | The test that holds it (`test/story.test.ts`) |
|---|---|---|---|---|
| 1 | No screen every run sees gives a god's name with its kind (LN624). Worst 2 | Mended | `a1-intro`'s third picture names each god beside its kind's sign: the Carver by spin's, the Scab by grind's, the Kick by flip's, the Catch by Hands'. `a4-rest` has the Catch's blot. The Rest site mark in `bible/screens.json` puts the act's god's name on the blot. Synthesis 6.1, 6.2 and 8.1 say the same. Synthesis 12, to A3, makes "a blessing must show its god's name and sign" a must | "the gods' names ... are written beside their kinds' signs in the intro's third picture, which every run sees"; "... are shown on a blessing wherever the screen list offers one, and on a Rest's blot" |
| 2 | Two screen marks tell a different rule for who speaks at an offer | Mended | `bible/screens.json`, Neow and Rest site: the act's god makes the offer, and a blessing taken is answered by its own god. Neither old phrase is left in the bible, the synthesis or the voice page | "... give one rule for who speaks at an offer, in the screen list as in the strings: the act's god makes it" |
| 3 | `price.later` tells round 3's rule, an Ultimate alone | Mended | The fact now gives Act 1's Ultimate or Hat Trick, and says each act after asks for more (LN611). It keeps "Ultimate". Its "the top of one kind of trick" agrees with 6.5's "four of one kind in a line": four half turns are a 720 (`bible/plan.ts`) | "states the way out at the first home, before she can owe, as Act 1's feats, and that it grows (LN509, LN611)" |
| 4 | `parties.collectors.acts` leaves out Act 4 | Mended | `[1, 2, 3, 4]` in `bible/story.ts` | "the parties ... are listed in every act whose fights draw them" |
| 5 | No dated comment names LN612 | Mended | A dated comment in the bible's header, and one above `a4-free` | "carries a dated comment for each owner's row it builds as given" (LN612 among its ten rows) |
| 6 | The shadow has no end on the secret run (LN578) | Mended | `a4-free`'s first picture: Velvet's shadow shrinks to her own size as the four signs go out. Synthesis 7.5, 8.5 and 12 (to T6) say the same | "gives Velvet's shadow an end on both runs: stood up on the plain one, back to her size on the secret one" |
| 7 | `fight/skate-with` keys a control by its words | Mended | `fight/redeem` in the bible and in synthesis 8.6 and 15. The old key is left only in draft-1, which is a record, and in a test's comment | "keys no string by its own words, but the page's key and End turn" |
| 8 | A test pins a line to the word "landings" | Mended | The test now holds the last line's speaker (the villain) and the picture she says it in (the drop ship, the owner's, LN622). No spoken line is pinned | The same test, rewritten: "ends the secret telling on a kiss with no words and a pilot who does not land" |
| 9 | "4x4" and "8x4" have no searched row; the Lantern Men's row says "not offered" | Mended | `searched.json` has a row for each feat, every source answered, and the Lantern Men's row says they are offered to T3. Ask `T2-names-strings` to the harness is filed for the gate's check that missed it | "the names searched against other works ... hold every feat the screen names"; "... call nothing not offered that the hand-off to the later stages offers" |

I read each test against its mend: each fails without it but 8's, which changed no product. I did not run the
reverts again. The fixer reports running each one.

## Not read here

The referee's five tuning findings (T6, T7, T3 twice, T4) and its five readings for the owner are not of the gate.
They stand as the referee left them.

## Late notes

Read at the start, at each append to my notes and before finishing: 201 rows, LN257 to LN629, unchanged throughout.
Taken, as the rows the nine findings rest on, each by checking its mend: LN358, LN578, LN580, LN592, LN611, LN612,
LN613, LN621, LN622, LN624. Every other row is another stage's, or a T2 row the referee held with no finding of the
gate, which this seat does not judge again.

## Done

- Each of the nine gate findings read against the result as it stands: all nine are mended, each with a test.
- The story's test, the other tests that read the bible, and the stage's gate run in the lane.

## Open

- Nothing from the gate's findings.
- `story.seams` (advisory) still fails on the pack (LN547, T4's).
- Ask `T2-names-strings` (harness) is open. Nothing waits on it.
