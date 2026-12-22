# T4 r1 p0: fixer

I fixed the verifier's findings 1 to 6, its sixteen untested rules, and the integrator's open items 1 to 5, each at its
cause. Each fix has a test, and each test failed under a break that undid its fix: 25 breaks, all caught. Finding 7
(words that mean two things) and the integrator's items 6 and 7 stay open, with the reasons below. Finding 8 and ask
T4-grow-orders are the harness's: I filed ask T4-promise-title for finding 8.

A bare path is under `yard/games/pelagic/`. Core, protocol and test paths start `yard/packages/`.

## The fixes

| Finding | Cause | Fix | Test |
|---|---|---|---|
| Verifier 5, LN2017: a "this round, your followers" pump missed a follower that joined later | The pump was stamped on the followers standing as it was played | A pump to all is the floor's: `FallState.floorPump`, read through `pumpOf` wherever power and toughness are read (floor, value, observe), cleared as a turn starts. A pump to one picked follower stays on it | `test/floor.test.ts` "promise 31: a card's pump to all her followers this round marks a follower that joins after it, and it strikes with it" |
| Verifier 1, integrator 2: Mussel Shell did nothing | No rule of core raised a run's most health | Core `RelicDef.maxHp`, applied in `giveRelic` (`packages/core/src/run/rewards.ts`), the one path rewards and the shop take, with the health to match. The pack and the fixture set it through `content/keepsakes.ts` `keepsakeCore` | `packages/core/test/run/relic-max-hp.test.ts` (both tests); `test/game.test.ts` "Mussel Shell taken raises Maren's most health by its rule's number, and her health with it" |
| Verifier 3, integrator 1: F7's `lasting` arm was read by nothing | No lasting Black Water existed | A clause `inkLine` (types, cardop, data, words, scales, value, terms), `FallCard.lasting` faces read by `faceOfTier` under the arm, and the hit at the fall's turn end (`mechanics/fall/round.ts`). Black Water's lasting form: "this fight, each turn you ink after a follower of yours strikes, the hunter takes 2 for each ink this fight"; practised, it draws one too | `test/cardop.test.ts` "F7's lasting Black Water: each turn she inks after a follower struck, the hunter takes 2 for each ink this fight, and no other turn" |
| Integrator 1: F9's `whisk` arm was read by nothing | No module kept the two looks out of offers | The arm sets Feather Star and Pick Through to `special` rarity (`bible/forks.json`), which core's offers skip | `test/game.test.ts` "F9's whisk arm leaves Whisk the pool's one look: no offer deals Feather Star or Pick Through, and the built arm does" |
| Verifier 2: the shop did not lean, and promise 21's shop half held only in a test | LN2068a gives the shop's shelves to the trunk, and `shopWeight` and `shopMissing` had no caller | Promise 21 now names what is built: a fight's offer, a hard fight's take, a prize's card and an Unknown's pick (dated comment in `bible/plan.ts`). The dead `shopWeight` and `shopMissing` are deleted. F12 `shop-lean` moves to the job's `lacks` until the trunk's shelves land, so the forks are 32 | `test/lean.test.ts` promise 21's example, now on the module's own `offerWeight`; `test/forks.test.ts` reads `lacks` |
| Verifier 4: the deck foe paid with Bold, so a player held it at mana 0 | `rivalMana` read Bold, and its deck had no sources | Four sources in its deck. It lays at most one a turn from its hand as it draws, and pays one for each laid (`mechanics/fall/rival.ts`). Rules `rival-source` and `rival-pay` say so. `FallView.rivalSources` and a narrate line show its sources | `test/rival.test.ts` "in play, a player who keeps Bold at 0 still meets its Strike 5 once it has laid a source", promise examples and two breaks; `test/observe.test.ts` |
| Verifier 6, integrator 3: the text game showed no cost or body | The game has no energy, so core's `cost` is null, and a card's words carry no cost | Core `Mechanic.cardHead` and `CardFaceView.head` (`packages/core/src/mechanic.ts`, `observe.ts`); protocol prints it in place of the energy cost (`packages/protocol/src/text.ts`); the fall's `fallCardHead` says "1 mana + 1 Drift, 2/3 follower", "1 mana, trick" or "source" | `test/pack.test.ts` "the text game's hand names each card's cost and kind, and a follower's body, by its name"; `packages/core/test/run/one-form.test.ts` "is on no face of a game whose modules say none" |
| Integrator 4: a boss's keepsake was rolled from both bosses' keepsakes | Core's boss pool is every boss relic | Core `RelicDef.acts`, read by `relicPool`. Bill Chip is Act 1's (Broadbill), the Scrap of Glim's Light Act 2's (`content/keepsakes.ts`) | `packages/core/test/run/relic-acts.test.ts` (both tests); `test/game.test.ts` "each boss gives its own keepsake: Bill Chip at Act 1's boss, the Scrap of Glim's Light at Act 2's" |
| Integrator 5: a source beyond the basic could be practised, and nothing changed | Core's Study skipped only `basic` cards; a source has one form | Core `CardCommon.oneForm`, read by the Study (`packages/core/src/run/off-duty.ts`). The pack marks every source that is not basic (`content/index.ts`) | `test/game.test.ts` "a Rest offers to practise no source: the basic ones are the setting's, and the rest have one form"; `packages/core/test/run/one-form.test.ts` "is never offered by the Study; every other card is, as before" |

