# A3 r1 p1: author-11-p-trophies, the part P-trophies

Seat `author-11-p-trophies`, stage A3 (the pool) of `beast`, round 1, part 1, shape `author`. Lane: the gameplay lane of
beast (branch `yard/beast/A3`), uncommitted for the stage's end. My paths: `yard/games/beast/content/relics.ts`,
`yard/games/beast/mechanics/cage/trophies.ts`, `yard/games/beast/test/pool/trophies.test.ts`. Notes:
`run/notes/A3-r1p1-author-11-p-trophies.md`.

## 1. What is built

- **Every trophy's relic** (`content/relics.ts`). All 56 of the skeleton's trophies are relics of the pack, at the
  skeleton's names and rarities: 17 common, 19 uncommon, 11 rare, 9 boss, none on Nan's shelf (Knitting Basket and Tea
  Cosy wait on ask `A3-run-trophies`). Party Popper moves to uncommon and The Bullhorn to boss (synthesis 6). No relic
  carries words written by hand (TT-0.3): each is worded by the module or family that builds its rule.
  `engine.text-from-data` now reads all 56 as worded from their data.
- **The numbers.** `TROPHY_NUMBERS` holds the numbers of the 20 trophies this part builds. Each relic carries its entry as
  its `mech`. The rule and its words read the same table.
- **Core's passives** for the four that core acts:
  - Snack Bag heals 4 after a fight won (`caseClosed`).
  - Clipboard draws 2 as each fight starts (`encounterStart`).
  - Sticky Note keeps the leftmost card (`endOfTurnKeep`).
  - Reading Glasses gives Read one card more (`economy studyUpgrades +1`).
- **Nan's opening.** `NAN_TEN` holds the skeleton's ten opening trophies. Until ask `A3-nan-draw` lands, `NAN_THREE` is
  The Biscuit Tin, Old Boombox and Toolbox (synthesis 6). `content/index.ts` `firstChoice` reads `NAN_THREE` unchanged.
- **The 20 trophies on the cage's shared counts** (`mechanics/cage/trophies.ts`). Each is built at a point of
  `ops/family.ts`, with its words from data and its worth for a fight:

  | Point | Trophies |
  |---|---|
  | `init` and the first turn's start | Old Boombox, Toolbox, The Tally Wall, Studio Audience |
  | every turn's start | Night-Vision Camera, Echo Chamber's carried noise, Teleprompter |
  | `turnEnd` | Echo Chamber's carry |
  | `loud` | Second Camera's price |
  | `afterNoise` | Whistle |
  | `aim` | Prop Box, The Seeker's Lamp |
  | `push` | The Seeker's Lamp's price |
  | `ran` | Clicker, Foam Finger |
  | `door` | Hard Hat, Folding Chairs (2 bars a head, no cap; fixer F1), Turnstile |
  | `burst` | Catch and Release |
  | `calmed` | Laugh Track |
  | `cut` | Gaffer Tape |
  | `holdPrice` and `held` | Late Checkout |
  | `hypeRead` | Second Camera |

  - Prop Box counts and names the cage's one list of statuses and marks (rules.ts `STATUS_LIST`, TT-0.4). It counts
    every mark that list gains.
  - Each act that changes a number is told by its own event, `trophies:<key>`, in one line, for example "Hard Hat: you
    gain 4 Block."
  - The family's `value` prices Echo Chamber's carried noise at a leaf, at the noise readers the deck holds.
  - The four core trophies are worded from their passives, and their worth is 0 (see Decisions).
- **Words, as rendered.**
  - Rendered: "Each door leaves 2 bars standing for each head it shuts on.", "A thing's cut takes half the bars it
    would, rounded down.", "A Read stop makes 4 cards better, not 3."
  - The boss trophies state their price after "Price:", as the other boss trophies in the pack do.
  - All 56 relics render as sentences.
- **Asks to graphics.** One for each trophy's picture: `A3-trophy-<key>`, 24 of them. One more, `A3-aim-lift`: an aimed
  card's face should draw the Loud and Fright that Second Camera, The Seeker's Lamp and Prop Box add (B5.29-page-says;
  synthesis 10).
