# T4 r1 p0 unit-9-acts: Acts 2 and 3

The unit `acts` of the architect's plan. Lane: `yard-trunk-lanes/only-skating/gameplay`. Paths, each new and
uncommitted: `yard/games/only-skating/content/act2.ts`, `content/act3.ts`, `test/acts.test.ts`.

## What was built

| Path | What it is |
|---|---|
| `content/act2.ts` | Act 2, *No Man's Land*. Nine foes at `sim7.py`'s numbers. Fourteen fights, each keyed by its page key, with `mech.line.spot` and `marks`. Leads and the act. Also the builders Act 3 uses: `Foe`/`Move`, `foeDefOf`, `caseOf`, `actPackOf`. |
| `content/act3.ts` | Act 3, *The Deep End*. Six foes and twelve fights. *The Bailiffs* (a3-early) fight the pack's one Bailiff. |
| `test/acts.test.ts` | 21 tests. The data part reads the three acts' packs. The engine part plants each party's act once in its own fight and plays it on the pack's game. |

- **Foes.** Each move does what the simulation's intent does, in order:
  - a hit is core's `attack`, and `loot` and `cue` are its flags;
  - a word to the line is `{op:"mech", id:"line", ev, n}`, and a word to the debt is `id:"debt"` (`push`, `sign`);
  - `n` is the number types.ts gives the event, or 1 where it gives none.

  Every hit says `how`, and no other move does. Names come from the story where it names the foe, read from `story.cast`, so a rename (LN282's Cook) reaches the fight. The game's own names are used where the story names none.
- **Rooms.** Each fight's room is the simulation's case of the same party and spot. Where the simulation has no such case, the room is its nearest case of the same party: a2-bigger, a2-debt and a3-seen.
- **The Levy** hit 1 harder for each trooper standing, through core's `enemiesNamed` amount, so the intent's words say it. Their coin is the `loot` flag.
- **Bosses.**
  - Every act of the Cook and Lord Alabaster takes health or brings someone in.
  - Each grows by one act, as the simulation's does: the Cook's Cleaver and the Lord's "Off the Floor, Please", each 4 more a round. Each swing is its own action with its own number. The pattern writes out ten rounds and then repeats the last.
  - A trait on each boss says the growth from the first turn, as act1's Pay Wagon does.
  - Act 2's boss pays a board part as it closes, as act1's Pay Wagon does.
- **Marks** are capitalised as act1's are ("The Greedyguts", "Ramp"). Lead ids replace the page key's hyphens with underscores (`lead_a2_first_scouts`), because a content id cannot hold a hyphen.
- **The Forewarned** carry a trait that says they are hidden while her line rides.
- **Debts.** The Oathless and the a3-early Bailiffs grow with debts through the debt's `dues` status (debt-fight's `DUES_PER_DEBT`), which is read by party. Their foes carry the base numbers.

## The break

A party whose act is missing from its fight: `missingAsks` names every fight that does not ask its party's act. Two
planted copies show it catching that:
- every Attendant without its polish: it names each fight of the keepers;
- the Huntsman's room holding a Crawler: it names `hunter at a2-hunt`.

Test: "break: a party whose act is missing from its fight, caught by missingAsks". A second planted copy, a boss act
that only armours, is caught by `idleActs`.

## Verification

- `npx tsc -p games/only-skating`: no error in my three files.
- `test/acts.test.ts`: 21 pass. All fifteen parties' engine plants pass on the pack's game:
  - Levy: hits 8/8/8, then 7/7 with one fewer trooper, and coin taken past Block.
  - Provosts: whistled, she cannot ride next turn.
  - Sisters: penance costs more after three tricks.
  - Wrights: a trick is seized.
  - Unbending: armour, then Block on her turn.
  - Attendants: polish leaves 2 of 3 tricks, and the rope closes the spot.
  - Greedyguts: grabbed, she can neither ride nor land on the other foe, and a bite mends.
  - Teeming: a fourth crawler comes in, and the spot is eaten.
  - Owing: a debt unless she landed on him.
  - Licensed: −8 coin on a ride, none on a landing.
  - Huntsman: the net takes a 30-point line and leaves an 18-point one.
  - Mummers: the cue bails through 99 Block.
  - Oathless: Sign Here is in her hand, and the swing is 22, or 28 when she owes two.
  - Forewarned: hidden on a ride, and shown after a landing.
  - Bailiffs: +2 a hit when she owes one, and felling one pays no debt.