The sixteen rules no test held are now in `test/rules.test.ts`, each through a card played or a turn ended:

| Break | Test |
|---|---|
| P3d | "promise 3: in the pack, a draw draws nothing while ten cards are in the hand" |
| P6c | "promise 6: a guard a Gape strike kills is swallowed and leaves nothing in the fall; a plain strike's sinks" |
| P9b | "promise 9: a kin blocks a striker it kills and lives through before a bigger one that would kill it" |
| P9d | "promise 9: when every striker it kills would kill it, a kin blocks the biggest" |
| P9c | "a kin Dazzle dazzled blocks nothing this round, and the striker it would have blocked reaches the hunter" |
| P13d | "promise 13: a Bold hunter's strikes carry Through past the guards" |
| X1 | "a Glow card played makes the floor glow this round" |
| X5 | "an At glow strike lands only while the floor glows" |
| X7 | "a Beckon strike with no guard set pulls her smallest free follower in front of it" |
| X20 | "a kin Grab grabbed does not act this round" |
| X4 | "Pick Through draws only after a look this turn, not one the turn before" |
| X13 | "Glass Bottle feeds the fall on the fight's first death alone" |
| X17 | "Hot Light vents one for each Shoal follower she has" |
| X18 | "Curl Up practised: the follower it covers eats one as the next turn starts, once it lived" |
| X22 | "Lantern Shark: three Shoal followers striking together bring a fry" |
| X23 | "Pyrosome vents one only when two other Shoal followers strike with it" |

## The breaks

Each break ran on a copy of the lane against both test projects. The verifier's sixteen used its own edits. My nine
undid my fixes: the floor's pump stamped again, Mussel Shell's `maxHp` unread, the whisk arm's rarity sets removed, the
lasting clause storing nothing, the deck foe laying no source, the lean unwired from the module, no `cardHead`, `relicPool`
reading no acts, and the Study practising a card of one form. All 25 were caught, each by the test named above.

## Decisions

- **Mussel Shell as a core field, not a reworded keepsake.** The keepsake's "+6 most health" is the design's (8.3).
  Core's `maxHp` on a relic, applied in `giveRelic`, serves it in one place. Evidence: rewards and the shop both give a
  relic through `giveRelic`. To overrule: the owner rewords the keepsake, and `maxHp` goes.
- **F9 by rarity sets, not a module reading.** The forks already apply `sets` to content paths, and core's offers skip
  `special`. No module code reads `stacking`. To overrule: name a module reading, and the two sets go.
- **Promise 21 restated, F12 in `lacks`, the shop weight deleted.** LN2068a forbids building the shop's shelves in core
  at T4, so nothing could call `shopWeight`. A promise must say what is built. To overrule: the trunk's shelves land,
  and promise 21 and F12 come back with a weight the shop reads.
- **Black Water's lasting form, practised, adds a draw.** A practised card adds a clause (promise 27). To overrule: name
  another clause.
- **The deck foe pays with sources it lays.** Synthesis 10 gives the foe a deck of its own, and LN2081 puts its ramp on
  a deed. Its strikes still take Bold, as the hunt's do. To overrule: say its mana is another count.
- **The card head is a module's words, not the card's.** The words stay the rules alone (8.1), so `cards.words` and
  the look-alike checks read what they read before. To overrule: put cost and body in the words.
- **Boss keepsakes by act.** Core keys the boss roll by act already (`rngKeys.bossRelics`). A relic names its acts,
  and each act has one boss. To overrule: give a boss case its own relic list.
- **Sources take `oneForm`, not practised forms.** 11.6 gives no source a practised form. To overrule: design six
  practised sources, and the mark goes.
