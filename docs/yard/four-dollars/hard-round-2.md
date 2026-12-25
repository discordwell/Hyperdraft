# What Hard asks from Act 2 on

Written on 2026-12-25, before any of it was built. Three packages, each for one builder, with nothing left to decide. `room-turns.md` gave nine rooms a question for a turn that is already won. This page is about what lies between the rooms, about two men who come through a wall of Block, and about three rooms whose numbers Hard never raised. `level.md` says where the level is set.

Everything here is Hard's alone. Regular keeps every number and every rule it has. Act 1 changes in one thing, a Rest there gives more. (Later on 2026-12-25 Regular took over the first rule whole, nothing after a case from Act 2 on and a Rest of 45%: `level.md`, Between the fights. What this page says of Regular's Rest is how it was before.)

**Why.** On Hard the strongest test player wins 9 runs of 20, and one with a person's habits 12 of 20. In those forty runs 295 of the 558 meetings of Acts 2 and 3 cost 5 health or less, and 243 cost nothing or gave some back. For every case won heals 3, and over a run that is about 28 health, most of it for cases that took none. On 42 of 100 days off nobody was hurt, so going home was never the question. A case done for nothing is worth the day it leaves you. It should not mend you as well.

**What it is held against.**

- On Hard the strongest test player wins 20 to 30 runs of 100, one with a person's habits 10 to 20, and a clever newcomer's first run ends in Act 2 or 3 more often than not.
- First another question, then harder hits, then health. This round gives nobody more health.
- What a place takes is said there, with its number, before anybody can choose.
- Never a cap on a card, never a rule against the best thing a player can do, never a clock, never a price for hitting, no strong card made weaker. No blow that is not seen before the turn ends, and none that cannot be stopped or avoided.
- Nothing gets better by staying in a fight that is won.
- At least one thing in the round is paid by everybody.

**What somebody can say on the third run.**

- Of Act 2: "Nothing mends me by itself any more. What a case costs I carry, and a day at home gives back 45 and costs me a Study."
- Of Act 3: "They come for what I built. The man at the gate wants my best card, the Bailiff my relics and half my Block, and the razor is sharper for every friend of his I leave standing."

| | Package | What it asks | Its fights' files |
| --- | --- | --- | --- |
| 1 | Nothing comes back after a case | each day off: home, or the books | `five-chairs.ts`, `chairs.ts` |
| 2 | Two men your Block only half stops | put him down, hold him still, or take it | `soldier-dace.ts`, `one-blow.ts`, `bailiff.ts`, `first-tag.ts` |
| 3 | What Hard forgot | which line to let ring, which gate to pay, and with what | `toll.ts`, `gates.ts`, `night-exchange.ts`, `spine.ts` of Act 2 |

Each lands by itself, in any order. Inside package 1 the bishop and Head Start land before the rest.

**How a room speaks**, as before: one plain sentence, said large as the room begins (`line`). Pointing at its sign says that sentence and one or two more (`more`). On the picture an icon and its number, with no sentence beside it.

**Who counted.** The quick player looks one turn ahead. The careful one plays a fight as the strongest test player does. The boards are decks kept from whole runs as they came to a case of that kind, strong ones and middling ones, with the health they really had. A free fight is one that cost 5 health or less.

Paths below are inside `yard/`, and the documents are beside this page. "Printed" is the number in the fight's file, which Regular shows.

## 1. Nothing comes back after a case

**Now.** Every closed case heals 3 on Hard. A Rest heals 30 of 100. So health looks after itself, and the four days off of an act go into the deck.

**The rule.** From Act 2 on a closed case heals nothing. A Rest heals 45% of your full health, in every act.

| | Regular | Hard, Act 1 | Hard, Acts 2 and 3 |
| --- | --- | --- | --- |
| After a case | 5, as today | 3, as today | nothing (3 today) |
| A Rest | 30%, as today | 45% (30% today) | 45% (30% today) |
| A Rest with Head Start | 30%, as today | he gets it after Act 1 | 30%, as today |
| Between two acts | all of it, as today | 90% of what is missing, as today | the same |

With 70 health a Rest is 31 on Hard where it was 21.

**What it asks.** Every day off: home, or the books. A case done well leaves the day for a Study or the shop. A case done badly is paid for with a day. And on the map: which of these leads can I do for nothing?

**The answer.** Rest when a third is missing, study when it is not. Everybody pays this one, whatever he plays.

**How it is seen.** On the first page of Act 2, under its name, before anything can be chosen. On HARD where a run begins. On the day off itself, which shows what a Rest heals now.

**The two holes it would leave**, closed first:

- *Bishop Carrow.* In Five Chairs he heals 5 a turn for as long as you stay. In the forty runs the room was free 24 times of 26, and on the average it gave 2 back. With nothing coming back anywhere else, that is a reason to stay. On Hard he heals nobody. While he is up, every blow at you is 5 less, so he is still worth waking first and nothing gets better by waiting. (Since 2026-12-25 on Regular as well: `staying.md`.)
- *Head Start.* "You heal no HP when you close a case" is no price where nobody does. On Hard a Rest stays at 30% for whoever has it. He plays as he does today, and everybody else sleeps better than he.

**Where, the holes.**

- `packages/content-noir/src/act3/fights/five-chairs.ts`. Today's words and data go into a constant `RULE` (a `CaseRules`, as in `act2/fights/yes-or-no.ts`), and `mech` becomes `saysOnHard(RULE, { ...RULE, rule: { ...RULE.rule, spares: { who: CARROW, less: 5 } } })`. The sentence is the same on both. The bishop's move becomes `onHard([], action("forgives_you", "Forgives You", [{ op: "heal", amount: 5 }]))`: on Hard it has nothing in it, as Ashworth's has under the lather, and what the bishop does stands in his sign. In the same file the razor gets a number for Hard, which it never had: `onHard([attack({ base: 14, per: 7, of: friends })], …)` round `a_close_shave`, printed 10 and 5.
- `packages/mechanics/src/case/rooms/act3/chairs.ts`. `Numbers` gets `spares?: { who, less }`. `foes.attack` gives `{ amount: Math.max(0, as.amount - less), times: as.times }` while he is up, and null else, so the number over each head is the one that lands. `foes.traits` gives him `{ id: "stands_between", name: "He stands between you", says: "While he is up, every blow at you is 5 less." }`, the 5 from the data.
- `packages/content-noir/src/relics/boss.ts`, `float`: a second static, `{ mod: "economy", field: "restHeal", set: 3000 }`. On Regular that is what a Rest is anyway.