- **Art handoff.** Written again into the run folder, with `--out` from the lane: `run/art-handoff.md`. The handoff
  another part wrote at 17:26 already held these relics, so its own change list reads 0 added. Against the committed
  handoff, the change list is 41 relic keys added and none dropped:
  - Common: `relic.beast_boombox`, `relic.beast_clicker`, `relic.beast_toolbox`, `relic.beast_hard_hat`,
    `relic.beast_snack_bag`, `relic.beast_clipboard`, `relic.beast_night_vision`, `relic.beast_creepy_doll`,
    `relic.beast_bedtime`, `relic.beast_glow_stick`, `relic.beast_poker_chip`, `relic.beast_gift_bag`,
    `relic.beast_donation_box`.
  - Uncommon: `relic.beast_whistle`, `relic.beast_laugh_track`, `relic.beast_catch_release`, `relic.beast_foam_finger`,
    `relic.beast_folding_chairs`, `relic.beast_gaffer`, `relic.beast_tally_wall`, `relic.beast_prop_box`,
    `relic.beast_sticky_note`, `relic.beast_velvet_rope`, `relic.beast_name_tags`.
  - Rare: `relic.beast_teleprompter`, `relic.beast_studio_audience`, `relic.beast_echo_chamber`,
    `relic.beast_turnstile`, `relic.beast_reading_glasses`, `relic.beast_night_light`, `relic.beast_blackout`,
    `relic.beast_collector_shelf`, `relic.beast_prize_wheel`.
  - Boss: `relic.beast_second_camera`, `relic.beast_seekers_lamp`, `relic.beast_late_checkout`, `relic.beast_clown_car`,
    `relic.beast_commentary`, `relic.beast_prize_budget`, `relic.beast_found_footage`, `relic.beast_clearance`.

## 2. Tests and checks

- `test/pool/trophies.test.ts`: 38 tests, all pass.
  - The contract's four kit tests: shape, rule and words, and every relic present at its rarity.
  - The relics: keys, names and rarities, no hand-written `says`, `mech` equal to the rule's numbers, passives only on
    the core four, Nan's three and ten, every relic worded.
  - Each rule played through the cage's own rules on a fake room, with a test that no trophy acts unless held. Gaffer
    Tape is also played in the engine: the fixture's guard cuts 2 bars, or 1 under Gaffer Tape.
  - The words: each one holds its numbers, says its share and its game words, and tells a line that names it.
  - The worth: positive for each of the 20. For the core four it is 0, and their passives carry their weight in the
    policy.
  - The core four played in the pack:
    - Clipboard: the first hand is 2 cards larger.
    - Sticky Note: the leftmost card stays in the hand.
    - Snack Bag: a won fight heals 4 more.
    - Reading Glasses: `economyValue` of `studyUpgrades` is 4.
  - Toolbox and Old Boombox at a pack fight's first turn.
- In the lane: `tsc -p games/beast/tsconfig.json` is clean, and so is the client test tsconfig. These checks pass:
  `mechanic.contract`, `engine.text-from-data` (56 relics worded from data), `engine.player-text-words` and
  `content.owner-numbers`.
- Smoke run: 600 pack fights, every case, 12 seeds, Hard, with the greedy and the random players, holding this part's
  24 trophies (the script is in my scratch). No step threw. Every trophy with a line fired in play. The first-turn four
  fire inside `encounterState`; the tests cover them.

## 3. Decisions

