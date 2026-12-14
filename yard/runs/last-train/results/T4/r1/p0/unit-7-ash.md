# T4 r1 p0 unit-7-ash: the risk module `ash`

The lane is `yard-trunk-lanes/last-train/gameplay` (`pnpm yard stage where T4 --game last-train`). Paths below are from
`yard/games/last-train/`. Nothing is committed.

## What I wrote

| Path | What it is |
|---|---|
| `mechanics/ash/index.ts` | `ash` built to its header: `init`, `hooks.turnStart`, `hooks.turnEnd`, `value`, `counts`, `check`, `rules`, `observe`, `narrate`, `tell`. The exports the architect named are kept; `ashValue`, `ASH_COUNTS`, `ashNarrate`, `ashTell`, `burnOf`, `cindersNow`, `CARD_WORTH`, `FOE_HP`, `BLOCK_HP` are added for the tests. |
| `test/helpers/ash-fixture.ts` | The scaffold's chassis, the Cinder, Spark Arrestor and Asbestos Gloves as relics, and a stub defining module with the train's id. Its payload names what its whistle emits: `"hb:3"`, `"throw:1"`, `"fell"` (every foe felled), joined by commas. Its Heat moves every turn, so L62 guards a live state. |
| `test/ash.test.ts` | 28 tests: promises 10 and 11, five breaks, the leaf value, the count, the words, `ash.check`, and `mechanic.contract` run on the fixture. |

## The module as built

- **Whistle** (`turnEnd`): each heard `highball` owes its n, less 2 with Spark Arrestor, never below 0, highball by
  highball. Each heard `throw` owes its n whole. Then the Cinders in the hand go to `burning` (none under fork F2's
  `stay`). A whistle that ends the fight bills nothing.
