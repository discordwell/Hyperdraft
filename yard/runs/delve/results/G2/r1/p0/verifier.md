# G2 r1 p0: verifier

Stage G2 (screens on fixtures) of `delve`, round 1. I checked the graphics lane `yard-trunk-lanes/words`, branch
`yard/delve/G2`, at **b63498bef**, with a clean tree before and after. I changed no code. My breaks ran on a copy of
the lane in my scratch folder (`yard-trunk-lanes/delve/scratch/G2/r1/p0/verifier/repo`). Paths below are from the
lane's `yard/games/delve/` unless they start with `run/` or `yard/`.

**Verdict.** The round builds what the screen list asks, and the gate's one red check is the base's:

- the client's suite is green on my copy: 20 files, 498 pass, 1 expected fail;
- the gate passes 20 of 21 at the head. `screen.clipping` blocks on three faces at 2560 by 1440, each 1.33 px past
  its box. The base had all three (the architect's `gate-baseline.log`). They wait on ask G2-fit-subpixel;
- every line marked `ours` or `changed` has its frames, or waits whole on a filed ask (`parity.ts`).

I made 42 deliberate breaks. The tests caught 34. Of the 8 that passed, one changes nothing a player sees (M21) and
one cannot be reached on this map (M30). The other 6 are findings 3 to 6.

One new defect is on a page a player will see once the pool pieces land: a narrator's line is drawn as Wren's
(finding 1).

## What I ran

| What | Where | Result |
|---|---|---|
| The client's suite (`vitest --config games/delve/client/vitest.config.ts`) | copy | 498 pass, 1 expected fail. A first run failed 2 tests in `look.test.tsx` because I had linked the art run instead of copying it. With the finals copied, `look.test.tsx` passes 39 of 39 |
| The gate's verdicts (`scratch/checks/delve/verdicts/G2.json`, stamp `b63498befb08`) | integrator's run | 20 of 21 pass; `screen.clipping` fails |
| 8 of the gate's checks again (`pnpm yard check --check <id> --game delve --runs <my scratch>`) | lane, read only | `screen.clipping` fails on the same 3 faults. `screen.dress`, `screen.scene-shown`, `screen.map-shows-ahead`, `screen.harder-way`, `screen.tip-every-control`, `parity.screen-list` and `screen.words-at-rest-fight` pass |
| The input loop at the head (`integrator/input-4.log`) | read | 34 pass, 6 fail: `fill.spec` and 5 sizes of `names.spec`, all on the shell's card fit (asks G2-fit-input, G2-fit-subpixel). `play`, `start`, `rest` and `resize` pass |
| Frames by eye, at 1440 by 900 and at 1024 by 768 where shot | `packages/shell/gfx/out/delve/shots` | Findings 1, 2 and 7 |
| Deliberate breaks | `mutate.py` with `muts.json` and `muts2.json`; results in `mut-results.jsonl`, `mut-results2.jsonl`, logs in `mut-logs/` | Below |

I did not run the whole gate, `pnpm gfx` or `pnpm gfx:input` again. The gate's verdicts and the shots are stamped
with this head, and the lane has not moved since.

## Breaks the tests must catch

Each break changed one string in one file of this round's diff and ran the tests that own that code. The file was
then put back. The lane was never touched.

**Caught (34):**

- **The peek:** the metal frame dropped; the controls in the way ignored; the next tier read as the same tier; a step
  that leaves the peek open; Escape that lets go of the pick first.
- **The fight:** a refusal left as a clause; the hero's and a foe's plate tips; the speaker's name back inside the
  caption; no card's tooltip naming the peek; a pool piece's fight opening with no name; Names on not cut by mark.
- **The hints:** never done; shown in every fight.
- **The pages:** the map drawn as a climb; the trader's row wrapped by the window; a short raise with no "you need"
  line, or drawn as if in reach; the lost ending with no fight named; a won run skipping its summary; the find's
  Skip removed; the key's ledge removed; words under the ending's pictures.
- **The bar and the drawer:** the deepest row off by one; no "+N" fold; the keepers shown before the last act;
  counts the observation lacks drawn as 0; gold with no use said.
- **Frames, fixtures and look:** the seam not stated in the facts; a step dropping the fixture; the fixture added
  under the tuning; the skin's `card.frame`; keepsake stand-ins picked by hash; the intro's first screen too long.

**Passed (8):**

| Break | File | What it does | Reading |
|---|---|---|---|
| M03 | `client/peek.tsx` | Escape no longer stops at the peek, so a drawer behind it closes too | Finding 3 |
| M05 | `client/peek.tsx` | A press elsewhere no longer closes the peek | Finding 3 |
| M06 | `client/peek.tsx` | A card under an open drawer draws its peek over the drawer | Finding 3 |
| M19 | `client/views.tsx` | A reward card's peek shows nothing (`upgrade` emptied) | Finding 4 |
| M24 | `client/slice.tsx` | A reload forgets the hints done | Finding 5 |
| M31 | `client/grid.tsx` | Wren's mark on the map has an empty tooltip line | Finding 6 |
| M21 | `client/fight.tsx` | A hand card's peek asks for the side, not above | No finding. `peekAt` rejects both sides over the next card and lands above anyway |
| M30 | `client/grid.tsx` | A harder way on the rest's ways-on loses its mark and pay | Not reachable. A rest sits only at row 2 or 5 (`content/map.ts`), so its one way on is the middle fight or the boss. `screen.harder-way` would read it if the map changed |

## Findings for a fixer

1. **A narrator's line is drawn as Wren's (worst 2).** On `piece-opening` (shots at 1440 by 900) the Event screen
   reads "WREN" on the tab over "Your pick breaks into a cave, and a bear wakes up." The story writes that line for
   the narrator (`bible/story.ts`: `n(...)`, `by: "narrator"`). `client/fixtures.ts` `withPiece` gives it
   `who: HERO`, and `client/fight.tsx` `StageLine` always draws a tab. Every pool piece's line is a narrator's, so
   each will read as Wren speaking about "your pick" once A4 writes them. The frame is also the composed screen
   `meadow-piece` (`art/screens.ts`). The client already draws a narrated panel line with no speaker
   (`slice.tsx` `pictureOf`). Mend: draw the hero's stage line as narration, with no tab. Or ask the harness for
   a narrated `Line` on `CaseDef.opening`. Add a test that the piece's caption has no tab.
2. **The find's page names three cards it does not show (worst 1).** On `cache` the heading reads "Bench: a Cairn, a
   Drystone Wall or a Hone." over one keepsake and a Skip. The bench's cards come on the next page. A heading that
   names things the page does not hold breaks WORDS.md (LN34) and L60. Give the find its own heading, or none, while
   the keepsake is offered.
3. **The peek's browser behaviour is untested (worst 1).** Breaks M03, M05 and M06 pass `peek.test.tsx` and
   `bar.test.tsx`. Unit 4's report claims all three: Escape closes the peek before its drawer; a press elsewhere
   closes it; a card under an open drawer draws no peek over the drawer. The tests render static markup, which
   never runs these listeners. A DOM test (jsdom, or an input spec) should hold each one.
4. **No test holds that a reward card can be peeked (worst 1).** M19 empties the reward card's `upgrade` and
   `between.test.tsx`, `peek.test.tsx` and `facts.test.tsx` still pass. The `reward-peek` frame is made, but nothing
   asserts that it draws a raised face. The rule is "any card anywhere shows its upgraded face". A test should open a
   peek on each page kind that draws cards (reward, bench, trader, deck drawer, forge tile) and find
   `data-peek-of`.
5. **No test holds that the hints done survive a reload (worst 1).** M24 makes `slice.tsx` `hintsRead` return
   nothing, and `hints.test.tsx` passes. The architect's contract says `kept` carries `hintsDone` over a reload. Add a
   write-then-read test of `kept`.
6. **Wren's mark on the map is tested by its title alone (worst 1).** M31 empties the line "Wren is here." and
   `run-page.test.tsx` passes. The test should assert the line too.
7. **A hand card's peek can stand over the seam's face (worst 1).** On `fight-peek` at 1440 by 900, the raised Pick
   stands over block 4, the face with its ore chip "4", and hides the chip. `peekAt`'s `IN_THE_WAY` holds controls
   and cards but not the course's blocks or their marks. Integrator decision 5 allows an empty block, but this one
   is not empty. The peek is held open on purpose and closes on the next press, so this is small. Add the face and
   its chips to what a peek stands clear of.
8. **One fault is filed to the harness twice (worst 1).** G2-relic-none (pages unit) and G2-keepsake-leave (fixtures
   unit) both ask for `leaveRelic` on a boss's and a harder fight's keepsakes. Keep one, and name the other as its
   copy.

## Open

- `screen.clipping` blocks the gate: Burst the Vein and Read the Grain on `names-faces`, and Drystone Wall with Names
  on, stand 1.33 px past their box at 2560 by 1440. The base had these. Waits on G2-fit-subpixel.
- The input loop's `fill.spec` and `names.spec` fail on the shell's fit. Waits on G2-fit-input and G2-fit-subpixel.
- In Acts 1 and 2 the statistics drawer ("This run") shows one line: the depth the bar already shows. Fights, harder
  fights and ore dug wait on G2-run-counts and G2-dug-count.
- The base already has this: in Acts 2 and 3 the run page draws the map's upper rows over a flat band of colour
  (`grid.tsx` `RunSection` cover, a T7 stand-in), so the rock to either side does not read as shut there.

## Decisions

1. **The breaks ran on a copy of the lane, not on the lane.**
   - Not chosen: breaking the lane's files in place.
   - Why: the brief allows me no write in the lane.
   - Overrule: run `mutate.py` with its lists against the lane.
2. **M21 and M30 are not findings.**
   - Why: M21 leaves the peek where it was, and M30 cannot happen on this map.
   - Overrule: add a test for each.
3. **I did not run the whole gate again.**
   - What I did instead: ran 8 of its checks at the head, and read the rest from the integrator's verdicts, which are
     stamped with this head.
   - Why: the full run takes about 17 minutes of browser slots.
   - Overrule: `pnpm yard check --stage G2 --game delve --runs <scratch>`.
4. **A common card with no corner is not a finding.**
   - Why: the shell's rarity convention gives a common the plain frame (`packages/shell/src/ui/card/rarity.tsx`), and
     LN121 leaves the corner as the only rarity mark.
5. **The credits' "Made with Claude." is not a finding.**
   - Why: it names the maker, not a workshop state. Unit 3's decision 4 says how to change it.

## Done, and open

**Done:** checked the round against the stage text and the owner's rows, by eye on the frames, through 8 gate checks
at the head, and with 42 breaks; findings 1 to 8 above.

**Open:** the four items under "Open", each on its ask. The lookers' use of the page by mouse is the next part's.
