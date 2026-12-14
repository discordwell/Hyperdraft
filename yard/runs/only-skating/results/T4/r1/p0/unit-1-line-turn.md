# T4 r1 p0 unit-1-line-turn: tricks, the landing and the end of the turn

Lane: `yard-trunk-lanes/only-skating/gameplay`. Every path below is under `yard/games/only-skating/`. Nothing is
committed.

## What I built

| Path | What it does |
|---|---|
| `mechanics/line/data.ts` | Parses `mech.line` on cards, foes and fights (`cardLineOf`, cached per definition; `foeLineOf`; `caseLineOf`). `lineCheck` reports: data that does not parse; a face whose operations disagree with its data at a tier; a foe's unknown word to the line; a foe with no party; a fight with no spot; a reader of the kind it counts (promise 5); a starter card with a kind, half turns or Hold (promise 19); a reader of a count a starter card raises (promise 5). |
| `mechanics/line/state.ts` | `initLine`: an empty line at the case's spot, open, with the Hold a new line starts with (Grip while it works, Slate Grip Tape's 1). `freshLine`: empties the line, resets that Hold and Held, and clears the closing in on every foe. |
| `mechanics/line/landing.ts` | `spinTimes`: x1.25, x1.5, x1.75, x4, x4.5 on the built arm. The `curve` arm is a quadratic that reaches x3 at the 720. `countOf` and `trickWorth`: each reader counted at the landing over the whole line, with its step read through line-words' `readerAt`, so fork quick-line's `seven` arm counts what the card says. `landingOf`: count x spin x Patchwork Deck x Air, less sand, then core's `computeHit` on the named foe (so Rattled is in `deals`). `land`: emits `landed` and then `spun`, hits the named foe and then the rest left to right through each foe's Block (only the grabber while Grabbed), takes Rattled off each foe it reaches, records `landedOn`, spends the sand and empties the line. |
| `mechanics/line/cardop.ts` | `trick`: adds the spot's 2 while open, Shrine Nose, Trench Wheels, Cracked Deck, Hook Bearings, Bell-Metal on the switch's spin trick, Brass Kicktail's Block, Organ-Pipe Trucks on a grind with Block; then emits `trick` with the line's count. Also `windUp`, `bailOut` (half the line, newest first), `scout` (the second in a turn takes all three; the `drawOne` arm) and `drawIfRidden`. `canPlay` refuses a grind while Roped and Bail Out on an empty line. `draw` covers fork draw-grows; `afterDraw` covers fork ride-pays' energy arm. |
| `mechanics/line/payload.ts` | `menu`: `land:<uid>` on each foe she may land on, then `ride`, or `""` alone for an empty line. `none`, the end that does least, which the line takes in every state: `""`, `ride`, or a landing where she cannot ride. `problem` gives its reasons in the line's words. `name`: "Land on Fixture Trooper for 6", "Ride on", "End turn". `read`. `cards` is `[]`. No forecast, no grow. `lineTurnEnd` lands or rides, calls `settleFoes`, and ends Whistled and Roped. |
| `mechanics/line/index.ts` | `rules` and `counts` are now plain members. `check` is `lineCheck` plus line-foes' `foesCheck`. |
| `test/helpers/fixture.ts` | The fixture game, built on the scaffold's chassis with the real `line` and `debt`, `CARD_DEFS`, and the twelve parts as relics with empty passives. Foes: a plain foe, a foe with Block, a boss, and the Bailiff. Fights `FX.rail/carry/twins/hard/boss`. Statuses: Rattled, Slowed, closing, plus the modules' Dues and strongbox. Helpers: `FIXTURE_DEFAULTS`, `withLine`, `withTuning`, `withContent`, `plantHand`, `handUid`, `foesOn`, `failsAsExample`. |
| `test/{data,landing,payload,cardop}.test.ts` | 53 tests, all passing. |

## Promises and breaks

Each example is a function of the game it plays. Each break runs the same example on a planted copy, and
`failsAsExample` checks that it fails on one of the example's own expectations, not on an engine error.

| Promise | Test | Break, and what catches it |
|---|---|---|
| 1 | three Ollies move no foe's health; the landing deals 18 | |
| 2 | menu `[""]` on an empty line; `[land:1, land:2, ride]` with one trick; `""` refused; every listed payload commits no card; land and ride each do what they name | a payload whose `cards` lists a card: caught by promise 2 |
| 4 | every order of Pop Out, 50-50 and Boardslide lands 22; Pop Out first lands as Pop Out last | a reader counted as it is played: caught by promise 4 |
| 5 | `lineCheck` finds no reader of its own kind and no reader of a starter count; the seven scalers are plain | Pop Out made a grind: caught by `lineCheck` and promise 5. Mixtape made a flip: caught by promise 5 |
| 6 | 30 lands, 10 fells the first foe, 5 goes into the next foe's Block and 15 into its health | a landing that stops at its foe: caught by promise 6 |
| 11 | x1.25 to x4.5 at one to five half turns; a line of 8 lands 10, 12, 14, 32, 36; `seven20` is 4 with its dated comment, read from the file; a 540 with Bell-Metal is 3 half turns, and a Kick Turn makes it 5 | `seven20` set to 5: caught by promise 11 |
| 19 | the starter holds no kind, no spin and no Hold | a Kick Turn in the starter: caught by promise 19 and promise 5 |
| 26 (the bonus) | a grind at a rail adds 2; a flip there adds none; a closed spot adds none | a spot that pays every kind: caught by promise 26 |
| 27 | the first Scout takes the 540 from Ollie, 540, Brace; the second takes all three | a Scout that forgets the turn's first: caught by promise 27 |