**Where, the rule.**

- `packages/core/src/content.ts`: `Economy.hard` gets `restHeal?: Bps`, what a Rest heals on Hard where that is another share.
- `packages/core/src/ops.ts`: `EconomyField` gets `"restHeal"`.
- `packages/core/src/run/economy.ts`: `restOn(eco, difficulty)`, which is `eco.hard.restHeal ?? eco.restHeal` on Hard and `eco.restHeal` on Regular. `economyValue` gets `case "restHeal": return adjusted(game, run, field, restOn(game.content.economy, run.difficulty))`.
- `packages/core/src/run/off-duty.ts`, `restHealOf`, and `packages/core/src/run/map.ts` in three places (what a stop offers, and twice "heal … at most"): read `economyValue(game, run, "restHeal")`. The board, the Rest and a job that pays a night's Rest all come through `restHealOf`. No other game states a number for Hard, so nothing moves there.
- `packages/content-noir/src/level.ts`: `HARD` gets `restHeal: 4500`. `act2/act.ts` and `act3/act.ts` get `healAfterCase: { regular: 5, hard: 0 }`. The field is there already (`ActDef.healAfterCase`), and everything that heals after a case reads it.
- `packages/core/src/text/render.ts`, `economyText`, `case "restHeal"`: nothing where the number takes nothing off the setting's own Rest, else "A Rest heals 30% of your HP, not 45%." `relicText` has the run it is shown in and hands it on, through `passivesText`, which leaves an empty sentence out. With no run, in the wiki, the sentence begins "On Hard a Rest …". On Regular a player reads Head Start as he does today.
- `packages/core/src/observe.ts`, the board: `heals?: { afterCase, rest }`, both from `economyValue`, there only on day 1 of an act whose `fightHeal` on this setting is less than the act's before it.
- `packages/core/src/text/words.ts`: `healsFromHere(heals, words)`, the two sentences below, made of `passed`, `fight` and `dayOffName.rest`. Where a relic adds to what a case heals, its number stands in the place of "nothing". The page and the text game both say them from there (`packages/protocol/src/text.ts`, `board`, before the days off).
- `packages/client/src/run/ActCard.tsx` gets `says?: readonly string[]` and sets them under ACT TWO in the reading face, a line each. `packages/client/src/run/Seam.tsx` gives them to it from the board that lies under the card. The first time on a profile the card waits for a press, with `GoOn` as under a cutscene, and then `store.markTaught("heals-from-here")`. After that it goes on by itself after 3.2 seconds, as today. Where there is nothing to say, nothing is different.
- `packages/client/src/run/hard-does.ts`: two lines, read off the numbers.
- `packages/client/src/run/Reward.tsx`, the receipt: it shows a heal of 0 while health is missing, for Head Start's sake. From Act 2 on Hard that would be a "+0" after every case. It shows one only where the act heals something and a relic has taken it away.

**Words.**

- Act 2's first page: "From here on a closed case heals nothing." and "A Rest heals 45% of your HP." It is a fact of the place, so no picture of a warning and no red. It speaks of the case and not of him, for whoever has a Shoeshine Kit still heals by that.
- On HARD: "You heal 3 after a case, not 5, and nothing from Act 2 on." and "A Rest heals 45% of your HP, not 30%."
- Head Start on Hard: "You heal no HP when you close a case. A Rest heals 30% of your HP, not 45%. At the start of each case, Fill 2."

**Signs.** For `stands_between` an open hand before a fist (`packages/client/src/shared/ui/Sym.tsx`), named so in `games/four-dollars/wiki/looks.ts`, where `WORN` gives it to `bishop_carrow`. His other sign, that he is not yours to hit, stays.

**The test players.** `packages/sim/src/route-chain.ts`, `chainEconomy`, and `packages/sim/src/policy.ts` in two places take a Rest from `economy.restHeal`. They read the setting's, with the relics held (`withRelics`). `packages/sim` also plays older builds, so take `restOn` from core the way `fightHeal` is taken there, with a way out where a build has none. In `policy.ts` a static on `restHeal` counts nothing when a relic is weighed.

**Tests.** A mechanic's own test folder is not needed for any of this.

- `packages/protocol/test/truth/rest-heals.test.ts`: the same promise on Hard, that the board's number is what the Rest heals.
- `packages/client/test/run/seam.test.ts`: on Hard Act 2's card says what the run does, Act 3's says nothing, and on Regular none does.
- `packages/content-noir/test/relics-b.test.ts`: on Hard a Rest with Head Start gives back 30 of 100, and the relic says so. On Regular its words are today's.
- `packages/content-noir/test/act3-fights.test.ts`, "Five Chairs": on Hard, with the bishop up, each head shows 5 less and that is what lands, and nobody is healed. The test of his healing stays for Regular. The one about Lindauer's look counts the razor by the setting.
- `packages/content-noir/test/content.test.ts` pins the heal and the Rest as figures. Take them out of the line, they are tuned.
- Whatever reads `economy.healAfterCase` for a case of Act 2 or 3 reads `fightHeal(content, act)` instead (`packages/wiki/test/cases.test.ts`, `games/four-dollars/test/wiki-questions.test.ts`, `games/four-dollars/test/questions/against.ts`).

