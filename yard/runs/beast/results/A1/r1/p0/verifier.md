# A1 r1 p0: verifier

Stage A1 (rules and engine) of `beast`, round 1, shape `build`. Lane: the gameplay lane of `beast`, branch
`yard/beast/A1`, head 644655730 (the integrator's checkpoint). I changed nothing in the lane. Paths are from the lane's
root.

**In one line.** The stage holds up. The gate passes and so does `mechanic.contract`. The suite caught 67 of 72
deliberate breaks, and two of the five it missed cannot change play. I found eight defects. None stops a player:
one rule-file claim the engine does not keep, one draw rule the player is never shown, two story closes still false
after their ask was closed, gaps in the tests of A1's own mends, and four smaller items.

## What I ran

| What | Result |
|---|---|
| `pnpm yard check --stage A1 --game beast`, in the lane at 644655730 | every check passes: `content.board-ways` (290), `content.map-made` (500), `content.owner-numbers` (0), `engine.player-text-words` (328), `engine.promise-examples` (25), `engine.text-from-data` (77), `fights.every-fight-ends` (1,521), `page.every-card-renders` (25,931), `page.says-true` (59,923); advisory `research.entries-list`, `research.names-list` |
| `pnpm yard check --check mechanic.contract --game beast` | passes (examined 6) |
| beast's tests (`games/beast/test`, fast), on a copy of the lane in my scratch folder | 575 of 575 |
| core's example and map tests (`packages/core/test/examples`, `packages/core/test/run`) | 270 of 270 |
| `tsc` on `games/beast`, `packages/core`, `games/beast/client` and its tests | clean |
| the client suite | 19 files pass in my copy. `fight.test.tsx` and `look.test.tsx` need the art run, which I did not copy. In the lane both pass. `sweep-sample.test.tsx`: see below. |
| `pnpm play --game beast --example put-back-twice` | plays. The card's words are rendered from its effects. |
| `pnpm sim:loops --game beast` | throws "no way to end the turn", as ask `A1-loops-press` says |

The base already has this problem: `games/beast/client/test/sweep-sample.test.tsx` timed out at its 300 s limit. It
did so in the lane, alone, under other jobs' load (load 45 to 77), with 380 s real and 317 s of CPU. The rules unit's
lone run took 235 s. The test is T7's and A1 did not change it.

## Deliberate breaks

I made 72 breaks in a copy of the lane, one at a time, each against beast's suite and core's example and map tests.
They covered every rule of `bible/rules.json`, the cage's and the dare's end of turn, A1's mends (`drawBelowPutBack`,
`cageNarrate`, `landsNow`, `MAP_ATTEMPTS`) and A1's core additions (`can`, `syncRules`, `rulesFileFaults`). The
suite caught 67. These five still passed:

| Break | Read |
|---|---|
| `landsNow` says `heldFight` where it should say `heldNow` (a held door that clears the run's last room) | **finding 4**: one of the two branches the mend added has no test |
| `cageNarrate` adds ", and the cell takes every bar" with no bars up | **finding 4**: the mend's other branch has no test |
| a burst rounds half the nerve up instead of down | **finding 5** |
| `settle` forgives a dare still open as the room clears | cannot change play: `run.close` owes `d.open` anyway, and a clearing door is always a mark, so the branch is not reached |
| a lost fight owes no dare still open | cannot change play: a fight is lost only at 0 health, which ends the run |

The breaks caught include: each A1 mend reverted, each promise's number moved (door price, Cornered, cell pay, the
dare's step and pay), the run-in moved past the nerve, Loud kept off the cage, the hold blocked by Block or allowed to
kill, Hype or Fright falling each turn, Megaphone or the big noise outlasting the turn, the first hand's Duck moved or
dropped, a kept card no longer kept, a prize card not used up, the last door judging a dare in place of the first,
and each check of the rules file switched off.

## Findings

1. **`cage.picks`' edge states a refusal the engine does not keep** (worst 2). `bible/rules.json` says "A card
   that is used up and would do nothing at all is refused, so it is not spent for nothing." I tested this. Go Viral,
   upgraded (quiet and used up), can be played at Hype 0. It is used up, and the Hype stays 0. Squeeze In on an
   empty cage is refused. The integrator lists Go Viral as the pool's (A3), but the false sentence is in A1's file
   and the refusal belongs in the cage's `canPlay` (`mechanics/cage/index.ts`). Fix one of the two: refuse it there,
   or have the edge name Go Viral and say why it differs.
2. **The put-back's draw rule is said only in the rules** (worst 2). In the text game, after one Read Me the Rules
   puts Hello, Everybody! back, the second Read Me the Rules ("Draw 2 cards. Put a card from your hand on top of
   your draw pile.") draws the two cards below it. Nothing the player sees during play says so. The card's words do
   not, and the pile line says only "Draw pile: 4 (3 unseen)". The rule sentence (`cage.put-back`) reaches the
   player only through the wiki. A player who expects the top card sees the draw skip it. The stacking itself is
   right for L26. The fault is the words, so the fix belongs in the card's rendered words
   (`mechanics/cage/words.ts`) or the pile's line.
3. **Two ways out are still false after T7-close-true was closed** (worst 2). The ask was closed with "Every Act 1
   way out the pack deals is true however its fight is won". This is not so:
   - *The Showers* (three Drain Hands) closes "The hands have gone back down, and the taps are off."
   - *One Wish* (one Drain Hands) closes "Its hands have gone back down the drain, and the grate's shut."

   Each fight is won only by shutting every thing in. *The Drain* reads the same way: "They found my ankle and let
   go. The grate's back on". `test/story.test.ts`'s pattern checks only cells, chalk and days, so it passes. The fix
   is in `bible/story.ts`, with the test widened to claims that the things got away.
4. **Half of A1's two narration mends is untested** (worst 1). The suite does not catch either branch above:
   - `landsNow`'s `heldNow` line ("as the fight closes if you hold the door, which clears the last room");
   - the held door's line with no bars up, which must leave out "the cell takes every bar".

   Each needs a case in `test/end-said.test.ts`.
5. **A burst's rounding is untested and unsaid** (worst 1). `cage.short` and promise 7 say "half its nerve". The
   rules' header says it rounds down. Rat Swarm (nerve 19) and the Thing with a Thousand Eyes (29) burst out at 9 and
   14. Rounding up passes every test. `cage.short` is an `exact` rule, so it needs an example on an odd nerve.
6. **`cage.kept`'s example does not play its rule** (worst 1). `kept-alone` cages a Drain Hands with the three kept
   cards. It never reaches Nan, so no example shows "Nan never takes the last … out of your deck". Only
   `test/pack.test.ts` "promise 14" holds it. Fix one of the two: say this in the rule's `edge`, or reword the rule so
   that its example plays it.
7. **The rules' words** (worst 1). The rules reach the player through the wiki (`packages/wiki/src/pack.ts` reads
   `rulesOf`).
   - The cage's rules speak to "you". The dare's rules (`dare.bet`, `dare.door`, `dare.lost`, `dare.step`,
     `dare.cleared`, `dare.cage`) say "he", "him" and "his".
   - `dare.lost` says "its forfeit of 7 health", but a dare taken while another is open costs 10 or 13.
8. **The Unknown rooms' optional steps are unbuilt** (worst 1). The header of `content/fights.ts` says "their
   optional steps are A1's". Every case has `optional: null`. The bible names an optional step with a pay for each
   room (*Stay for tea*: heal; *Go through the pockets*: prize money). Nothing draws them, so the game shows no dead
   control, but no report of this round says whose they are. If they are built, LN325 applies: a free heal or card
   offered as take-or-leave is the kind of upside the owner rejects, so each one needs a hard fight in front of it or
   must be one of two. The fix is one of two: build them that way, or move the line to the stage that owns
   encounters.

## The three measures

**Two operations on one zone, at its edge.** The integrator's table holds. I checked the one row that disagrees by
testing it: Go Viral (finding 1). The rule file's own edge note contradicts that row.

**The second use against the first.** I agree with the integrator's reading: the second Read Me the Rules draws two
new cards and sets one more card on top of the first (`put-back-twice`). Before the mend, it drew back the card the
first one set. This reading comes from the examples' card counts. It is not the lab value that `stack.second-use`
names, and that value is unset. No promise uses the word "stacks". The rules file marks four rules as `stacks`.

**The fizzle census.** I ran the rules unit's tool again on 100 other runs (Hard, dev seeds from 100, the measuring
rung). It counts an operation as doing nothing when it leaves the fight's state unchanged. The shares agree with the
integrator's to within a few points. Two operations appear in my slice and not in theirs:

| Operation (card) | Nothing / all | Share | When |
|---|---|---|---|
| shutNow (Slam the Door) | 8 / 9 | 89% | an empty cage: only its Loud lands |
| cooldown (Cool Down) | 2 / 8 | 25% | Hype 0, one of promise 17's four with no floor |
| scareByStatuses, barsByNoise, scareByNoise, scareByHype, drawByHype, barsByHype, calm | 51% to 100% | | as the integrator's table says |

## The promises

I checked the integrator's table against `bible/rules.json` and the examples. Each example plays its promise's
sentence through the real `step`. Each "promise N" test exists and fails when its rule is broken (the breaks above).
The examples I read most closely were `run-in`, `burst`, `prize-move`, `count-prize`, `megaphone-turn`, `last-one-in`
and the dare's slams. The table stands as written, apart from findings 5 and 6.

## Rows and asks

- **Late-note rows placed here.** All three are built:
  - LN39: the hard count in `content/map.ts`.
  - LN125: Nan's three things at `firstFight`, and the Rest room as one `either` kind.
  - LN161: the gate's `fights.every-fight-ends` passes.
- **LN325 (judged).** A1 offers nothing new. The Stores room is one of two trophies, and Nan's first choice is one of
  three. Finding 8 is where this row bears next.
- **LN152, LN153, LN154 and LN179.**
  - LN152 and LN154: `tenant-burst` plays the owner's soft lock to a win. The breaks to the burst were caught.
  - LN153: Duck is kept and calms the cage.
  - LN179: no thing stays in the cage over the things' turn (promise 9's breaks were caught).
- **Asks this stage closes.**
  - T7-tenant-moth: the lines now name the moth. "This man's been reading the paper…" still names a man no fight
    deals, so the next cold reading should check that line.
  - T7-ruth-cold and T7-cell-nine-line: answered as said.
  - T7-close-true: answered only in part (finding 3).

## Open

- Findings 1 to 8 are for the fixer.
- `A1-loops-press` (harness): the loop finder cannot read beast, so the pile rules have no loop reading.
- `A1-map-tries` (harness) and `A1-nine-crowd` (graphics) are open as the integrator filed them.

## What is not done

- No lab reading of `stack.second-use`.
- No `pnpm sim:loops` reading. It waits on `A1-loops-press`.
- I did not run the whole-game loop (`pnpm game --game beast`); that is the integrator's.