More tests: section 9's 720 (Wind Up, Kick Turn and 360 land 7 at four times, which is 28, and emit `landed` 28
then `spun` 4); Rattled; sand; Air and Patchwork Deck; Grabbed; Bail Out three ways; Crooked Grind; Roped; seven
parts; the new line's Hold; draw-grows and ride-pays; the names and `read`; `none` in four states.

I also ran the gate's `mechanic.contract` on the fixture with the game's plan. It passes in about 1.5 s: members,
both checks, every card's words, the probe's walks and growth order. That run is a test, and so is its break: a
`none` the line refuses fails with `mechanic.read`.

## Found

1. **The contract needs `none` to be taken in every state.** The probe's `holding` walk ends every turn on `none`.
   `""` with a line open failed `mechanic.read` in my first build. `none` is now the ride while a line is open.
   **This changes what intents show.** Core reads intents and Incoming from its forecast on `none`. So while a line is
   open, each intent shows what riding on would cost, at Ridden+1, which is the page's bigger number.
   - `test/ride.test.ts` promise 8 still expects the hit as it stands now. Its `shown[2]` should be `after(3)`, and
     `taken[1]` should equal `shown[1]`, the intent shown before that ride.
   - That test is line-ride's. I did not edit it.
2. **`mechanic.contract` does not read `endTurn.cards` on listed payloads.** A planted `cards` that lists a card
   passes the gate. My promise 2 example catches it, and so does any promise 3 test that checks `cards`. The
   architect's table says `mechanic.contract` catches it; it does not.
3. **`test/ride.test.ts` "a grab ... holds her next turn" fails.** This comes from how foes.ts and ride.ts work
   together. `lineTurnStart` calls `settleFoes` before it resets `landedOn`, so her landing on the grabber last turn
   frees a grab he put on in their turn. Either fix works:
   - reset `landedOn` before `settleFoes` in ride.ts;
   - or free the grab in `land` and drop the `landedOn` test from `settleFoes`.
   Both files belong to other units. I left the grab release in `settleFoes` and did not duplicate it.
4. Line-ride said that Roped must end at her turn's end, not at its start. `lineTurnEnd` now ends it.

## Contract changes I need (the integrator's)

- `LineTuning.parts` has no number for Slate Grip Tape. state.ts keeps `SLATE_GRIP_HOLD = 1`, from section 8's
  words.
- Fork step-720's curve: "three times" is `CURVE_AT_720 = 3` in landing.ts, from 13.3. It belongs in `LineTuning`
  if the forks unit wants to set it by path.
- If line-value's ask for LineState `start` and `taken` is granted, `initLine` and `land` must set them. They do not
  today.

## Decisions

| Choice | The alternative | Evidence | How to overrule |
|---|---|---|---|
| Scout takes "the best" by a stated rule: the rarest, then the dearest at its tier, then the one nearest the top. Ask `T4-pick-shown` is filed with harness. | The player picks | Core has no pause a module can open that takes one of the shown cards into the hand. The T3 simulation also picked by its own table (`base_power`). | When core answers the ask, have `scout` open the pick. `cardop.ts` `bestOf` |
| `landed` and `spun` are emitted before the landing's hits | After the hits, as the architect's header said | The screen and the text game then say the landing, then its hits. The debt hears both at its `turnEnd` either way. | Move the two `emitMech` calls in `land` below the loop |
| Rattled is read through core's takes-more factor on every foe the landing reaches, and the landing takes it off | Only the named foe, as `sim7.py` does | 13.4: "takes half again from the next landing that reaches it" | `land` in landing.ts |
| The fixture states Rattled `ticks: "never"`, since the landing removes it | `sideEnd` | 13.4 | `FIXTURE_STATUSES` |
| The step-720 curve is 1 + a·h + b·h², through a quarter a half turn, up to x3 at the 720 | Draft-3's (1.25, 1.75, 2.5, 3.5) | 13.3 names "three times, on a curve" and no table | `spinTimes` |
| Bail Out takes from the newest tricks. A reader's number as played may go below 0 while its count still adds. | Only plain numbers | Matches the T3 simulation's `shrink_items` | `bailOut` in cardop.ts |
| A Wind Up with no trick under it ends with the turn | It waits for the next line | A Wind Up is no trick, and an empty line does not ride | `lineTurnEnd` |
| A grab by a foe no longer standing does not hold her in the menu | Trust `grabbedBy` until `settleFoes` runs | Otherwise she could have no end of the turn to choose | `grabber` in landing.ts |