**A run saved before.** It goes by the new numbers from its next case and its next Rest. One saved inside Act 2 never sees the act's first page, and learns it from the day off. A fight of Five Chairs under way has the bishop's new rule from the next turn.

**The wiki.**

- `packages/wiki/src/heals.ts`, `fightHealSaid`: acts at the end that are alike are said in one, "3 in Act 1 and nothing from Act 2 on".
- `packages/wiki/src/hard.ts`, `heals`: one line more, "A Rest heals 45% of your full health, not 30%." `packages/wiki/src/plan/core.ts`, `restWords`, and `packages/wiki/src/term-figures.ts` give Hard's share beside Regular's.
- `games/four-dollars/wiki/numbers.ts`: `REST_ON_HARD` and `REST_HP_ON_HARD`. They go into `terms.ts` ("HP", "Rest", "Hard"), `questions.ts` ("How do I get HP back?") and `entries.ts` (the day off, "Win, and take a card", Rest twice). `FIELD_TERMS` in `terms.ts` gets `restHeal: "rest"`. In `packages/content-noir/src/wiki/` rule 110 says "heal 30% of max HP, or 45% on Hard, rounded down", rule 133 "On Hard, you heal 3 HP after a case in Act 1 and none after that, and 90% of your missing HP between acts, rounded down.", and the glossary's Rest "Off duty: heal 30% of your max HP, or 45% on Hard."
- The answer on healing: "Closing a case heals 5. On Hard it heals 3 in Act 1 and nothing from Act 2 on. Rest, on a day off, heals 30% of your full HP, or 45% on Hard." Head Start's question ends: "Rest still heals you, on Hard 30% and not 45%, and so does the end of an act."
- Hints: Bishop Carrow, "You can't hit him. He heals you 5 every turn, and on Hard he takes 5 off every blow instead. The sooner he is up, the more you get." Red Sandals the same in short. The Barber, "He hits 5 harder for each of the judge, the commissioner and Mr. Lindauer who is up, and 7 on Hard. Beat one of them, and the razor takes less."
- Two sentences in `entries.ts` are wrong already. The Barber's becomes "He has the razor, and it cuts deeper for every friend of his who is up.", and Mr. Lindauer leaves you Shaken, not Exposed. The bishop's has to hold on both settings: "He was only having a shave. You can't hit him, and with him up you come to less harm."
- `fights.md`, 51: the bishop and the razor on Hard. `level.md`: its first sentence takes the aim of this page, and a paragraph says what lies between the fights.

**Measured.** Nobody has played whole runs with it yet. Reckoned from kept runs, with each door and each fight's cost drawn anew: 49 wins of 100 today and 35 with the rule, for both test players. Strong, middling and weak decks go from 63, 51 and 36 to 48, 37 and 24. Days off with nothing missing go from 42 of 100 to 8, and those with a third missing from 19 to 37. More runs end in Act 2, 36 of 100 where it was 26.

Five Chairs, the quick player: ten strong boards 6.4 health before and 8.8 after, nine middling ones 18.6 and 15.2, and nobody fell. Of the middling ones six paid 4 to 11 more, and one went from 88 to 21. Free for seven of the ten strong ones before and for four after. With nobody touched the room's worst hands swing 39, 62, 70, 69 and 67 on turns 2 to 6, where it was 33, 54, 60, 76 and 77. At 16 and 8 for the razor the strong ones paid 12.3 and the middling ones 30.6, and one of nine fell, in the act's first room. The careful player on eight strong boards paid 0.5 before and 1.5 even then. So the razor is for whoever has no Block, and it is not what makes this room ask a strong deck something.

**Built** on 2026-12-25 as it stands above, the two holes first. The proof that a Rest with Head Start is Regular's stands in `rest-heals.test.ts`, beside the board it is read off. Counted on the build, the quick player on the same boards of Five Chairs:

| | Boards | Before | With the bishop and the razor | With the whole rule | Free (5 or less) |
| --- | --- | --- | --- | --- | --- |
| Strong | 10 | 6.4 | 10.0 | 12.2 | 7, now 4 |
| Middling | 9 | 18.6 | 17.7 | 19.3 | 3, now 1 |

Nobody fell. The last step is the 3 a closed case gave back. Three strong boards stood in the room for eight to twelve turns and left it 4 healthier than they came. They stand there as long today, and pay 9 to 13. Whole runs are still to be played.

**The next number.** See the end of the page.

## 2. Two men your Block only half stops

**Now.** A deck that stops every blow stops a heavier one too. Dace and the Bailiff hit harder on Hard, and played with care six of thirteen strong boards still paid them 3 health or less.

**The rule.** On Hard your Block counts half against Soldier Dace and against the Bailiff: 10 Block stops 5. Against everybody else in the room it counts whole.

It is one man's way of hitting, and stays the way of these two. There is one in Act 2 and one in Act 3, so no road has both in an act. No card is any weaker, and Block is still worth raising: it is half a wall and not none.

| | Regular | Hard |
| --- | --- | --- |
| Soldier Dace's blows | 8 twice, 22, as today | 10 twice, 29, and 12 as he ties you up, as today |
| Your Block against Dace | whole | half |
| The Bailiff with nothing in writing | 18, as today | 22 (29 today) |
| The Bailiff with tags | 14 and 4 more a tag, as today | 20 and 8 more a tag (24 and 10 today) |
| Your Block against the Bailiff | whole | half |
| His Movers | 11, as today | 18, as today, and your Block counts whole |

At the Bailiff it stands in the place of the heavier blow. A deck with no Block pays less than today, and a deck behind a wall pays for the first time.

**What it asks.** A hand of Block no longer ends the question. Is this the turn to put him down, to hold him still, or to take it?

**The answer.** Dace: he feels one hit a turn until he has been told, so read the bottle, tell him, and end it. The Bailiff: 30 gold stops the turn he ties a tag, "Whose name is on it" holds him for a turn and sends the Movers home, and beaten twice he is done. Anything that makes a man Hesitate is worth more here than Block.

