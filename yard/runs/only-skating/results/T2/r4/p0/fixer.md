# T2 r4 p0, fixer: the referee's nine findings, mended

Stage T2 (story, cast and world) of `only-skating`, round 4, seat `fixer`. Lane: gameplay. Paths are from the lane's
root or the run folder.

I took the nine findings the referee left for this round (`run/results/T2/r4/p0/referee.md`, "Findings for the fixer").
Its four findings for later stages and its six readings for the owner and T3 are not mine, and I changed none of them.

## Each finding

| # | Finding | What changed, and where | Test (`yard/games/only-skating/test/story.test.ts`) |
|---|---|---|---|
| 1 | No screen every run sees gives a god's name with its kind (LN624) | The intro's third picture (`a1-intro` in `bible/story.ts`) now draws each blot in its kind's sign with the god's name beside it: the Carver by spin's, the Scab by grind's, the Kick by flip's, the Catch by Hands'. The pump room's picture (`a4-rest`) has Act 4's blot, the Catch's. Synthesis 6.1, 6.2 and 8.1 put the act's god's name on every Rest's blot, and the tables in 4, 7.1 and 7.4 match. Synthesis 12 (to A3) now says a blessing must show its god's name and sign wherever it is offered or held. `bible/screens.json` (Neow, Rest site) says the same | "the gods' names are written beside their kinds' signs in the intro's third picture, which every run sees"; "... are shown on a blessing wherever the screen list offers one, and on a Rest's blot" |
| 2 | Two screen marks give a different rule for who speaks at an offer | `bible/screens.json`: Neow and Rest site now say the act's god makes the offer, and a blessing taken is answered by its own god, as the bible's strings and synthesis 6.5 do | "the gods' names give one rule for who speaks at an offer, in the screen list as in the strings: the act's god makes it" |
| 3 | `price.later` gave round 3's rule | The fact now reads: in Act 1 an Ultimate or a Hat Trick of three kinds, and each act after asks for more (LN611). It keeps the word "Ultimate" | "states the way out at the first home, before she can owe, as Act 1's feats, and that it grows (LN509, LN611)": reads the feat names from `feat/...` in the strings |
| 4 | `parties.collectors.acts` left out Act 4 | Now `[1, 2, 3, 4]`, with a comment on why. Nothing outside the test reads `acts` | "the parties are listed in every act whose fights draw them": a party named in a fight's picture must list that fight's act |
| 5 | No dated comment named LN612 | A dated comment in the bible's header, and one above `a4-free` where Scuff says the eight | "carries a dated comment for each owner's row it builds as given": ten rows, LN612 among them |
| 6 | Velvet's shadow had no end on the secret run (LN578) | `a4-free`'s first picture: as the four signs go out, Velvet's shadow shrinks to her own size. Synthesis 7.5, 8.5 and 12 (to T6) say the same | "gives Velvet's shadow an end on both runs: stood up on the plain one, back to her size on the secret one" |
| 7 | `fight/skate-with` keyed a control by its words | Renamed `fight/redeem`, after its role, in the bible and synthesis 8.6 and 15. Nothing reads the path | "keys no string by its own words, but the page's key and End turn" |
| 8 | A test held a line to a word | The secret ending's test now holds the last line's speaker (the villain) and the picture she says it in (the drop ship), not the word "landings" | The same test, rewritten. Nothing in the product changed, so there was no mend to revert against |
| 9 | "4x4" and "8x4" had no searched row, and the Lantern Men's row said "not offered" | Searched both with `yard/tools/research/names.py` (all five sources answered) and recorded what is done with each in `docs/yard/only-skating/research/names/searched.json`. The Lantern Men's row now says they are offered to T3. Synthesis 10 lists both feats. `names.py lint` passes | "the names searched against other works hold every feat the screen names"; "... call nothing not offered that the hand-off to the later stages offers" |

Each test but 8's fails when its mend alone is reverted. I ran each revert, then put the file back. The gate check
`research.names-searched` missed finding 9 because it reads only the `name` and `title` strings of the bible's `story`
export. I filed ask `T2-names-strings` to the harness. Until it is answered, the test above holds the feats.

## The gate and the tests

- `pnpm yard check --stage T2 --game only-skating`: 16 of 17 pass, and every gate passes. `story.seams` (advisory)
  fails on the pack alone, as it did before this round (LN547, T4's). The bible's three seams pass.
- `test/story.test.ts`: 88 of 88 (79 before).
- These other tests read the bible, and all pass: `test/map.test.ts`, `test/acts.test.ts`, `test/plan.test.ts`, and the
  client's `words`, `looked`, `looked-r2`, `offer` and `rest-seen` tests. The game typechecks.

## Choices made without the owner

- **The control's path is `fight/redeem`.** I took the referee's suggestion, since LN622 says the ending redeems her.
  The other options were `fight/secret` and `fight/spare`. To overrule it, change one string.
- **The gods' names are written out in the intro's picture note and the screen marks,** not built from `gods` in code.
  Other notes name people and parties the same way. The test reads the names from `gods`, so renaming a god there
  fails the test until the note changes too.
- **"8x4" also names a deodorant.** The search found two recordings. I know of the deodorant from memory and did not
  search it, so I recorded it as unverified. The game takes nothing of it.

## Done

- All nine findings mended, each with a test or a changed test.
- The searched-names list brought up to date, and an ask filed for the check that missed it.

## Open

- Ask `T2-names-strings` (harness) is open. Nothing waits on it.
- `story.seams` (advisory) fails on the pack, as before (LN547, T4's).
- The referee's later-stage findings (T6, T7, T3, T4) and its six readings are left for those stages and the owner.