- **Next start** (`turnStart`, before the train's start and the draw): each Cinder in `burning` burns. It is exhausted,
  and Daisy loses 2 (1 with Asbestos Gloves) through `loseHp`, credited to the Cinder card. Then the owed Cinders land
  on top of the draw pile, created as core's `addJunk` creates junk (with `cardGained`), and `thrown` adds them.
- **Value at the leaf**: minus each burn owed, minus `CARD_WORTH` (4.3 health) for each Cinder owed. A won leaf is
  worth 0.
- **Count** `cinders`: the Cinders in the draw pile and the hand. Its sentence and claims are from 12.4. `set` lowers by
  burning the hand's Cinders first. It raises by landing new Cinders, which are billed.
- **Words**: between the whistle and the next start the line is "2 Cinders on your next draw; 1 will burn for 2."; in
  the turn, "Cinders: 3. Each one in your hand when your turn ends burns for 2." Events are `thrown`, `burned` (one per
  Cinder, about its card) and `landed`.
- **check**: the content has the Cinder, it is Junk and it leaves at the fight's end; the tuning is whole and at least
  0; the gloves' burn is no higher than the plain burn; `cinders` is `burn` or `stay`.

## Promises and breaks

| Test | What it shows |
|---|---|
| promise 10 | `hb:3` puts three Cinders on top of the next draw, landed before the draw. The one held at the whistle burns for 2 at the next start, before the draw. A whistle that wins the fight bills nothing. No Cinder remains in the deck, and the next fight starts owing none. |
| break: a Cinder held and never billed | caught by promise 10 |
| promise 11 | Ten turns, each ending on a highball. The train's JSON is compared before and after every `init`, `turnStart`, `turnEnd`, `value`, `observe` and count `read`; the engine's L62 comparison runs under it. |
| break: an ash that takes 1 Heat | caught by promise 11, and by the engine's own L62 comparison at the first start |
| break: the ash writing the train's Heat | caught by `mechanic.contract`'s probe (`mechanic.risk-wrote`, L62), both as it first bills and on its third burn, so the probe reaches the ash's bills |
| break: an ash whose `writes` names the train | caught by `contractFaults` (`mechanic.risk-writes`) |
| break: Spark Arrestor taking the owed below 0 | caught by the arrestor example (owed read at the leaf: `hb:1` → 0, `hb:3` → 1, `hb:1,hb:3` → 1, `hb:2,throw:1` → 1) |
| break: a Cinder that stays past the fight | caught by `ash.check` and `mechanic.contract` (`mechanic.ash.cinder`) |
| also | Asbestos Gloves burn for 1; fork F2's `stay` arm (held Cinders stay, cost nothing); an act's throw is billed whole |

## Verification

- `vitest run games/last-train/test/ash.test.ts --project game`: 28 pass in about 150 ms. `mechanic.contract` on the
  fixture passes in about 85 ms, so its two tests are not tagged `sweep`.
- `tsc -p games/last-train`: no error in my paths. Three errors remain in `test/pack.test.ts`, which is the pack unit's
  file while the scaffold's `content/index.ts` is being replaced.
- `belongs.py check` on my three files: clean.

## For the integrator

1. Neither `Mechanic<AshState>` nor `train` (`Mechanic<TrainState, TrainRun>`) can be assigned to core's plain
   `Mechanic` under `exactOptionalPropertyTypes`. The fixture casts (`ash as unknown as Mechanic`), and the pack's
   `rules.mechanics` will need the same cast.
2. `ash.rules` states 3.6 (`ash.throw`, `ash.burn`, `ash.gone`, `ash.apart`). `words.ts` `trainRules` is to cover
   3.1 to 3.8. If it states 3.6 too, the wiki prints it twice, so leave 3.6 to the ash.
3. The pack must deal `CINDER_DEF` (otherwise `mechanic.ash.cinder` fails) and must use the relic ids `keys.ts`
   `fitting("spark_arrestor")` and `fitting("asbestos_gloves")`, which the ash reads.
4. The ash hears only the train's `highball` and `throw` events, with `by: "train"`, as `types.ts` describes them.

## Decided in this seat

| Choice | The alternative | Evidence | How to overrule |
|---|---|---|---|
| A Cinder owed costs `CARD_WORTH`: the starter's mean Play, (6 × 0.6 + 5) / 2 = 4.3 health, computed from `KINDS` and `STARTER` | The run's deck's mean, priced card by card at value time; or the sim's price of a Junk in the window (about 2.2) | The header asks for "a figure the unit states with its reason". X4-contract says to size from the rules. The starter is what the next hand holds before anything better is built. | `ash/index.ts` `CARD_WORTH` |
| A Cinder in `burning` that is already exhausted at the next start burns nothing | Bill every Cinder recorded | A Cinder costs health once, as it burns away. A count taken to 0 must stop the burn. | `ash/index.ts` `stillBurns` |
| A count lowered by `set` burns the hand's Cinders first | The draw pile's first | Ash Hopper, Spark Shower and Clinker's Rake burn from the hand | `setCinders` |
| The narration shows the count in the turn ("Cinders: 3. Each one in your hand when your turn ends burns for 2.") | Only the header's owed-and-burning line | The ash bills at the turn's start, so at every decision point the owed and burning numbers are 0 and that line would never show | `ashNarrate` |
| No `scales` on the ash | `scales: () => []`, as beast's dare | `moduleScalesOf` takes the union of both modules, and the train states every card (Cinders in your hand included) | add the member |
| Rule id `ash.apart` | `ash.train` | No key carries a word of the title (the architect's rule) | `RULES` |

## Late notes

As `late-notes.md` stood at my last read: LN209 to LN225 and LN275 to LN290, 30 rows. None came while I worked.

| Row | | How, or why not |
|---|---|---|
| LN209 | not mine | The session's: who builds the game. |
| LN210 | not mine | The story's hero and plot. |
| LN211 | not mine | The ash names nothing. Its three narration lines are rule lines, kept plain. Puns belong to the pack's and A3's names. |
| LN212 | taken | Fork F2's other arm (`cinders: "stay"`) is built and tested so T5 can read it. The Cinder's price at the leaf is sized from the rules and stated. |
| LN213 | not mine | Heat and Pick-ups are the train's. |
| LN214 | not mine | Play or lay is the train's payload. |
| LN215 | not mine | The run's order is the train's. |
| LN216 | not mine | The owner's three are the train's cards. |
| LN217 | not mine | The owner's five are the train's cards. |
| LN218 | not mine | Thinning the deck is the train's coupling. |
| LN219 | not mine | Foes on the train are the foes unit's. |
| LN220 | not mine | Bosses are the pack's. |
| LN221 | not mine | T6's look. |
| LN222 | not mine | T6's and T7's drawn train. |
| LN223 | not mine | The train that plays itself is fork F3's and T5's. |
| LN224 | taken | The overload is the highball, and its price is the ash: Cinders in the next hand and a burn for each one held. Both are priced at the search's leaf so a player weighs each overload (promises 10 and 11). |
| LN225 | not mine | The owner's verdict on the idea. |
| LN275 | not mine | T7's Act 1 story pieces. |
| LN276 | not mine | T7's slice words. |
| LN277 | not mine | The races are the pack's foes. |
| LN278 | not mine | A4's Act 3 names. |
| LN279 | not mine | T7's style faults. |
| LN280 | not mine | The four numbers are the forks unit's. |
| LN284 | not mine | The Town and the Berth are the train's. |
| LN285 | not mine | Ash Hopper's arm is a card rule the train's acts do. The ash's own fork, F2, is built (LN212). |
| LN286 | not mine | The hook, model and last-run counts are the train's. |
| LN287 | not mine | T5's measure. |
| LN288 | not mine | T5's players. |
| LN289 | not mine | T5's. |
| LN290 | not mine | T7's fifth paint. |

## Done

- Built `ash` to its header with every member the brief names, the fixture, and 28 tests: promises 10 and 11, five
  breaks each caught, and `mechanic.contract` passing on the fixture.

## Open, worst first

1. The ash has run only on its fixture. On the real pack it waits for the join: the train's bodies, the pack, and
   `pnpm sim:counts`, which the value unit runs, to read the Cinders count's claims in play.
2. `CARD_WORTH`'s size has been checked by behaviour only in the joined game, by the value unit's test that the
   reference player highballs through Drag 2, which reads the ash's price too. If that player never highballs, a
   too-high `CARD_WORTH` is the first suspect.

## Not done

- No run on the real pack; no confirm seeds.