| What | The alternative | Evidence | How to overrule |
|---|---|---|---|
| Every relic drops `says` (TT-0.3), the probe's fifteen too | Keep the probe's `says` until their builders word them | TT-0.3 says relics.ts drops `says`. The cage and the dare now word all fifteen, and `engine.text-from-data` fails a `says` that differs from its module's words | Put `says` back on a relic in `relicDefOf` |
| The four core trophies state no module worth (0) | State their health a fight as module worth | The run policy already weighs a relic's passives (sim `relicFeatures`: Clipboard's draw, Snack Bag's heal). Module worth would add `misc` on top and count each twice, which biases Nan's opening toward Snack Bag and Clipboard | Return a worth in `TROPHY_RULES` for the four |
| A trophy's numbers live in content/relics.ts `TROPHY_NUMBERS`, carried as `mech`; the rule reads that table | Rules read `RelicDef.mech` off the game | A point is given no game (ops/family.ts). One table read by both the rule and its words cannot part from either | Pass the game or the relic data to the points (contract change) |
| The fight-start trophies act with the first turn's start, not at `init` | Act at `init` | The cage's turn start sets the big noise to none, so Old Boombox must land after it. One moment for all four keeps the telling in one place, as The Biscuit Tin's line does | Move them to `init` (Old Boombox cannot move) |
| Teleprompter draws at the cage's turn start, which comes before the deal. Its words say "at the start of each turn", not "after the deal" | Draw after the deal | The cage has no `afterDraw` hook (P-rules' index.ts). The hand ends the same, its cards and the five | Add `hooks.afterDraw` to the cage and a point for it |
| Second Camera doubles the Hype a card reads without spending it; a card that spends Hype spends what he has | Double the Hype spent | rules.ts `spendHype` spends `s.hype`. Its words say so ("without spending it"), so they are true | Make `spendHype` read `hypeRead` (P-rules) and drop the clause |
| Prop Box reads rules.ts `STATUS_LIST`, the cage's one list (TT-0.4) | A list of its own | One list means Never Seen This Before and Prop Box cannot part | Give Prop Box its own list |
| Night-Vision Camera finds hiders at every turn's start | Only at the fight's start | A thing called in later hides too. Its words, "Every thing that hides shows its intent.", are then true | Act on turn 1 only, and reword |
| The boss trophies say their price after "Price:" | No label | The pack's other boss trophies use it (Clown Car, Running Commentary, Prize Budget). The label tells the player which part is the cost (P1) | Drop "Price:" from the three texts |
| One graphics ask per trophy (24) | One ask for all | Cards file one each ("one a card"), so each picture closes on its own | Merge the asks |

## 4. Open, worst first

1. `test/probes-r7.test.ts` finding 6 (P-rules' file) fails on the four core trophies: their module worth is 0 by the
   decision above. The integrator's fix: in that test, read a relic with passives by its passives. Leave it out of the
   module-worth asserts, and check `relicFeatures(def, 15, PRIOR_RATES, 0, pack)` has a feature above 0, as
   `test/pool/trophies.test.ts` does.
2. The nine boss trophies are never offered in the one-act pack, so the fire census will list them. The integrator names
   each in `bible/plan.ts` `unfired` with "offered after a boss once A4 writes the acts" (`G2-boss-trophies`). The A3
   half of that ask is built: 9 boss trophies stand in the pool. The ask stays open for A4.
3. `A3-aim-lift` (graphics): an aimed card's face does not draw the Loud and Fright that Second Camera, The Seeker's
   Lamp and Prop Box add.
4. The pack's words say "read: make three cards better" (content/index.ts `dayOffAction.study`, P-rules). Under Reading
   Glasses, Read makes four. The line should be worded from `economyValue`, or drop the number.
5. The client's own lines still describe the probe's trophies (client/cage.tsx: The Padded Cage "uncornered this time",
   The Old Padlock "only the bars it needs", Stunt Mat "the first forfeit"). That is the client's, a graphics ask from
   P-rules and P-dares.
6. Opening draws three of ten only once ask `A3-nan-draw` lands (LN364).

Seen in the lane and not from this part: `words.test.ts`, `examples.test.ts` (Bump in the Night's new number),
`rules-file.test.ts`, `pool/build.test.ts`, and the client's `engine`, `words` and `facts` tests fail on other parts'
cards and rules. I did not attribute the client's scripted-frame failures.

`T5-second-route` is this stage's to close and the integrator's (contract decision). This part leaves it open.

## 5. Left

- The fire census, the routes, the dud census and the pool census on the joined pool: the integrator's.
- Each trophy's picture: 24 asks to graphics, `A3-trophy-<key>`.

## 6. Late notes

131 rows (LN6 to LN416, S1-Q1, S1-Q2), read at the start, at each append to my notes and before this report. None came
while I worked. Taken here: LN176, LN183, LN247 and LN256 (the trophy pool past the probe's 15, with makers on every
shared count and on the block); LN364 (Nan's ten listed, three of them offered until `A3-nan-draw`); LN200 (no picture
made, an ask each); LN229 and LN172 (no count added to the screen); LN124 (the words say trophy and prize money); LN412
(no question raised about a name). The result lists each row.
