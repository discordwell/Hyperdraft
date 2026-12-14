# T4 r1 p0 verifier: the line and the debt in text, checked

The lane is `yard-trunk-lanes/only-skating/gameplay` at `eeee640f0` (tree clean). Paths are from that lane's root
unless they name `run/`; a bare path is under `yard/games/only-skating/`. I changed nothing in the lane. Every break
was made in one of two copies of the lane's `yard/` folder in this seat's scratch folder (`pnpm yard stage scratch T4
--game only-skating --round r1 --part p0 --seat verifier`: `wc/`, `wc2/`), each restored before the next. The tools
and every verdict are there: `mutants.py`, `mutants_extra.py`, `mutate.py`, `all-results.json`, `probes/`.

## Result

- `pnpm yard check --stage T4 --game only-skating` at `eeee640f0` (in a copy): all 10 pass, as the integrator says.
- The game's fast tests: 26 files, 420 pass, 1 skipped (the offer sweep). `test/game.soak.test.ts`: 10 of 10 pass.
- **206 deliberate breaks of the real code** (not the planted copies the "break:" tests use), each run against the
  game's fast tests and the gate. 183 were caught by a test. The gate caught 16, every one also caught by a test
  (`mechanic.contract` 10, `mechanic.scales-said` 5, `engine.promise-examples` 1). 4 are equivalent to the code (R15,
  R20, B26, B31; see Decided). **19 passed every test and the gate** (Found 3 to 16).