**How it is seen.** On the man himself from turn 1, and in the room's second sentence. What the page says is coming already has it in it, for the page plays his turn on a copy. So nobody has to halve anything in his head.

**Where.**

- `packages/core/src/mechanic.ts`: `HitAnswer` gets `half?: true`, each 2 of your Block stop 1 of it. `runBeforeBlock` keeps it if any module says it.
- `packages/core/src/engine/damage.ts`, `dealHit`: with `half`, what is absorbed is the smaller of what passed and half your Block, rounded down, and twice that is spent. The `hit` event keeps what was absorbed, the `block` event says what was spent.
- `packages/mechanics/src/case/rooms/half-block.ts`, new, a dozen lines, for both rooms: whether this is the man the rule's data names (`halves`), the answer to `beforeBlock` (`{ pass: amount, block: true, half: true }` for an attack of his, and without `half` for all else), and his trait.
- `packages/mechanics/src/case/rooms/act2/one-blow.ts` and `act3/first-tag.ts`: `beforeBlock` and `foes.traits` from there. Dace keeps it after he has been told: his other trait goes then, this one stays.
- `packages/content-noir/src/act2/fights/soldier-dace.ts` and `act3/fights/bailiff.ts`: the rule's words and data through `saysOnHard`, on Hard with `halves: DACE` and `halves: LOTT`. In `bailiff.ts` `ON_HARD` is `{ base: 20, per: 8 }`.
- `packages/content-noir/src/level.ts`, `MEN`: `ezra_lott: { hp: 1.9, hit: 1.2 }`, 1.6 today. Nothing of Dace's changes.

**Signs.** On him a fist through a shield, `half_block` (`packages/client/src/shared/ui/Sym.tsx`), with no number. In `games/four-dollars/wiki/looks.ts` "a fist through a shield", and `WORN` there gives it to `soldier_dace` and `ezra_lott`. The shield that is half filled is another sign, for a man who takes half.

**Words.**

- On him, "Through your guard": "Against him your Block counts half: 10 Block stops 5."
- In both rooms on Hard `short` is today's, and `line` is today's with one sentence more: "Against him your Block counts half." (It stood in `more` until somebody who played both, 2026-12-25, found that the sentence said large as the fight begins left it out.)

**The test players.** Nothing to learn. They play his turn out, and the number is in it.

**Tests.** `packages/content-noir/test/act2-fights.test.ts`, "Soldier Dace": on Hard with 10 Block up, his 29 takes 24 and leaves no Block, and the page said 24 before the turn ended; on Regular 10 stops 10. `act3-fights.test.ts`, "the Bailiff": his blow halves it and a Mover's does not. The two have tests that count his blows on Hard, and those read his numbers.

**A run saved before.** A fight under way has the rule from the next blow, and his sign with it.

**The wiki.** Dace's hint gets: "On Hard your Block counts half against him, so don't sit behind it." The Bailiff's: "On Hard your Block counts half against him. “Whose name is on it” holds him for a turn." In `fights.md`, 31 and 59: a line "On Hard". In `level.md`, under the table of 2026-12-23, what changed for the two since, with the counts below. `later.md` names the Bailiff among the rooms that ask a strong deck nothing: take him out.

**Measured.** Hard, the same boards before and after.

| | Player, decks, boards | Before | After | Fell |
| --- | --- | --- | --- | --- |
| Soldier Dace | careful, strong, 6 | 7.3 | 16.3 | 0, 0 |
| | quick, strong, 10 | 9.7 | 24.1 | 0, 1 |
| | quick, middling, 7 | 9.3 | 23.0 | 0, 1 |
| The Bailiff, as above | careful, strong, 7 | 11.7 | 14.6 | 0, 0 |
| | quick, strong, 9 | 28.7 | 38.0 | 0, 1 |
| | quick, middling, 9 | 35.6 | 35.8 | 1, 0 |
| The Bailiff at 29, as he hits today | careful, strong, 7 | 11.7 | 18.0 | 0, 0 |
| | quick, strong, 9 | 28.7 | 34.9 | 0, 1 |
| | quick, middling, 9 | 35.6 | 47.1 | 1, 3 |

The fights take as many turns as before, or half a turn fewer. The tag's number alone moved nothing, for the writ is read on turn 2 in nearly every fight. The blow that falls is the one with nothing in writing, so that is the one that comes down.

**Built** on 2026-12-25 as it stands above. The sentence and the man's name go into a case's data through one function, `halfStopped` in `dsl.ts`. A case's wiki page says a line once where both settings have it, and then only what Hard adds. Block's own page names the two. Counted again on the build, the quick player's boards came out as in the table, one for one. Dealt a second time, Dace took 19.6 from the strong boards (9.4 before) and 18.4 from the middling ones (13.7), and nobody fell. The Bailiff took 38.6 from the strong (32.2) and 24.8 from the middling (26.9), and two of nine fell on each where one had. So neither number below is needed yet.

**The next number.** Dace at `hit: 1.1`, 9 twice and 24: the quick player paid 16.9 on the strong boards and 19.3 on the middling ones, the careful one 15.5. The Bailiff back at 1.4, 25 a turn.

## 3. What Hard forgot

**Now.** On Hard everybody in Acts 2 and 3 hits about half as hard again as printed. A blow that counts something, "8 for each", is left alone by the table, because its fight's line says the number. Five fights gave theirs one for Hard. The Night Exchange did not. The Barber did not either, and is in package 1. And in Section Four nobody stands: a place's own blow goes up by 3 in 10, where the people's go up by 5. These are among the rooms met most, and most meetings are free. Section Four was free 20 times of 27, the Night Exchange 9 of 13.

The Toll is a third thing. The man at the gate takes the dearest card in your hand, so whoever plays that one first pays him with a Duck, and staying for the last gates costs nothing.

**The rules.**