## Asks filed

- `T4-pick-shown` (to harness): a card operation that shows n cards and lets the player take k into the hand, so
  Scout the Spot can be the player's own pick.

## Late notes

When I last read `run/late-notes.md`, it held 50 rows, LN257 to LN361. No row was added while I worked.

| Row | | How, or why not |
|---|---|---|
| LN257 | not mine | T0's. |
| LN258 | taken | The turn is the line: tricks in it, a landing that counts them, spin (landing.ts, cardop.ts). |
| LN259 | not mine | The Levy's loot is line-foes' and the acts'. |
| LN260 | not mine | The brutes' grab is line-foes'. The landing honours Grabbed: it lands only on the grabber, with no carry. |
| LN261 | not mine | The collector's acts are line-foes' and the acts'. The landing spends the lord's sand. |
| LN262 | not mine | The debt units'. |
| LN263 | taken | The 720 lands at four times. `seven20: 4` keeps its dated comment, and promise 11's test reads the comment from the file. `spun` carries the half turns. |
| LN264 | not mine | The gods' line is the debt's `tell`. |
| LN265 | not mine | The owner's verdict on the publisher. |
| LN266 | taken | No name, figure or text from the setting. The fixture's names are plain ("Fixture Trooper"). |
| LN267 | not mine | T6's. |
| LN268 | taken | No copyright notice anywhere. |
| LN269 | not mine | The parties' design is T6's. |
| LN270 | taken | No name of the setting's collector appears. |
| LN271 | not mine | T6's. |
| LN272 | not mine | T6's. |
| LN273 | not mine | The parties' acts are line-foes'. `lineCheck` holds every foe to one of the story's parties. |
| LN274 | taken | Keys and names are by role (FOE.plain, FX.rail). |
| LN281 | not mine | T6's. |
| LN282 | not mine | T7's. |
| LN283 | not mine | A4's. |
| LN314 | not mine | T7's. |
| LN315 | not mine | The forks unit's. |
| LN316 | taken | The spot's switch: a trick of its kind adds 2 while open (promise 26's bonus). No unseen growth: the landing deals only the line. |
| LN317 | not mine | The hub's. |
| LN318 | not mine | The debt's `offer` arm. |
| LN319 | not mine | The debt's and T5's. |
| LN320 | not mine | T5's. |
| LN321 | not mine | The hub's. |
| LN322 | not mine | The hub's. |
| LN323 | not mine | The hub's. |
| LN324 | not mine | The hub's. |
| LN325 | not mine | The plan's and the map's. |
| LN326 | not mine | The hub's. |
| LN327 | not mine | The plan's and the map's. |
| LN329 | not mine | T7's. |
| LN331 | not mine | T7's. |
| LN343 | not mine | T7's. |
| LN344 | not mine | Speed is the debt's `afterDraw`. Only fork ride-pays' energy arm is mine (`lineAfterDraw`). |
| LN345 | not mine | The hub's. |
| LN346 | taken | Bell-Metal turns the spin trick `line.bellMetal` names: second (built) or first. Both are tested. |
| LN347 | not mine | T5's. |
| LN348 | not mine | T5's. |
| LN349 | not mine | T5's. |
| LN350 | not mine | T5's. |
| LN351 | not mine | T5's. |
| LN352 | not mine | T5's. |
| LN353 | not mine | T5's. |
| LN358 | taken | I added no player-visible name to the bible. The fixture's names stay in tests. |
| LN361 | not mine | The pack's `marks`. |

## Done

- Built the bodies of data, state, landing, cardop and payload to their headers, plus the fixture game and four test
  files. My files are tsc clean. My 53 tests pass. `mechanic.contract` passes on the fixture.
- Took line-ride's Roped ask. Moved the reader's step onto line-words' `readerAt`, which turned scales.test's
  quick-line test green.

## Open, worst first

1. `test/ride.test.ts` promise 8 expects intents at the current Ridden. Under the contract's `none` they show
   Ridden+1 while a line is open. That test is line-ride's to change (Found 1).
2. `test/ride.test.ts` grab-holds fails on the foes and ride interplay (Found 3). One line in ride.ts or foes.ts fixes
   it.
3. Scout is not the player's pick until ask `T4-pick-shown` is answered.
4. The pack does not load in the lane yet (`invalid CaseId: "a1-knees"` from content/map.ts), so I have not run
   `lineCheck` or the gate on the real pack. The fixture holds the same 31 cards and passes both.