- `pnpm yard check --stage T4 --game only-skating` in the lane, run through the keys patch below: all ten checks pass. Verdicts are in `scratch/checks/only-skating/verdicts/T4.json`.
- The whole game suite with the patch and without soak: 387 of 391 pass. The four failures belong to siblings and fail on Act 1 fights too:
  - game.test, Tier 0: "Incoming showed N, but the enemy turn did otherwise after endTurn:land";
  - ride.test, twice;
  - hub.test, which fails to load.
- Every scratch file is in `yard-trunk-lanes/only-skating/scratch/T4/r1/p0/unit-9-acts/`: `patch-keys.sh`, `redirect.mjs`, `vitest.config.ts`, the vitest and check logs, and `research/names/searched.json`.
- Names (LN358) were searched with `names.py` in a scratch copy of the research folder, as debt-fight did, because `docs/.../research` is not my path. Searched: Greedygut, Crawler, Owing Skater, Licensed Privateer, Front Trooper, Crater Attendant, Gorged Crawler, Gallery Attendant, Long Mask, Footsore Trooper, Oathless Knight, Glowing Cleaver and Patience. Only the common words "Crawler" and "Patience" hit works, all unrelated. `research.names-list` passes.

## Contract changes needed (the integrator's)

1. **`content/keys.ts` `fight(k)` returns `caseId(k)` for the page's hyphenated keys, and core refuses the id.** act1, act2, act3 and the pack throw as they load. Fix: `caseId(k.replace(/-/g, "_"))`. The pack and forks units reported it too. Until it is fixed, `acts.test.ts` fails to load under `pnpm game`. With the fix it passes as written, because it names fights only through `fight()`.
2. **act1's *Walking Cathedral* (a1-walker) does no Wrights' act.** It is the simulation's `cathedral`: three hits of 3, then Block 10 and a hit of 7. It seizes nothing and mends no one, so the Wrights' hard fight does not ask "fell the one who holds it". `acts.test.ts` lists it in `KNOWN`. Fix in act1: give *Stained Glass* a `line("seize")`. Then drop the `KNOWN` entry.
3. **The Cook's pot cannot be "22 if she is Grabbed".** No line word or core condition reads Grabbed, and a module's `beforeBlock` only lowers a hit. The pot is built at 8. While Grabbed she lands only on the Cook, so she is still Grabbed at the pot only after a turn she ended with an empty line. What is lost is the cost of an all-cover turn while grabbed. A fix needs a line word that raises this act's hit while she is Grabbed by its foe, for example a status the line puts on the grabber, as debt's Dues does.

## Decisions

| Choice | The alternative | Evidence | How to overrule |
|---|---|---|---|
| The Licensed's plain hit carries no `loot` | `loot` on it, as types.ts's comment lists the Licensed | The simulation's `licensed` hit 7 takes no coin. The page's 4.1 gives them only the fee. | Add `flags: ["loot"]` to *Shot* in act2.ts |
| The Huntsman's net loses a riding line of 25 or more, then he hits 6 | The simulation's hit of 20 on such a line | types.ts `LineState.net` and line-foes' `mark` make the net a bail | Change *Cast the Net* in act2.ts |
| The Forewarned's second act is a plain hit of 8 | The simulation's `blind`, a card off her next hand | The page's 4.1 gives them only the hiding, and the contract has no word for it | Add a line word and use it in *Turn Back* |
| The Teeming bring in up to four of their own (`upTo: 4`) | The simulation's cap of five foes on the board | Core caps by type. Four keeps every Teeming board at five or fewer foes | `summon("crawler", n)` in act2.ts |
| Boss growth: each swing is its own action, ten rounds written out, plus a trait | A `hitBonus` status after the growing act | A status would grow every hit of the boss, where the simulation grows only the one act | act2.ts `SWINGS`, `foeDefOf` |
| Rooms with no simulation case of their party and spot take the party's nearest case | Rooms invented for them | The architect: "its foes the simulation's nearest case of the same party and spot" | `ROOMS2`, `ROOMS3` |
| Midpoint leads: a2-pots and a3-early, the plain fights nearest row 6 | Any pool fight | A map run reads no lead | `act2()`/`act3()` midpoint argument |

## Late notes

As `late-notes.md` stood at my last read (19:05), it held 50 rows, LN257 to LN361. None came while I worked.