- *The Night Exchange*: from turn 2 each line left ringing hits you for 12 on Hard.
- *Section Four*: the roof comes down for 18 on Hard until the set is shored up, and for 10 after.
- *The Toll on Hill Road*: on Hard he wants the best card you begin the turn with. Play it, and he wants no other that turn. The toll itself stays as it is.

| | Regular, as today | Hard today | Hard |
| --- | --- | --- | --- |
| A line left ringing | 8 | 8 | 12 |
| Rockfall, before the set is shored up | 9 | 12 | 18 |
| Loose Stones, after it | 5 | 7 | 10 |
| The toll | 15, and 5 more each turn | the same | the same |
| His price | $12, and $6 more each time | the same | the same |
| Or he takes | your dearest card, as you hold it | the same | the best card you begin the turn with, while you still hold it |

**What each asks, and the answer.** The Night Exchange: which line do I let ring? Two of three can be caught in most hands, and Block stops the third. Section Four: the roof first or the tapping? Shore it up on turn 1, and it is 10 a turn and not 18. The Toll: my best card in play, or in his pocket? With money it is $12, with Block it is 25 on turn 2.

**How it is seen.** The Night Exchange and the Toll say it as the room begins. The roof shows its number like any blow. In the hand the card he wants has his mark on it from the moment you draw.

**Where.**

- `packages/content-noir/src/act2/fights/night-exchange.ts`: `LOUD_ON_HARD = 12`. The rule's words and data become one function of the number, and the case takes `saysOnHard(rule(LOUD), rule(LOUD_ON_HARD))`. The scene's move becomes `onHard([attack({ base: 0, per: LOUD_ON_HARD, of: ringing })], …)`.
- `packages/content-noir/src/act2/spine.ts`, `sectionFour`: `onHard([damage(18, { target: player })], …)` round `the_fall` and `onHard([damage(10, { target: player })], …)` round `settling`. The table leaves a move that has its own number for Hard.
- `packages/content-noir/src/act3/fights/toll.ts`: `saysOnHard`, on Hard with the words below and `rule: { id: "gates", best: true }`.
- `packages/core/src/state.ts`, `TurnState`: `eyed?: CardUid | null`, the card somebody has his eye on this turn, and no other will do for him; null where the hand held none.
- `packages/core/src/engine/answer.ts`, `answeringCards`, for a price in gold with `orCard`: with `eyed` set, that card if it is still in the hand, and else none. Where it is not set, the dearest, as today.
- `packages/mechanics/src/case/rooms/act3/boxed.ts`: its `best` is exported, as `bestInHand`. It is the rarest card, then the better made, then the dearer, and never a favor.
- `packages/mechanics/src/case/rooms/act3/gates.ts`: with `best` in the data, `afterDraw` sets `turnState.eyed` to it. `cardDrawn` does the same while no card has been played and none is resolving, for what a relic or a Habit draws as the turn begins. The mark in the hand reads `answeringCards`, and needs nothing.
- Three places say "the dearest card in your hand": `answerSays` in `packages/core/src/text/words.ts`, the tip in `packages/client/src/encounter/AnswerSlot.tsx`, `stoppedBy` in `packages/protocol/src/text.ts`. They say "the card he wants", which is true on both settings: "$12 stops this, or the card he wants", "Or drag him the card he wants: he keeps it for good, and it uses no spend."

**Signs.** All three as today. The number on the Night Exchange's sign is still the turns left.

**Words, on Hard.**

- The Night Exchange, `line`: "Three lines light each turn. Fill one to take the call. From turn 2, each one you leave ringing hits you for 12." `short`: "12 for each line left ringing".
- The Toll, `line`: "Every gate has a toll. Take the hit, pay the money, or give him your best card, and he keeps it." `more`: "He wants the best one you begin the turn with: play it, and he takes no other. His toll grows by 5 each turn, and his price by $6 each time you pay it. Spending opens one gate a turn, and Fill opens more." The sentence on the toll and the price is `more` on Regular too. `short` as today.
- Section Four says on turn 1 what its roof does as turn 2 ends, small behind the pause, as the people in a room do; so does every room that hurts you.

**The test players.** They know the worth of a card gone for good (`gates.ts`, `value`). Nothing new.

**Tests.** `packages/content-noir/test/act3-fights.test.ts`, "the Toll", on Hard: the card he wants is the best of the hand; with it played he can only be paid in money; a card drawn after the first one played is not his. On Regular he takes the dearest, as before. The Night Exchange's test counts by the setting's number. None for Section Four.

**A run saved before.** A fight under way has the new numbers from the next blow. At the Toll he looks at the hand again from the next turn, and until then takes the dearest.

**The wiki.** The man at the gate, a hint: "Block early and pay later: his blow grows every turn, his price only when you pay. On Hard he wants the best card you begin the turn with, so pay him in money on a turn you need it. On Regular play your dearest card first, and give him a cheap one." In `fights.md`, 26 and 66: the numbers and the rule on Hard. The pages of the cases read the rest off the data.

**Measured.** Hard, the same boards before and after.

| | Player, decks, boards | Before | After | Fell |
| --- | --- | --- | --- | --- |
| The Night Exchange | careful, strong, 6 | 4.3 | 8.8 | 0, 0 |
| | quick, strong, 10 | 1.7 | 4.0 | 0, 0 |
| | quick, middling, 8 | 4.6 | 14.5 | 0, 0 |
| The Toll | quick, strong, 10 | 6.0 | 8.5 | 0, 0 |
| | quick, middling, 9 | 1.1 | 4.4 | 0, 0 |
| Section Four, half as much again | quick, about 10 | | 4.0 more for strong decks, 1.6 for middling ones | 0, 0 |

At the Toll one board in each group paid 25 to 30 more and the others the same. The mend belongs to today's toll. A dearer one as well was not counted, and is not meant.

**Built** 2026-12-25, as written above. The quick player on more boards than the table above has, each the same before and after:

| | Decks, boards | Before | After | Fell |
| --- | --- | --- | --- | --- |
| The Night Exchange, 12 a line | strong, 16 | 0.4 | 1.8 | 0, 0 |
| | middling, 13 | 2.5 | 17.9 | 0, 1 |
| The same at 10 a line | strong, 16 | 0.4 | 0.6 | 0, 0 |
| | middling, 13 | 2.5 | 11.1 | 0, 0 |
| Section Four, 18 and 10 | strong, 16 | 1.4 | 5.1 | 0, 0 |
| | middling, 15 | 0.8 | 5.1 | 0, 0 |
| The Toll | strong, 12 | 4.8 | 6.8 | 0, 0 |
| | middling, 11 | 2.5 | 3.5 | 0, 0 |

The careful player on six boards of strong decks each: the Night Exchange 4.3, now 8.8; Section Four 0.5, now 3.7; nobody fell.

Two things came out in the building. On Hard the Night Exchange closed before its last bells, so turn 5 rang for nothing; now it rings, and that is about 5 more for middling decks than the first table says. And 20 of the 23 boards at the Toll came out the same: two paid 25 and 30 more, one 18 less. So the 12 a line falls mostly on middling decks, 15 more a visit where strong ones pay 1 to 5 more, and it is the first to turn down.

**The next number.** The Night Exchange back at 10. Section Four at 15 and 8.

## What it comes to

By the same reckoning from kept runs, wins of 100:

| | The strongest | A person's habits |
| --- | --- | --- |
| Today | 49 | 49 |
| Package 1 | 35 | 35 |
| All three, at what they cost on the boards | 32 | 32 |
| All three, at half of that | 34 | 34 |

Two things to know about it. Our boards have promised more than whole runs then gave, so half is the better guess: 34. And the reckoning cannot tell the two players apart, though forty played runs had them at 9 and 12 of 20. So 32 to 34 for the strongest is what this round can be expected to reach. That is a little over the aim, and a good end for a first round: what is left is a number, and it waits for the count. The 10 to 20 for a person's habits is not reached by it, and nothing here says how it would be.

Of 100 runs 38 then end in Act 2 and 28 in Act 3, where it is 26 and 26 today. How a newcomer's first run ends was not counted. That is for readers who play it themselves.

Nearly all of it is package 1. The other two are worth having for what they ask.

## Counted, and the step after it

2026-12-25. The players played forty runs of each kind with the round in it (f7918c032). The strongest won 21 of 40, the one with a person's habits 16, a clever newcomer's first run 4, a beginner 2. Of the forty first runs 3 ended in Act 1, 23 in Act 2 and 10 in Act 3. A first run is where it should be. The two who know the game win about twice as often as they should.

**What those runs say.** The two play a fight the same way, so they are read together: 40 runs from before the round, 80 with it.

| Act | Cases | Health a fight took, before | with it | At 5 or less, with it |
| --- | --- | --- | --- | --- |
| 2 | ordinary | 6.9 | 8.3 | 59 of 100 |
| 2 | hard | 12.4 | 13.4 | 47 |
| 2 | boss | 11.9 | 10.9 | 49 |
| 3 | ordinary | 7.6 | 8.1 | 66 |
| 3 | hard | 13.4 | 12.0 | 54 |
| 3 | boss | 15.8 | 10.6 | 53 |

- Four rooms rose beyond doubt, and each has a question from the round in it: Five Chairs from -2 to 16, the Night Exchange from 5 to 18, Soldier Dace from 9 to 21, Section Four from 3 to 11. The Bailiff Calls stayed at 9. The Toll went from 1 to 5, give or take 4.
- Act 3's other ordinary cases went from 9.8 to 6.8, give or take 1.6. Between the two builds no rule and no number in them changed. For the strongest they fell from 12.7 to 5.9, for the one with a person's habits they rose from 6.7 to 7.8, and the two play a fight the same way, so it is luck. Fewer runs also reach Act 3 now, 57 of 80 where it was 34 of 40, and those that do have the better decks.
- Between the fights 28 health comes back in each act, where it was 31 in Act 2 and 33 in Act 3. What a closed case gave was 10 to 12 an act. Rests give most of that back: 7 an Act 2 where they gave 3, and 17 an Act 3 where they gave 9. Each is an improvement not made, so it is a fair price and stays.

**What was tried.** The careful player on boards out of those 80 runs, and a first run's player on the boards of the first runs. Each board is played before and after. The figure is the health a fight takes more, give or take one standard error, with the number of boards.

| Raised | Strong decks | First runs |
| --- | --- | --- |
| The hits alone: a tenth in Act 2, two tenths in Act 3 | 0.7 ± 0.7 (93) | 1.8 ± 0.6 (108, all in Act 2), and 12 fell where 10 did |
| The health alone: a quarter in both acts | 1.1 ± 1.2 (43) | 4.8 ± 2.1 (61, all in Act 2) |
| The symbols alone: one more a step where little was asked | 3.0 ± 1.2 (51) | 1.8 ± 2.0 (28, all in Act 2) |
| Hits and symbols at once, Act 3's ordinary cases | 7.1 ± 2.7 (24) | 3.6 ± 4.1 (36) |
| The same with two symbols more a step | 3.5 ± 4.2 (19) | not counted |
| Hits and symbols at once, The Undertaker and The Bailiff Calls | 4.1 ± 1.8 (14) | 12 ± 10 (7) |
| The same in Act 3's other hard cases | 0.1 ± 1.2 (35), in 0.7 turns more | 2.7 ± 4.6 (26) |

So a tenth on the hits of both acts, which this page had named as the next step, was the wrong one. It takes next to nothing from a strong deck and something from a first run, and 23 of 40 first runs end in Act 2 already. Of thirteen free ordinary cases of Act 3 seven never showed a strong deck a blow: everybody was down by turn 2 or 3, or the case was closed. A blow nobody is left to land costs no more when it is heavier. A symbol more keeps the case open for it, so the two go up together.

