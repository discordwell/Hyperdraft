# T4 r3 p0 unit-4-pack: the content's names, the meadow's sizes, the noise's words

Unit `pack` of the architect's plan (`results/T4/r3/p0/architect.md`). Lane `yard-trunk-lanes/gameplay` at `b357c55c0`.
Nothing committed. Paths below are under `yard/games/delve/`.

## What changed

| Path | Change |
|---|---|
| `content/foes.ts` | Foes by story 12: Digger, Lake Eel, Crawler, Lake Serpent, The Mason, King's Folk, Mender (both), Lamp-eater, The King. The rest kept. Two moves named a dropped thing: the King's "Call the Household" is "Call Up His Folk", "Stand in the Glare" is "Stand in the Dark". `FELL_SIZE` is round 4's, with a dated comment: wolf `{hp 1, hit 1}`; stone, Digger, bear, Thaw `{hp 1, hit 1.15}`; Tor `{hp 0.95, hit 1.25}`. |
| `content/fights.ts` | Fights by story 12 (Wolves at the Door to The King). `PLACE_NAMES`, which also titles the acts: The Long Meadow, The King's Stair, The Old Country. Fights 16 to 19 now give song, colour, dew, warmth (they gave warmth, song, colour, dew). A dated comment explains the change. |
| `content/kit.ts` | Each flag has its keeper's name: The menders' bucket, The horn, The lamp-thief's sack, The shield-bearer's shield. Each meaning is one sentence that works as a clause in the King's moves: "and mends 12, unless you have the bucket the King's menders patch him with". Flags and keys are unchanged. |
| `content/statuses.ts`, `acts.ts`, `index.ts` | Ravenous's note names the caves' dark. The comments use the new place and tier words. |
| `mechanics/noise/index.ts` | The `noise.bill` rule names the meadow and quotes the tell the screen shows. `oneOf` makes the rim say "one of the King's Folk", not "a King's Folk". |
| `players/decks.ts`, `test/game.soak.test.ts` | Comments only: the starter's tier is stone. |
| `test/pack.test.ts` | The sizing table follows round 4, for health and for hits. New tests: the story's foe and fight names; the Menders' Yard and the Shield-bearer give their own things; no player-read string in the pack uses a dropped word, with a planted break. Temper lists four edges. The act titles are the new ones. |
| `test/kit.test.ts` | Promise 17's four examples are titled by the keepers' things. New tests: each thing's name and meaning, and the King's moves naming each thing that takes a part off. |
| `test/noise.test.ts` | Two regressions: the rim's article for the King's Folk, and the rule's quoted tell. |
| `test/game.test.ts` | Test titles use the new names: False Dawn, the caves' dark, the King's call. |

Before (`git diff` of these paths): two of my ten fast files failed. `pack.test` still listed Drive Home among Temper's edges, and `promises.test` had no test named for promise 27.

## What I kept, and why

The rules and every other number are kept. LN48 and LN50 keep the rules, and LN64 reopens nothing else. Keys, ids, flags and tuning keys are kept for LN12. The forks, variants and players are kept: no sibling change asked for an edit there, and `tsc` is clean. The other move names are kept because they are A3's (story 12). The variants' titles are kept because they are A1's (ask `T7-variant-titles`).

## Checks run

- `tsc -p games/delve`: clean, with the siblings' work as it stood.
- My ten fast files (`--project game --maxWorkers=2`): 128 passed. `promises.test` passes now that the course unit names promise 27.
- `pnpm yard check --stage T4 --game delve` in the lane: `mechanic.contract` passes, `mechanic.scales` passes (22 examined), and both advisories pass. The verdicts are in the game's scratch.
- Soaks under the worker lock, one slot, dev seeds:
  - `first-minute.soak`'s two sizing tests pass with round 4's sizes. No first fight is won on turn 1 at Regular or Hard. A careless row loses the Tor more often than not, and the reference player wins it more often than not.
  - `game.soak` passes: every run ends, by t2 and by greedy, on both difficulties.
  - The order line on 700 fights is the integrator's reading (architect, "For the integrator").

I did not run the old files against these tests. I read each regression test against the old text, and each one would fail without its fix: the old names and sizes fail the pack tables, the old meanings ("The kit holds dew: ...") fail the kit tests, "a King's Folk" fails the rim test, and the old quoted tell ("Something stirs past the light.") fails the rule test.

## Decided in this seat

| Choice | The alternative | Evidence | How to overrule |
|---|---|---|---|
| Fights 16 to 19 give song, colour, dew, warmth | Keep warmth, song, colour, dew | With the new names, "The Shield-bearer" gave the menders' bucket and "The Menders' Yard" gave the sack. Story 7.3 says the Yard gives the bucket and the Shield-bearer gives the shield. A typical run plays all four fights (midpoint, elite and two pool fights over four lead days). | Put the `gives` back in `content/fights.ts` |
| A kit meaning says what the thing is to the King ("You have the shield that takes the King's first blow.") | "You have the shield-bearer's shield." or the old "The kit holds warmth: ..." | The meaning is read as a clause in his moves and again after the name when the thing is given. The short form makes the given line say "X: You have X." | Edit `KIT_FLAGS` |
| The horn's meaning says he calls his folk with it, and the horn still stops his call outright | Story 7.4's "fewer come" | Story 7.4 calls that a change of rule and gives it to A4. | A4 changes the rule and the words together |
| `oneOf` writes "one of the King's Folk" for a name that ends in Folk | A new singular name for the kind | "King's Folk" is the story's checked name (story 10, LN7). A new name would need a new check. | Rename the foe, then drop the case |
| The Tor's health is 123 (100 x (1.3 x 0.95)) | 124 (100 x 1.3 x 0.95, multiplied in that order) | The pack multiplies the two sizes first, as round 4's probe did, so 123 is what round 4 measured. | None needed: the test now multiplies in the same order |