| Row | | How, or why not |
|---|---|---|
| LN257 | not mine | T0's: the sixth game exists. |
| LN258 | taken | The parties act on her line: polish, the rope, a grab, the net, the cue, a fee and heave. |
| LN259 | taken | The Levy of Acts 2 and 3 take coin past her Block (`loot`). The Licensed charge a fee while her line rides. |
| LN260 | taken | The Greedyguts and the Cook grab her and bite. The Cook's pot is built (the pot's 22 is open). |
| LN261 | taken | Lord Alabaster, Act 3's boss, heaves the floor, sands her landing and calls Attendants. The Attendants of Acts 2 and 3 polish and rope. |
| LN262 | taken | The Owing push a debt, and the Oathless hand her Sign Here. Both cost later through the debt. |
| LN263 | not mine | The 720 and its let-off are the line's and the debt's, not the acts'. |
| LN264 | not mine | The gods' line is the debt's `tell`. |
| LN265 | not mine | The owner's verdict on Games Workshop. |
| LN266 | taken | No name, figure or text of the theme's setting. Every new name was searched (none is another game's), and `research.names-list` passes. |
| LN267 | not mine | T6's finish. |
| LN268 | taken | No copyright notice anywhere. |
| LN269 | taken | Each foe is its party's trope with the game's own name and moves. |
| LN270 | taken | The collector is Lord Alabaster, named from the story's cast. Nothing names the setting's character. |
| LN271 | not mine | T6's style candidate. |
| LN272 | not mine | T6's style candidate. |
| LN273 | taken | All fifteen parties fight, and each fight asks its party's act, tested in data and planted in the engine (`acts.test.ts`). |
| LN274 | taken | Parties are roles and wants with the game's own names. |
| LN281 | not mine | T6's: the Unbending on a picture. |
| LN282 | not mine | T7's story mends. The Cook's name is read from `story.cast`, so a rename reaches the fight. |
| LN283 | not mine | A4's Act 2 and 3 story faults. |
| LN314 | not mine | T7's style faults. |
| LN315 | not mine | T5's readings. The parties' fights are built so that reading 5 can be measured. |
| LN316 | taken | Every boss act takes health or brings someone in. The foes' unseen growth is gone: only the two bosses' growing acts grow, shown in their intents and traits. |
| LN317 | not mine | The offer is the debt-hub unit's. |
| LN318 | not mine | debt-hub's. |
| LN319 | not mine | debt-hub's. |
| LN320 | not mine | debt-hub's. |
| LN321 | not mine | debt-hub's. |
| LN322 | not mine | debt-hub's. |
| LN323 | not mine | debt-hub's. |
| LN326 | not mine | debt-hub's. |
| LN324 | not mine | debt-hub's. |
| LN325 | taken | Act 2's boss pays a part as it closes: a part stands behind a hard fight or a boss. |
| LN327 | taken | As LN325. |
| LN329 | not mine | T7's 3D stage. |
| LN331 | not mine | T7's beats and scene. |
| LN343 | not mine | T7's 2D stage. |
| LN344 | not mine | Speed's energy is debt-fight's. |
| LN345 | not mine | debt-hub's and docs'. |
| LN346 | not mine | T5's measure. |
| LN347 | not mine | T5's. |
| LN348 | not mine | T5's. |
| LN349 | not mine | T5's. |
| LN350 | not mine | T5's. |
| LN351 | not mine | T5's. |
| LN352 | not mine | T5's reading. Each party's act is built as the page writes it, so T5 can read which ones change her turn's end. |
| LN353 | not mine | T5's. |
| LN358 | taken | Every new name was searched with `yard/tools/research/names.py`, in a scratch copy of the research folder (listed above). |
| LN361 | taken | Each fight's party and spot are its `marks`, capitalised as act1's are. The spot is also `mech.line.spot`. |

## Done

- Built content/act2.ts and content/act3.ts to `ActPack`: 15 foes, 26 fights, 22 leads and two acts. They load into the pack's game, which holds 27 foes and 44 fights.
- Wrote test/acts.test.ts. All 21 tests pass through the keys patch.
- Built the deliberate break and showed `missingAsks` catching it.
- The T4 gate passes on the lane with the patch.

## Open, worst first

1. `content/keys.ts` `fight()` hyphens (contract change 1): until it is fixed, acts 1 to 3, the pack and `acts.test.ts` do not load.
2. a1-walker asks nothing of the Wrights (contract change 2). It is held in `KNOWN` in the test.
3. The Cook's pot at 8, where the page has 22 while she is Grabbed (contract change 3).