In most hard cases the same buys more turns and no health, so they keep their numbers. The Undertaker and the Bailiff are raised, for of the act's hard cases strong decks had gone through these two for 5 or less most often, 18 of 25 meetings and 15 of 22.

**What was turned.** Act 3's ordinary cases, three hard ones and two of the last fights. Act 2 keeps its rows, for the first runs' sake.

| | Before | Now |
| --- | --- | --- |
| Act 3's ordinary people, a hit | 1.6 times the printed one | 1.92 |
| Their cases, a step | 1.5 times | 1.75 |
| The Undertaker and The Bailiff Calls, a step | 1.1 and 1.25 | 1.5 |
| Lott, a hit; Crale, what he hits for as he gets ready | 1.2; 12 | 1.4; 18 |
| Benny's Envelope, a step | 1.2 | 1.5, and 1 with his own question (below) |
| The Mayor on his train, a hit | 1.5 | 1.65 |
| Ashworth in court and on the Incline, a hit | 1.6 | 1.75 |
| Their cases, a step | 1.15 and 1.3 | 1.35 and 1.5 |

- The rooms that end good runs got nothing on top. Down Number Nine, Soldier Dace and Election Night keep their numbers, and in the Ashworth House only a guest who comes in late hits for 3 more. The Reading Room's people are on Act 3's row, so its last step asks a symbol less.
- The usher and the man in gray are held where they were. They stand in those rooms and at the Croupier's.
- Benny stands to the end of his case, so a symbol more is a turn more of him. Twenty of thirty meetings had cost 5 or less.

**What it takes.** The careful player, the same boards before and after.

| | Boards | Before | After | At 5 or less | Lost |
| --- | --- | --- | --- | --- | --- |
| Act 3's ordinary cases but the Reading Room | 24 | 4.8 | 11.9 | 79 and 58 of 100 | 0, 0 |
| The Reading Room | 26 | 3.6 | 4.2 | 85 and 81 | 2, 2 |
| The Undertaker and The Bailiff Calls | 14 | 3.3 | 7.4 | 86 and 64 | 0, 0 |
| The Incline (4), Pruitt's court and the House (1 each) | 6 | 8.2 | 17.5 | 50 and 33 | 1, 1 |
| Benny's Envelope | 12 | 11.2 | 16.8 | 58 and 33 | 1, 0 |
| A first run's player, all of Act 3 | 73 | 21.9 | 25.9 | 38 and 32 | 9, 10 |

One board of Dead Letter Office, from 0 to 57, is a third of the first row's rise, so reckon with 5 a fight there and not 7. The last row was counted with all of the act's hard cases raised, so it says a little too much.

**What to expect.** The reckoning from kept runs was set anew to the 80 runs. It says 41 and 45 of 100, by its two ways, for the runs from before the round, where 46 were counted, so trust it to about 5. Today it has the strongest at 53 of 100 and the one with a person's habits at 40, as counted. If whole runs pay what the boards say, this step brings them to 44 to 47 and to 35. If they pay half, to 49 or 50 and to 37 to 39.

That is not 20 to 30, and no size of these numbers gets there. For the strongest to win 30 of 100, every fight of Act 3 would have to take 12 to 20 health more. This step adds about 4. What did reach a strong deck was a question in the room: the four rooms above rose by 8 to 17.

## After the next count

The players count forty runs each. Forty runs tell 20 wins of 100 from 40, and not 28 from 34. So one step at most after each count, and none for a number inside the range. The next count most likely lands in one of the first two rows.

**Counted on 2026-12-25 with Act 3's step in the numbers** (the players, ccce395a69, from the same forty starts as f7918c032). The strongest won 15 of 40 where it was 21, the one with a person's habits 15 where it was 16, a clever newcomer's first run 4 as before.

| | Won, of 40 | Lost in Act 1, 2, 3 | A plain case takes in Act 1, 2, 3 |
| --- | --- | --- | --- |
| The strongest | 15 | 0, 13, 12 | not said, 9.5, 11.2 |
| With a person's habits | 15 | 0, 13, 12 | 4, 9, 11 |
| A clever newcomer's first run | 4 | 4, 24, 8 | 8, 20, 20 |

First runs are where they should be: forty runs cannot tell 10 of 100 from the 8 asked for. The other two still win about twice as often as they should. No room stands out as the one that ends them. Down Number Nine ends most in all, 3 of the 20 strong runs that met it and 4 of 16 first ones. So the row for 14 to 17 below is the one it landed in. In place of its third man, three of the free rooms get a question each. The yardstick gives them about 5 of 100 together, which would leave both a little over what is wanted, so count again after them.

| The strongest wins, of 40 | What to turn |
| --- | --- |
| 18 or more | None of these numbers: they are at the end of what they do to a strong deck. What is left is a question each for the rooms that are free for most, one room at a time, the most met first. Before this step those were The Last Rally (28 of 35 meetings at 5 or less), Lot Thirty-One (15 of 25), The Funhouse (12 of 16), The Toll on Hill Road (12 of 15) and The Last Car Up the Hill (10 of 11). That is a new round, and the lead opens it. |
| 14 to 17 | A third man your Block only half stops: Gus in Pour Night, or the leader of the Athenaeum Choir. Either took about 8 more from strong decks and 2 or 3 from middling ones. He may never be offered in an act beside the first, and the deal has no rule for that yet. That rule comes with him. |
| 8 to 13 | Nothing. The round is done. |
| 7 or fewer | This step back: 4 to 12 wins of 100. In `level.ts` that is Act 3's ordinary row at 1.6 and 1.5, and the men and cases of the table above. |

**First runs.** Of 100 on Hard 2 to 8 should win, so 1 to 3 of 40. In Act 3 this step takes about 4 a fight more from a first run's deck, so expect 2 or 3 of 40 where it was 4. None of 40 is no proof. If two counts together have none, take The Undertaker and Benny's Envelope back first, whatever the strongest wins: both cost a first run as much as a strong deck or more.