## Asks filed

| Id | To | What |
|---|---|---|
| `T4-pack-names` | graphics | The pack's new names. In the client, `grid.tsx` `counted` special-cases "Household", so three King's Folk would read "three King's Folks". `intro.ts` and some client tests still use the dropped story's names. |

## Late notes

As `run/late-notes.md` stood at my last read: LN1 to LN66. None was added while I worked.

| Row | | How, or why not |
|---|---|---|
| LN1 | taken | The three acts are kept, titled by place. |
| LN2 | not mine | The course's turn is the work unit's. My unit changes no rule. |
| LN3 | taken | No fight has a step: `pack.test` LN3 still passes. |
| LN4 | not mine | The verbs are the mechanic's. |
| LN5 | not mine | Four Dollars' figures. |
| LN6 | not mine | T1's research. |
| LN7 | taken | Every new name comes from the story's checked list (story 10 and 12). I added no name outside it. |
| LN8 | not mine | The story's run layer. |
| LN9 | not mine | T6's look. |
| LN10 | not mine | The mechanic's drafts. |
| LN11 | not mine | T1's second round. |
| LN12 | taken | Keys, ids and flags keep the old words. `story.test` passes: no key carries a word of the title. |
| LN13 | not mine | A story draft's shape. |
| LN14 | taken | Its (5): each place's dark is in this world's words (Ravenous's note, the noise's rule). |
| LN15 | not mine | A style draft's shape. |
| LN16 | not mine | T6's rulings. |
| LN17 | taken | Built through the harness's checks and tests. Nothing was done around them. |
| LN18 | not mine | T6. |
| LN19 | taken | The noise is still billed later. Only its words changed. |
| LN20 | taken | The base stands. |
| LN21 | taken | I stopped for nothing. Each choice says how to overrule it. |
| LN22 | not mine | Painting. |
| LN23 | taken | The forks are kept unchanged, and `forks.test` passes. |
| LN24 | taken | The pack stays on the contract as built. |
| LN25 | not mine | T7's client hooks. |
| LN26 | taken | No stand-in was added. |
| LN27 | taken | The meadow's first foes still ask for an order: the snap and the wave are kept. The sizing soak passes. |
| LN28 | not mine | A1's run layer. |
| LN29 | not mine | A2's. |
| LN30 | not mine | The first minute's line is the integrator's reading at the join. |
| LN31 | not mine | T7's. |
| LN32 | taken | T5 r3's meadow sizes are replaced by round 4's (16.1 item 7). Its regressions (no turn-1 win; a careless row loses the Tor) pass under the lock. |
| LN33 | not mine | T7's intro. |
| LN34 | taken | The strings a player reads say what a person would: the King's moves name the thing that stops each part, "one of the King's Folk", and no flag id or "kit holds". |
| LN35 | not mine | T5's last round. |
| LN36 | not mine | A1's. |
| LN37 | not mine | T7's. |
| LN38 | not mine | A1's (the variants' titles, Set a Prop on the meadow). |
| LN39 | not mine | T7's. |
| LN40 | not mine | A1's. Its asks are the course unit's words (`T7-lamp-place`, `T7-sleep-words`). |
| LN41 | not mine | A4's voice page. |
| LN42 | not mine | A2's. |
| LN43 | taken | The meadow's sizes are round 4's, chosen to keep Act 1's curve. Act 1's point on unseen seeds is T5's (LN65). |
| LN44 | not mine | Drive Home's count is the work unit's. |
| LN45 | not mine | A4's last boss. |
| LN46 | not mine | A1's run page. |
| LN47 | not mine | G1's pictures. |
| LN48 | taken | The pack's names follow the new world: foes, fights, places, kit and words. The rules are unchanged. |
| LN49 | taken | Each open item carries `ask` and `band`. |
| LN50 | taken | The rules are kept, and the content takes the new names. |
| LN51 | not mine | T3's and A3's. |
| LN52 | not mine | A2's (LN66). |
| LN53 | not mine | The course unit's (`light.order`) and the work unit's (the Lampstone). |
| LN54 | not mine | A4's. |
| LN55 | not mine | A1's. |
| LN56 | not mine | A2's. |
| LN57 | not mine | The course unit's `scales`. The gate's `mechanic.scales` passes on the pack. |
| LN58 | not mine | A3's. |
| LN59 | not mine | A2's. |
| LN60 | not mine | T6's. |
| LN61 | not mine | T6's. |
| LN62 | not mine | T3's round 4. Its meadow sizes are built here (16.1 item 7). |
| LN63 | not mine | A3's. |
| LN64 | not mine | The value and docs units'. |
| LN65 | not mine | T5's. |
| LN66 | not mine | A2's. |

## Open, worst first

None in my paths.

## Not done

- Two of the course unit's tests read my strings and fail until that unit updates them:
  - `test/probes-r3.test.ts` S11 should expect "The shield-bearer's shield: You have the shield that takes the King's first blow."
  - S21 should expect "Digger", not "Noonman".
  
  Other failures in its probes files are its own words (tiers, Temper, "turns it to stone").
- The client still uses the old names: ask `T4-pack-names`, to graphics.
- The rule of story 7.4, where the horn takes off only the extra folk, is A4's. The pack's horn still stops the call.
- The first minute's order line on 700 fights, and the routes measure, are the integrator's readings.