- **Finding 7 stays open.** Each word's two senses reach files other stages own or the plan's own words: "Rest" is the
  story's page key (`bible/story.ts`), "Glow" is the design's colour, and "bite" for food eaten is in promises 7 and 8
  and `plan.scalesSaid`. LN450's check (`content.one-word-one-meaning-census`) is not built. To overrule: the words stage
  renames them, or the owner names the new words.

## For the trunk's shelves and ranges

When the trunk's pay ranges and second shelf land, Pelagic's content to set is 11.5's: a fight pays 10 to 20 catch, a
hard fight 25 to 35, a boss 95 to 105 (now flat at 15, 30 and 100). The shop shows seven cards: drawn by the shop's lean
(the fall's tuning keeps `lean.shop` and `lean.missing` for it), one of a colour the deck lacks, and one of Maren's own.
Promise 21 and F12 `shop-lean` come back with that shelf.

## Core changes and LN2066

LN2066 asks each core change to sit in a commit of its own with a test that a game not using it plays as before. I do
not commit. The four core changes are in separate places for the integrator to commit one by one, each with its test
of the other games: `RelicDef.maxHp` (`relic-max-hp.test.ts`, "a relic without it changes neither, as before"),
`RelicDef.acts` (`relic-acts.test.ts`, "a relic that names no act is in the pool at every act, as before"),
`Mechanic.cardHead` and `CardFaceView.head` (`one-form.test.ts`, "is on no face of a game whose modules say none"), and
`CardCommon.oneForm` (`one-form.test.ts`, "every other card is, as before").

## Asks

- `T4-promise-title` to harness: engine.promise-examples counts a comment as a promise's example (finding 8).
- `T4-card-head` to graphics: the client shows `cost` alone, so a pelagic card shows no cost; show `head`. The fall's
  view also gains `rivalSources`.
- `T4-one-form-study` to harness, beside `T4-basic-study`: the sim prices a Study by its own count of cards it could
  practise, which does not read `basic` or `oneForm`.

## Late notes

I read `run/late-notes.md` at the start, at each append to my notes, and before finishing: 85 rows, LN2001 to LN2085,
unchanged each time. The rows placed at T4 that this round's fixes touch are taken: LN2017, LN2032, LN2039, LN2046,
LN2053, LN2060, LN2063, LN2066, LN2067, LN2068, LN2073, LN2075, LN2078, LN2079, LN2080, LN2081, LN2083 and LN2084.
LN2020 is not mine (LN2022: The King Below's own coordinator mends it). Rows placed at other stages are not mine.

## Done

- The verifier's findings 1 to 6 and its sixteen untested rules, and the integrator's open items 1 to 5, fixed with
  tests.
- 25 breaks run, all caught.
- `docs/yard/pelagic/mechanic/as-built.md` updated: the rows the fixes touched, and the open faults.
- Asks T4-promise-title, T4-card-head and T4-one-form-study filed.
- Typecheck clean on pelagic, core, protocol and sim.
- Two protocol truth tests held their own limits of 6 and 5 seconds, which their 150 encounters fill: `drunk.test.ts`
  takes 5.4 to 6.1 s alone, with my core change and without it, and `turn-energy.test.ts` took 7.2 s under a full run.
  Each now waits the project's 60 seconds, as the trunk's mend `7ce111dd8` did for `properties.test.ts`.
- Tests: pelagic, core and protocol, both projects: 1397 pass. The pelagic suite alone: 495 pass.
- Gate: `pnpm yard check --stage T4 --game pelagic` passes all ten checks in the lane.

## Open

- Finding 7: "bite", "rest" and "Glow" each mean two things (LN450). Worst 1. For the words stage.
- Integrator 7: the contract's keys hold hyphens, which core's ids refuse; `idOf` turns each into an underscore. It
  works, and a rename is churn across every key. Worst 1.
- Integrator 6: an Unknown's way that starts a fight at once, and one that gives a tip, are not built (asks `T3-ways`,
  `T3-page`; LN2066 (4)). Worst 1.
- The client shows a card's `cost` alone, so a pelagic card there shows no cost or body until graphics takes ask
  T4-card-head. Worst 2.
- The sim prices a Study by its own count, which counts basic and one-form sources (asks T4-basic-study and
  T4-one-form-study). Worst 1.
- Finding 8 (ask T4-promise-title) and finding 9 (ask T4-grow-orders) wait on the harness.
- The shop's shelves and the catch ranges wait on the trunk (LN2068a); F12 waits in the job's `lacks`.