**The one with a person's habits.** The table goes by the strongest. Where the other wins as often as he does, no number here mends it: read in the runs what he does that the strongest does not.

**What is no number to turn.** The Rest stays at 45%, and so does the sleep between the acts. 1 health after a case is 5 or 6 wins of 100, the steepest number there is, and it goes to whoever took no harm. Health for people comes last, and only for whoever is down before his question has been heard.

## Three rooms with a question of their own

2026-12-25. The strongest test player still won 15 of 40 with everything above in, so three of the rooms that were free for most ask something of how you play your cards. It is on Hard alone. No card is worth less, and nobody stays a turn longer for it.

| Room | What a card costs you | What it asks |
| --- | --- | --- |
| The Last Rally | A chair for 7 for each card after your third in a turn | Which three you play. The rest goes on the case. |
| Benny's Envelope | A glass for 3 for each card with a symbol you have played this turn already. A wild is never one | Different symbols on what you play, the doubles on the case. His steps ask what they ask on Regular and not 1.5 times that, for the room costs without the longer case. |
| The Undertaker | A bill for 10 for each card you play that costs nothing, one that is free only now too | Spend the free ones, or have the Block up. |

- **It is a blow of the room's own**, in your turn, once the card has done what it does. Block stops it, and he can fall by it. A card you spend is not one you play, and a favor is no card.
- **It is said three times before it lands.** The map says it: the lead's card, or the day strip for a case that comes by itself. The slip says it as the fight begins. And each card in the hand that would be struck for now has the health it would cost you over it, as END TURN counts it: a shield with a tick when your Block takes it all. The page finds that number by playing the card on a copy of the fight, so it cannot say another one than the fight does. Block you might get from a card you have not seen is not counted on.
- **In the code:** `mechanics/src/case/rooms/strikes.ts` strikes and foretells, the room's own file says when, the case's data say how hard. `Says.ahead` puts a rule on the map. A fourth room needs its data, its file and a row in `client/src/stage/room-blow.ts`.

**Counted before it landed.** The same meetings with the three questions and without them, health lost on average and how many it ended. The strong and middling decks are played carefully, a first run's deck quickly.

| Room | Strong and middling decks | Ended | A first run's deck | Ended |
| --- | --- | --- | --- | --- |
| The Last Rally | 1.9, now 14.3 (70 meetings) | 2, now 4 | 3.0, now 6.4 (26) | 1, now 2 |
| Benny's Envelope | 10.2, now 21.4 (60) | 0, now 6 | 21.7, now 25.4 (90) | 3, now 8 |
| The Undertaker | 13.4, now 28.4 (50) | 4, now 7 | 37.2, now 33.8 (8) | 0, now 0 |

Two in three of the strong and middling decks lost 5 or less in these rooms before. One in five does now. With Benny's steps at 1.2 times, he ended 10 of the 90 first runs' meetings and took 27.3. That is why they ask what they ask on Regular.

**Counted after it landed** (the players, 7ccb603140, forty runs each from the same starts as ccce395a69, 2026-12-25):

| | Won, of 40 | Before | Lost in Act 1, 2, 3 |
| --- | --- | --- | --- |
| The strongest | 17 | 15 | 0, 15, 8 |
| With a person's habits | 16 | 15 | 0, 13, 11 |
| A clever newcomer's first run | 5 | 4 | 5, 20, 10 |

None of the three moved by more than chance. The rooms take what they should where they stand, and almost no runs. From the strongest Benny's Envelope takes 21.8 health where it took 7.8, The Last Rally 13.6 where it took 3.0, The Undertaker 28.5 where it took 9.1 (counted on 32 of the forty). From first runs Benny takes 28 where he took 21 and ended 2 of the 15 that met him, the Rally 13.5 where it took 10 and ended 1 of 12, the Undertaker none of 5. So a question costs a strong deck health and no runs: more rooms of this kind would not bring it under 30 of 100. First runs stand at 9 of 80 over both builds, a little above the 2 to 8 of 100 asked for, and Benny's glass stays at 3.

What ends first runs is Down Number Nine: 6 of the 17 that met it, 4 of 16 before, far ahead of any other room. It ended 2 of 22 of the strongest and 1 of 19 by habit. If a room is ever made kinder on Hard, it is that one.

**The two rooms in reserve wait.** By the table above they would come now. They don't: a question took no runs from the strongest, and the owner has been asked what Hard shall be for somebody who reads everything and wins three runs of three on it. Nobody makes Hard harder before the answer. Their forms stand in commit 77ab35793a, and what they ask in [later.md](later.md).

## Left out, and why

- **Half Block as a law for every hard case.** Every card with Block on it would be worth half in a third of the fights. As the way of two men it is theirs. At Every Death in Harrow and the Croupier it took 13 to 15 from middling decks and little from strong ones.
- **"He strikes after his men".** It changes no total, and the page shows the total.
- **Half as much again on the hits at the Molly B and at the Women at the Gate.** Whoever was free stayed free, and whoever paid paid three times as much.
- **More for The Other Detective**, though it is often free. His people stand in sixteen cases. (The Last Rally stood here with him, as the eve of the boss. It has its question since, above.)
- **A question on turn 1 in Five Chairs.** It is the first room of the act, and nobody swings on turn 1.
- **Other blows that count something and were never raised**: the Judge's nephews, Julian Voorhees, the horses in Both Sides of the Street, the scene in Too Heavy, the air in Ten Cards. They are seldom met, or dear already. They come next if a count shows them free.
- **A shorter night between the acts, a Rest that gives less than today, a blessing or a card made weaker, fewer callers.** Not wanted.
- **The bishop and the toll on Regular.** Both are reasons to stay there too, and that is `staying.md`'s question. Regular is not this page's. The rules' data say `spares` and `best`, and to have either on both settings is to give it to both.