- Every promise has a real-code break that a test catches. By promise: 1 (X01), 2 (P03, P09), 3 (L11, O01), 4
  (X02), 5 (CD1, D01), 6 (L12, L13), 7 (R02, R03), 8 (R01, P09), 9 (R13), 10 (C08, R07, S03), 11 (L01, L02, C03), 12
  (B05, B06, B11, B12, B24, B25), 13 (H09), 14 (B08, B13, B14, B15, B34), 15 (B10, B16, B19), 16 (B01, B03, B04, B09),
  17 (B27), 18 (X03, also the gate's L62), 19 (CD2, CD4), 20 (LV2), 21 (P05, P06), 22 (X04), 23 (L18, LV4, LV8), 24
  (X05, X06), 25 (H05, H06, H12), 26 (C01, C02, F09), 27 (C13), 28 (B17, B18, B20, B32, B33), 29 (H01 to H04, H10), 30
  (F14).
- Through the engine: the text game plays (seed 5, a Sisters fight: tricks land, the menu names "Land on Sister of the
  Stair 1 for 12" and "Ride on"). The stash's wrapped gift is on the first reward screen with Walk on; each Rest lists
  Walk on and two gifts. A map stop's view carries its case's marks (LN361).

## Found

1. **A fight is played twice in one act on most runs** (worst 2; story 6.3, synthesis 10, B5.27-map-made). Over 20
   greedy runs (dev seeds 1000 to 1019, `probes/follows.ts`), 17 play some fight twice in one act, 21 repeats in all:
   11 at a follow-up's stop, 9 at a plain `fight` stop, 1 at a hard fight. Seed 1000 meets `a2_air` three times; seed
   1002's map reads "3d Fight 'Wanted' (taken)" and "8b Fight 'Wanted' (taken)". The 20 searching-player runs repeat in
   14. The story's six follow-ups are met 3 times in 20 runs. Cause: the follow-ups' kind deals from the act's
   follow-ups and its plain pieces (`content/map.ts` line 93, `again`), and core's `dealOnEntry`
   (`packages/core/src/run/map.ts` line 460) counts as met only the cases dealt on entry, not those the map bound to
   its `fight` stops or the run has closed. `test/map.test.ts` reads no run for a repeat.
2. **The weighing refuses nearly every offer** (worst 2; LN322, LN323, synthesis 2.5 and 11.4). The run policy
   (`t2`) over 20 dev seeds, by gifts left of gifts shown: Act 1 90 of 100, Act 2 56 of 58, Act 3 10 of 10. The
   integrator's sweep reads 0.93 and 0.99 (lookahead). The page sizes `debt.weigh` so the share "sits well between none
   and all in every act" (57% to 77%). Promise 29's sweep (`test/hub.test.ts` line 389) passes any share strictly
   between none and all over all acts together, so Act 3 at 100% passes it.
3. **Speed given without the gift passes every test** (worst 2; promise 15, 2.5). Deleting `if (!giftWorks(es,
   "speed")) return;` (`mechanics/debt/fight.ts` line 259) gives every player an energy on each turn her line came
   through (B23). No test plays a ride without Speed and reads her energy, or Speed's Bailiff standing on a turn the
   line came through.
4. **The turn's trick tally is never shown to reset** (worst 2; promise 30, 4.1, section 8). Deleting `s.tricksThisTurn
   = 0` (`mechanics/line/ride.ts` line 65) passes (R16): the Sisters' penance then counts every trick of the fight,
   a hit growing past its words, and Shrine Nose and Trench Wheels pay on the first turn only. Each example plays one
   turn.
5. **Promise 22's example plays the line's half only** (worst 2; LN154, L52-examples, synthesis 14 row 22). The page's
   test row names eight driven states, among them a Bailiff standing, Winded every turn and an empty energy.
   `test/foes.test.ts` line 349 and `test/game.soak.test.ts` line 81 plant grab, rope, whistle, polish, the bite, the
   net, the heave and the sand. No test plants the three debt states.
6. **Owe It and Cracked Deck count gifts that work, and their words say gifts you hold** (worst 2; 2.5, 7, 11.1,
   promise 15). `giftsThatWork` (`mechanics/line/landing.ts` line 48) leaves out a gift whose Bailiff stands. The cards
   say "4 more for each gift of the gods you hold"; a gift is still held while its Bailiff stands (2.5: "his gift does
   not work"). Counting every held gift passes every test (L04), so neither reading is pinned.
7. **Everybody Falls' bail is untested** (worst 2; its words, `mechanic.scales-said`'s count). Making `countOf`'s
   `bails` read 0 (`landing.ts` line 70) passes (L06).
8. **A seized trick's return mid-fight is untested** (worst 2; 4.1, the Wrights' ask). Deleting the return to the
   discard pile (`mechanics/line/foes.ts` line 210) passes (F12). The one example (`test/foes.test.ts` line 163)
   fells the Wright with the landing that wins the fight, so the fight's end puts the card back either way.
9. **Scouting "in a turn" is untested across turns** (worst 1; promise 27). Deleting `s.scouted = false` (`ride.ts`
   line 67) passes (R17): a Scout last turn makes this turn's first Scout take all three.
10. **Who a landing reached is untested past its turn and past a standing foe** (worst 1; 4.1, the Owing). Deleting
    `s.landedOn = []` (`ride.ts` line 68) passes (R18), and so does dropping the `left <= 0` stop (`landing.ts` line
    143, L20), which marks every foe as landed on and strips their Rattled with a hit of 0.
11. **Closing in on a foe that came in after the ride is untested** (worst 1; promise 8). Deleting the turn start's
    `closeIn` (`ride.ts` lines 77 and 78) passes (R04): a Bailiff or a called trooper then hits without Ridden.
12. **Two boundaries are untested** (worst 1; promise 9, 4.1). A hit equal to her Block bailing (`ride.ts` line 99,
    R05) and a net that spares a line of exactly its mark (`foes.ts` line 278, F05) both pass.
13. **No test rides a line three turns** (worst 1; promise 8, the Long Line). A third ride that lands by itself passes
    (P10).
14. **Hidden extras on a trick pass** (worst 1; promise 3's words half). A half turn more for a third spin trick in a
    turn, said nowhere, passes (C19). A polished-empty line keeping its closing in for the rest of their turn passes
    (F02, `foes.ts` `loseLast`).
15. **Bailiff's Receipt is untested** (worst 1). Making it do nothing passes (B02, `mechanics/debt/fight.ts` line 97).
16. **The leaf's prices are pinned from below only** (worst 1; 11.1 `value`, 11.2 `value`, 11.4). The line's `KEEP`
    at 3 in place of 0.85 (`mechanics/line/value.ts` line 46, LV7), a free gift worth nothing (`debt/value.ts` line
    61, V04), the boss's cost counted while standing on it (`weigh.ts` line 114, W05) and each gift weighed as the
    first taken (`weigh.ts` line 167, W11) all pass. The riding share the page sizes `value` by reads 7% of turn ends
    in whole runs (integrator), where the page reads about one in seven.
17. **The Mummers' cue rule changed at T4** (worst 1; 4.1). The page said "only Hold saves it". The build lets Marble
    Bearings save a cue bail (`ride.ts` `lineStep`), and the docs unit rewrote the 4.1 row "as built", where the stage
    says T4 changed no rule. The page's 7.1 ("the first bail each fight does not happen") also conflicts, so this is a
    choice to list, not a slip.
18. **While Grabbed a landing carries on to no one** (worst 1; promise 6, rule `line.landing`). `land` hits the
    grabber alone (`landing.ts` line 140). Promise 6 and the rules text the player reads say what is left goes on; only
    `line.marks` says "you land only on the foe that grabbed you".
19. **The `unasked` arm is a menu a person can walk past** (worst 1; LN318). It lists the gift with no Walk on
    (`mechanics/debt/hub.ts` lines 126 and 127). The harness's players take it. A person who goes on to the next stop
    never owes it. The page (11.2) says the gift is given and no offer is listed. Not the default arm.
20. **The rules text reads the built arms whatever the tuning** (worst 1). `rules: lineRules()`
    (`mechanics/line/index.ts` line 33) and `debtRules` (`mechanics/debt/observe.ts` line 143) read the constants, so
    a fork arm or variant (`unwind: turn`, `breath: hardFight`, `scoutTwice`) shows the other arm's rules beside cards
    worded for its own.
21. **Sand and the net's mark are numbers on the fight's screen with no `CountDef`** (worst 1; the brief's counts).
    `LineView.sand` and `net` (`mechanics/line/observe.ts` lines 51 and 52) are shown and grow; `lineCounts` declares
    five counts, so T5 reads them as unexamined.
22. **`tricksLastTurn` is written and never read** (worst 1; `ride.ts` line 64).

## Decided in this seat

| Choice | The alternative | Evidence | How to overrule |
|---|---|---|---|
| R15, R20, B26, B31 are equivalent breaks, not findings | Report them | R15: a polish, a heave and a bail empty the line through `freshLine` already. R20: no hit lands on her in her own turn in this pack. B26: a let-off Bailiff brought in by `cleared` walks off at the same turn end. B31: `payFallen` in the winning turn end has already paid every fallen Bailiff | Rerun them with a hit in her turn or a fight won outside a turn end |
| Found 1 is a defect | Accept core's "with none new, the first that may stand there again" | Repeats come with new pieces left: plain stops repeat a piece an earlier follow-up stop dealt, and the reverse | Mark repeats as intended in `content/map.ts` |
| Found 6 is one defect with two fixes | Call the code or the words right | The page says "hold" in 2.5, 7 and 11.1, and its 2.5 keeps a gift held while it is off | Word the cards "that works", or count every gift held |
| Breaks made in scratch copies | In the lane's tree | The brief: a verifier changes no code | none needed |

## Late notes

As `late-notes.md` stood at my last read, it held 51 rows, LN257 to LN369. LN369 came while I worked.

| Row | | How, or why not |
|---|---|---|
| LN257 | not mine | T0's |
| LN258 | taken | Checked: tricks, a line, landing, riding, the bail and spin play in the text game |
| LN259 | taken | Checked: the loot hit word and the strongbox (R14, R19, F15 caught) |
| LN260 | taken | Checked: the grab and the squeeze (P01, P04, F03, F16 caught); Found 18 |
| LN261 | taken | Checked: polish, rope, heave, sand (F01, F09, F10, F21, L10, L17 caught) |
| LN262 | taken | Checked: the offer can be left, and breath and the Bailiff always cost (B14, B17 to B20 caught); Found 2, 19 |
| LN263 | taken | Checked: `seven20: 4` with its dated comment, a 720 lets one debt go (B05, B06, B24, B25 caught) |
| LN264 | taken | Checked: the gods' line once at a let-off (`OWNER_LINE`; the example test) |
| LN265 | not mine | The owner's verdict |
| LN266 | not mine | Names are the units' and the research's; `research.names-list` passes |
| LN267 | not mine | T6's |
| LN268 | not mine | No copyright notice seen; the row is T2's |
| LN269 | not mine | T1's tropes; the parties' acts are checked under LN273 |
| LN270 | not mine | T1's; the lord is named Lord Alabaster |
| LN271 | not mine | T6's |
| LN272 | not mine | T6's |
| LN273 | taken | Checked: fifteen parties fight in the probe, each with its act (`acts.test.ts`); Found 1 |
| LN274 | not mine | T1's |
| LN281 | not mine | T6's |
| LN282 | not mine | T7's |
| LN283 | not mine | A4's |
| LN314 | not mine | T7's |
| LN315 | not mine | T5's readings; the forks job holds them |
| LN316 | taken | Checked: two gifts at a Rest by seed, Owe It on gifts, no unseen growth (F14 caught); Found 6 |
| LN317 | taken | Judged: both gifts at a Rest can be taken (H10 caught) |
| LN318 | taken | Judged: built as an arm with its dated comment; Found 19 |
| LN319 | taken | Judged: nothing a player always accepts is put as a choice; the offer is refused most of the time (Found 2) |
| LN320 | not mine | T3's measure; fork `offer` holds the arms |
| LN321 | taken | Judged: the offer stays a choice with Walk on (H01 caught) |
| LN322 | taken | Measured the refusing share by act: Found 2 |
| LN323 | taken | Judged: the harness's players refuse, never take everything; the share is the fault (Found 2) |
| LN326 | taken | Checked: Walk on is a hub act the run policy takes (probe decisions) |
| LN324 | taken | Judged under Found 2: taking everything is not what the players do |
| LN325 | taken | Checked: parts behind a hard fight or one of two; the stash shows one gift |
| LN327 | taken | As LN325 |
| LN329 | not mine | T7's |
| LN331 | not mine | T7's |
| LN343 | not mine | T7's |
| LN344 | taken | Checked: Speed is `debt.hooks.afterDraw`, no core member; Found 3 |
| LN345 | taken | Checked: the sweep plays both players and the table is on the page; Found 2 |
| LN346 | not mine | T5's measure; the switch `line.bellMetal` exists (C03 caught) |
| LN347 | not mine | T5's |
| LN348 | not mine | T5's |
| LN349 | not mine | T5's |
| LN350 | not mine | T5's; Found 16 reports the riding share |
| LN351 | not mine | T5's |
| LN352 | not mine | T5's |
| LN353 | not mine | T5's |
| LN358 | not mine | The units' and integrator's names search |
| LN361 | taken | Checked: each map stop's view carries its case's marks before it is chosen |
| LN369 | not mine | T7's 3D stage |

## Done

- Read the brief, `worker.md`, the late notes, the mechanic page whole, the T4 steps, the architect's and the
  integrator's reports, and both modules, the pack, the map and the plan.
- Ran the gate, the fast tests and the soak at the head in a copy. Ran 206 breaks of the real code against the tests
  and the gate. Played the text game and whole runs through the engine (`probes/`): screens, offers, refusing shares
  by act, fights repeated in an act.
- When stopping my first mutation runner I ran a `pkill` on a vitest command pattern that another session's `pnpm
  game` could share. No vitest was running a moment later; I did not use it again.

## Open, worst first

Every finding above is left open for the fixer: I fix nothing. None waits on an ask, and no band fails.

## Not done

- No break ran through the soak file or the offer sweep; promise 22's planted states and the sweep were read at the
  head only.
- The integrator's Tier 0 change (`packages/sim/src/bot.ts`) was not broken here; its regression test is the
  integrator's.
