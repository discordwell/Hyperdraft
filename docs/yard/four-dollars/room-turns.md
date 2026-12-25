# Rooms that ask something of a strong deck

Written on 2026-12-24, before any of it was built. Nine changes, each a sheet that can be built without asking. `level.md` says what a fight costs and where the level is set; this page says what a room does with a turn that is already won.

**Why.** A strong deck ends an ordinary case of Acts 2 and 3 on turn 1 or 2, and then the room's own idea was never on the table: no man came out of the dark, nobody in the crowd clapped twice, Rooke never asked. More health does not mend that, and a heavier blow does not reach a deck that is gone before it lands. So each room here puts its question into the turn the deck is already playing. The great turn stays, and it wins more where it is aimed.

**What it is held against.**

- On Hard the strongest test player wins 20 to 30 runs of 100, one with a person's habits 10 to 20, and a clever newcomer's first run ends in Act 2 or 3 more often than not. (The work began with another aim, 8 to 10 wins of 20 with a person's habits left where they are. This one took its place the same evening.)
- Act 1 stays as it is or gets kinder. Regular stays clearly kinder than Hard.
- First another question, then harder hits, then health.
- Never a cap on a card, never a rule against the best thing a player can do, never a clock, never a price for hitting. No damage on turn 1 that he could not have avoided.
- Nothing gets better by staying in a fight that is won.
- A boss ends on turns 3 to 5. What a room is about is seen, or answered on purpose, in at least four meetings of five.
- Each change stands in the place of something. Nothing is laid on top.

**How a room speaks.** One plain sentence, said large as the room begins. Pointing at its sign shows that sentence and one or two more. On the picture an icon and its number, with no sentence beside it.

## Before the first room: a place for the second sentence

Today a room has one `line`, and whatever it has to say stands in it, so some lines are three sentences long. `Says` in `packages/mechanics/src/case/rooms/rule.ts` gets `more?: string`, two sentences at most.

- Shown when the folded sign is pointed at, after `line`: `signWords` in `packages/client/src/encounter/RuleSign.tsx`, both returns.
- Said in the text game after the line: `packages/mechanics/src/case/module.ts`, where it writes "The odd rule here".
- On the case's page in the wiki, after the line.
- Never on the large slip.
- `observe` may give a `more` in place of the case's own, as it may give a `line`.
- Test: a room with `more` shows `line` alone on the slip, and both when its sign is pointed at.

**Built** on 2026-12-25: `says([line, more], …)` in `dsl.ts`, and `wholeRule` wherever both are said. The slip itself still shows the line alone, and says the second sentence to whoever points at it or holds it with a finger: read only at the sign it folds into, it came after the first card was played.

Paths below are inside `yard/`. "Printed" is the number in the fight's file, which Regular shows. On Hard `packages/content-noir/src/level.ts` raises it.

## 1. Down Number Nine

**Now.** One man comes out of the dark as each turn ends, and the cage asks 4. A strong deck fills everything on turn 1 or 2, and brings home whoever happened to stand there.

**The rule.** Each step you fill brings one man out of the dark, there and then. The cage asks 1 for each man on his feet. A turn in which no step was filled still brings one as it ends. Three men in all, as today, and five in the room at most. Each man on his feet when the cage goes up is 2 more max health, as today.

It stands in the place of the man a turn and of the cage's flat 4. With everybody home the case asks as many symbols as it does now. Waiting brings nothing more: the three men come with the first three steps.

| | Regular | Hard |
| --- | --- | --- |
| The cage as you walk in | 2 | 2 |
| For each man who comes up | 1 more | 1 more |
| For each man put down or talked up the ladder | 1 less, never under 1 | the same |
| A man home | 2 max health | 2 max health |
| Dig, the Deep Shift's blow | 12 | 18, as today |

**Where.**

- `packages/content-noir/src/act2/spine.ts`, `downNumberNine`: the line, and `up_before_the_shift_change` asks 2 of boot or key.
- `packages/mechanics/src/case/rooms/act2/cage.ts`. What it keeps gets an optional `came`, the turn a step last brought a man. `stepFilled`, for every step but the cage and the optional one, brings a man and notes the turn. `turnEnd` brings one only if `came` is not this turn. A small `lifts(es)` sets the cage's size to the men on their feet, at least 1, through `rewriteStep(es, { step: "key", key: cage }, { grow }, null)`. Call it after a man out of the dark, in `foes.gone`, and in `foes.came`: the two who come with the last wave have to count as well.
- Under a deal that makes steps longer (Dot's), the cage still asks 1 a man. `lifts` sets the size, so nothing else is needed.

**Signs.** The number on the cage's step moves as each man steps out. The room's sign keeps its lift and the number who would come home now. The sign over whoever comes next stands at the old workings as it does today.

**Words.**

- `line`: "Every step you fill brings a man out of the dark, and the cage asks 1 for each man on his feet."
- `more`: "Each one who rides up is 2 more max health. Fill none in a turn, and one comes anyway."
- `short`: as today, "3 men to bring up".
- On each man, as today: "On his feet when the cage goes up, he comes home: 2 more max health. Put him down, and he stays."

**The test players.** `value` already counts who would come home, and needs nothing. A player that plans two steps ahead has to read the cage's size after the first of them fills.

**Tests.** `packages/content-noir/test/acts-2-3.test.ts`: the cage asks 2. `act2-fights.test.ts`, "Down Number Nine": two steps filled in one turn bring two men and the cage asks 4; a turn with none filled brings one; a man put down takes 1 off the cage; it never asks less than 1. (The last wave's two men put 2 on it until 25 December 2026. They are nobody of Nell's now: `staying.md`.)

**A run saved before.** The step keeps the size it was saved with until the next man comes or goes, and is right from then on.

**The wiki.** The Deep Shift's hint: "Beat him before The Hum, which gives them all Grit and Shakes you. In Down Number Nine leave him standing if you can: he is 2 max health at the close, and 1 more on the cage." In `fights.md`, the row for Down Number Nine: "Each step you fill brings one more of the deep shift out of the dark, three in all, and the cage asks 1 for each man on his feet. Each of them on his feet when it goes up is 2 more max health. The one you put down stays there."

**Measured.** Fourteen boards, the quick player, Hard: 18.8 health and 2.9 turns before, 20.8 and 2.6 after; two fell before and three after. On another sixteen boards 12.6 and 14.4, and 2.2 men home in a won fight where it was 1.4. The strongest on four boards: 14.8 and one fell before, 5.3 and none after, every time on turn 2. On these he makes the rule pay, so do not count on it to make the run harder; the number below is the first to raise.

**The next number.** Dig at 22 on Hard: `deep_shift: { hit: 1.8 }` in `MEN`. That one has not been counted; at 24 the fourteen boards lost 26.4 a fight and three fell. He stands at Sluice Gate Nine too, so that fight is counted with it. More health for him is no answer: at 22 with a third more health the room took 30.3 and four fell.

**Built** on 2026-12-25, with Dig at 22 on Hard from the start. Two things are otherwise than above.

- The last wave, and whoever stands up again, come after the enemies' turn, where `foes.came` is not told. So the cage's size is set as your turn starts, too.
- `MEN.deep_shift` reaches The Long Drift as well: two of its men are Deep Shift.

Counted with the quick player on Hard, before and after. Sluice Gate Nine, 14 fights: 17.8 health in 4.9 turns and five fell; 19.5 in 5.2 and four. The Long Drift, 8 fights: 14.1 and 18.6 in five turns, and nobody fell. The room itself, 14 fights: 18.8 health in 2.9 turns and two fell; 25.4 in 2.7 and three. The strongest on four boards: 18.8 in 2.5 turns and one fell.

## 2. Yes or No, Mr. Sloane

**Now.** Rooke hits for 8 on Hard and 8 more for each different symbol. He asks nothing on turn 1, and nothing as the case closes, so a deck with a long answer gives it on turn 1 and is gone.

**The rule.** He hits for the different symbols you spend and for nothing else. On Hard he is asking as you walk in, and he gets his question in before the case closes. From turn 2 on, saying nothing counts as one symbol. A wild is no kind of its own.

It stands in the place of the 8 he hit for whatever you said.

| | Regular | Hard |
| --- | --- | --- |
| For each different symbol | 6 (6 and 6 more each today) | 10 (8 and 8 more each today) |
| Turn 1 | he waits, as today | he asks; silence is free |
| Silence from turn 2 on | 6, as today | 10 (8 today) |
| As the last step fills | the case closes, as today | he hits first, if he still stands |

So on Hard an answer of one kind costs 10 where it cost 16, one of two 20 where it cost 24, one of three 30 where it cost 32, and one of four 40, as before.

**Where.**

- `packages/content-noir/src/act2/fights/yes-or-no.ts`: `EACH` 6, `EACH_ON_HARD` 10, the two sentences, and `enemies: [{ ...slot(ROOKE), hardAtIt: "the_question" }]`.
- `packages/mechanics/src/case/rooms/act2/yes-or-no.ts`: `turnStart` forgets the last answer (`keep(es, null)`). The swing is `each` times the kinds, and from turn 2 at least 1 times. It replaces the printed number and is not added to it.
- `packages/content-noir/src/level.ts`: `lastBlows` in `CASES` becomes `boolean`, and `yes_or_no: { lastBlows: true }`. A hard case has none by itself.

**Signs.** The number over his head moves as cards are laid, as it does now. On turn 1 it stands at 0. The room's sign is the fist with "10 each".

**Words, on Hard.**

- `line`: "Rooke hits for 10 for each different symbol you spend, on the first turn too."
- `more`: "From turn 2, silence counts as one. He asks before the case closes."
- `short`: "One symbol counts twice", as today, and the cards show it on themselves.
- On him, "Hates a long answer": "His swing is 10 for each different symbol you spend."

**Words, on Regular.** `line`: "Rooke hits for 6 for each different symbol you spend." `more`: "Silence counts as one."

**The test players.** Nothing new to learn. They play the turn out, and the swing is in it. The player that chooses its spends has to try the short answer beside the one that fills most.

**Tests.** `act2-fights.test.ts`, "swings for every different symbol you pitched": none on turn 1 is 0, none on turn 2 is one kind, two kinds are two. New: on Hard he swings as the last step fills and the case closes after it; put down first, he does not.

**A run saved before.** He asks what he had planned that turn, and the new number from then on.

**The wiki.** Rooke's hint: "Spend cards with a single symbol, all of the same kind. They count twice, and he hits for each different one. On Hard have Block ready for the turn that closes the case."

**Measured.** Fourteen boards, the quick player, Hard: 6.4 health in 3.6 turns before, 13.9 in 3.8 after, nobody fell. At 8 a kind it was 8.5. On twelve boards of a person's habits 8.8 in 4.2 after. The strongest player on five boards 2.6 before and 3.2 after: he finds the short answer.

**The next number.** 12 a kind. Back: 8 a kind.

## 3. The Mayor's Special

**Now.** Reading the paymaster's book sends the crowd home. So the crowd is a nuisance to be cleared, and the book is a step like any other.

**The rule.** Read them the book, and everyone who is clapping turns on Hale, hits him, and leaves. Until then each of them mends him and makes his speech longer. Somebody gets on at every turn, not every other, and never more than two of them. Once the book is read nobody gets on.

It stands in the place of the crowd simply leaving. The question is whom you leave alive, and for how long: a card that hits everybody throws away what the crowd is worth. Waiting has its price each turn, 8 mended and a longer speech for each of them, and there are never more than four.

| | Regular | Hard |
| --- | --- | --- |
| Hale's health, printed | 273 (227 today) | 300 (250 today) |
| Each of the crowd | 30 health (14 and 16 today) | 30 |
| What each mends | 8 | 8 |
| His speech | 5, and 7 for each who claps | 11, and 9 for each who claps |
| What each does to him when the book is read | 40 | 50 |
| The book | 4 of lens or book, as today | 5, as today |

Today the Torpedoes lengthen the speech too. From now on only those who clap do.

**Where.**

- `packages/content-noir/src/act2/fights/mayors-special.ts`. `HALE` hp 273 (`MEN.mayor_hale_special` stays as it is and makes 300 of it). The three clappers have 30. `speech` is `attack(11)` on Hard and `attack(5)` on Regular; the rule adds the rest. The scene is `cycle([], [halt])` with the swap to `straight_through` it has. The book's `onFill` loses its three `fleeAll`. The rule's data: `{ id: "clapped", who, he: HALE, book: BOOK, each: 50, speech: "speech_to_the_folks", longer: 9 }`, and on Regular 40 and 7.
- `packages/mechanics/src/case/rooms/act2/clapped.ts`. `foes.attack`: on the move `speech`, `longer` for each of `who` in the room. `stepFilled` for `book`: for each of them, the nearest first, `dealHit(es, { src: "case" }, null, hale, each, false)` and then `defeatEnemy(es, uid, "fled")`. If he falls to the second of them the others still leave, and the case closes as it does whenever he goes down. `traits` on Hale, see below.

**Signs.** On each of the crowd a heart with 8. On the room's sign the number who are clapping, struck out once nobody is, as today. On the book's step the face of the crowd with 50 and how many. Each blow is seen by itself: one of them turns, throws, and is off the train.

**Words.**

- `line`: "Read them the paymaster's book, and everyone clapping turns on him: 50 each."
- `more`: "Until then each of them mends him 8 and puts 9 on his speech."
- `short`: "3 clapping", and "Nobody is clapping" when nobody is.
- On Hale, "Loves a crowd": "His speech is 9 more for each one clapping."
- In the log, for each: "One of them turns on him, 50."

**The test players.** They played it well with nothing told: the crowd turned on him in eight fights of ten. If a later count shows the crowd put down first, `value` gets 15 for each who claps while the book is still to be read.

**Tests.** New in `act2-fights.test.ts`: three clap, the book fills, Hale has 150 less and nobody claps; one put down before is worth nothing; his speech counts the three and not the Torpedo; nobody gets on after the book. "a rule's sign is struck out" stays. `on-the-case.test.ts` stays.

**A run saved before.** Hale and the crowd keep the health they were saved with. A book read before stays read.

**The wiki.** Hale: "Leave the crowd alone and read the book: everyone clapping hits him for 50. Block his Speech, which is longer for each of them. Keep a book for Strikes It from the Record." Bandsman, Committee Lady and Well-Wisher, one hint: "Don't hit them. Once the book is read, each of them turns on Hale." In `wiki/entries.ts`: "He makes speeches. Everybody who stands there and claps makes them worse, and heals him, until somebody reads them the book."

**Measured.** The quick player, Hard. Ten boards of careful runs: 13.0 health, 4.8 turns and two fell before; with 7 for each who claps 11.8, 4.3 and none, with 10 for each 12.2, 4.5 and none. Ten boards of a person's habits, 9 for each: 6.5 in 4.9 turns and one fell before, 7.3 in 4.5 and one after. The strongest on five boards, 9 for each: 11.6 before and 15.0 after, and the same two fell, which had walked in with 16 and 13 health. The case ended on turn 4 each time, where it had taken 4 to 6. A deck that hits everybody lost 7 before and 41 after, and was never beaten: it is the deck the room asks something of.

**The next numbers.** Down: 5 for each who claps, then 273 health on Hard. Up: his ribbon and his strikes, not his health. With 363 health he took 14 to 17 and the fight went to turn 5 and 6, which is too long.

**Built** on 2026-12-25. Three things are otherwise than above.

- The crowd turns from what the step does as it fills (`{ op: "mech", id: "case", ev: "turns", n }`, 40, and 50 in `hardOnFill`), and not from `stepFilled`. So the step's tab, its words and the wiki say it.
- Each who turns acts in a block of his own, and the log's block says whose it is (core `EventBlock.actor`). So the page shows him do it out of his turn.
- Hale stands at 301 on Hard, for his health is rounded up. His hint in the wiki says "for 40, or 50 on Hard", since it has to be true on both.

Counted again with the quick player on Hard, 9 for each: ten boards of careful runs 13.0 health in 4.8 turns and two fell; 11.6 in 4.4 and none. Ten of a person's habits 6.5 in 4.9 and one fell; 7.3 in 4.5 and one.

## 4. The last man in Every Death in Harrow and The Quiet House

**Now.** Two hard cases of Act 3 end with a man or woman at full health when every other step is done, and a hand of symbols has nothing to do. Acts 1 and 2 already have the answer: once every other step is full, any symbol goes on the man himself, each worth 6 of his health. In Act 3 that is next to nothing.

**The rule.** The same rule, in both rooms, with each symbol worth 12. They stand longer for it. It stands in the place of the turn that asked nothing.

| | Regular | Hard |
| --- | --- | --- |
| A symbol on the Recorder or the Matron | 12 | 12 |
| The County Recorder's health | 144, as today | 302 to 423 by the day (230 to 322 today) |
| Matron Pruce's health | 130, as today | 260 to 364 by the day (182 to 255 today) |

In Acts 1 and 2 a symbol stays worth 6.

**Where.**

- `packages/content-noir/src/dsl.ts`: `defeatOrLay(enemy, worth = A_SYMBOL)`, and `A_SYMBOL_IN_ACT_3 = 12` beside `A_SYMBOL`.
- `act3/cases.ts`, step `defeat_the_recorder`, and `act3/fights/quiet-house.ts`, step `defeat_pruce`: `defeatOrLay(…, A_SYMBOL_IN_ACT_3)`. The engine (`mechanics/src/case/lays.ts`) needs nothing.
- `level.ts`, `MEN`: `penhallow: { hp: 2.1, hit: 1.4 }`, `matron_pruce: { hp: 2, hit: 1.15 }`.
- Four places say "of his health", and one of these two is a woman: `mechanics/src/case/text.ts`, `client/src/encounter/band.ts` (twice), `protocol/src/narrate.ts`, `wiki/src/cases.ts`. Say "each worth 12 health" everywhere.
- The number is written as 6 for all in `games/four-dollars/wiki/numbers.ts` (`ON_HIM`), `wiki/questions.ts`, `wiki/terms.ts`, `content-noir/src/wiki/rules.ts` (rule 197) and `test/questions/against.ts`. Read it off the step.

**Signs.** As in Act 1: the step's plate opens on him, with the symbols it has and how many more would put him down.

**Words.** Rooms with no new sentence. The step: "Defeat the Recorder, or any symbol, each worth 12 health: 3 here, 18 to go". Pointing: "Once every other step is full, any symbol goes here too, each worth 12 health."

**The test players.** They know the rule from Act 1, and they read the worth off the step already (`packages/sim/src/eval.ts`).

**Tests.** `content-noir/test/any-symbol-on-him.test.ts`: both cases join its list, with the worth read off each. New: 12 symbols on the Matron on Regular take 144 from her, and she is down for good and the case is over, though she gets up when she is beaten by hand while a step is open.

**A run saved before.** Whoever stands there keeps the health he was saved with. His step takes symbols as soon as the others are full.

**The wiki.** Rule 197: "With seven people, once every other step is full, any symbol goes on their own step too: 6 health each in Acts 1 and 2, and 12 in Act 3. It comes on top of what you hit, whatever their Block and whoever stands before them." The Recorder's hint gets: "With both steps full, spend what you have left on him: 12 each." The Matron's: "With the linen room and the charts done, any symbol is 12 off her, and a card you spend wakes nobody."

**Measured.** The quick player, Hard. Every Death in Harrow on both sets of boards, 22 fights: 28.4 before, 24.4 after, in the same five turns. With 12 a symbol and no more health it was 16.3 on ten of them, which is too kind; with 6 a symbol 19.9 against 21.4, which is next to nothing. The Quiet House on 12 boards of a person's habits: 7.8 in 5.4 turns and one fell; 8.8 in 4.4 and none. By hand in Every Death both steps were full on turn 3, and on turn 4 three spends were worth 60 to 80 of the 240 he had left, about what the same three cards hit for. That is the question, and it closes.

**Built** on 2026-12-25. Two more places say what a symbol is worth, and both spoke of a man or of the old number: the slip that comes out as the last step opens now reads "Any symbol goes here now: 12 health each.", and the step pointed at reads "Any symbol goes here, each worth 12 health. What you hit and what you put here add up." Counted at their doors, the quick player, Hard, 24 fights each, half strong decks and half middling: Every Death in Harrow 26.1 health in 5.3 turns before and 23.5 in 4.9 after, one fell before and two after; The Quiet House 8.1 in 5.1 and 9.0 in 4.3, one fell before and none after.

**Said from the start** in Every Death in Harrow, whose rule it is, since 2026-12-25 (somebody missed it for a whole fight): "Once every other step is full, any symbol goes on the Recorder too: 12 health each." Its sign, a wild and −12: "In the end any symbol goes on him".

**The next number.** His hits, 1.4 to 1.6 and hers 1.15 to 1.3.

## 5. Air

**Now.** A strong deck does all three decks of the wreck on turn 1, with most of its air unused.

**The rule.** Before the first card, on the lead itself, he says how deep he will go. *To the trunk* is today's dive with a trunk that asks 1 less. *To the strongroom* goes one deck further, where every turn takes 3 air. Short of the strongroom the trunk pays like the hold: gold and a card, the slab of black glass, and no relic.

It stands in the place of a dive with one answer. Nobody who takes the trunk loses anything.

| | To the trunk, Regular / Hard | To the strongroom, Regular / Hard |
| --- | --- | --- |
| The first deck, any | 2 / 3 | 2 / 3 |
| The hold, key or boot | 4 / 5 | 4 / 5 |
| What the divers came for, lens or key | 3 / 4 (4 / 5 today) | 3 / 4 |
| The strongroom, key or boot | none | 6 / 8 |
| Air | 10, from turn 8 each turn takes some | the same, and 3 a turn once the trunk is up |
| Pays, all the way down | 14 to 20 gold, a card, a relic, the slab | 35 to 45 gold, a card, two relics (one until it was counted, 2026-12-25), the slab |
| Pays, turned back at the trunk | as above | 14 to 20 gold, a card, the slab |

**Where.**

- `packages/content-noir/src/act2/fights/air.ts`: one function makes both cases. `air` keeps its id. The new one is `air_to_the_strongroom`, "Air to the Strongroom", with the same people, waves, plate and optional step.
- The lead `a2_47_air` keeps its id, and its target becomes `{ kind: "split", routes: [{ name: "To the trunk", case: AIR }, { name: "To the strongroom", case: AIR_TO_THE_STRONGROOM }] }`. "Mr. Ashworth's Letter" in Act 1 is a lead of this kind, and the card, the map and the test players already know it.
- `packages/mechanics/src/case/rooms/act2/tank.ts`: the data may have `below: { step, takes }`. What a turn takes is the greater of that, once `step` is filled, and today's. A turn that wants more than there is hauls him up with what he has, as today.
- `level.ts`, `CASES`: the new case has the row `air` has.
- `client/src/shared/assets/acts/act2.ts`: the new case shows the plate of `air`.

**Signs.** On the lead two routes, each with its depth and its pay. In the dive the step you are on and the next, as every case shows them. His bubbles and the glass as today.

**Words.**

- To the trunk. `line`: "You have 10 energy for the whole dive, and it doesn't refill." `more`: "From turn 8, every turn takes some too. Going up takes a turn."
- To the strongroom. `line`: "You have 10 energy for the whole dive, and below the trunk every turn takes 3 of it." `more`: "Short of the strongroom there's no relic. Going up takes a turn."

**The test players.** The routes are priced as the ones of Act 1 are. In the dive a deck not reached is worth 8 to them; the strongroom is worth 12 to somebody who has said he would go there, for the relic hangs on it.

**Tests.** `act2-fights.test.ts`, "Air": the five it has, for both cases. New: with the trunk up the next turn takes 3; with 2 left he is hauled up and has no relic; the strongroom done he has it. The lead opens both.

**A run saved before.** A dive under way is today's dive to the end. A lead on the board shows the two routes.

**The wiki.** The Diver's hint: "Beating him pays nothing. Go down by spending cards, which costs no energy, and keep your 10 energy for Block and for the men in your way. Choose the strongroom only if you fill a big step fast: below the trunk you have two turns, or three." The new case has a page of its own.

**Measured.** The dive as today took 8.9 in 3.6 turns on eight boards. A dive with no bet, where he could simply go further down, was tried on sixteen: 12.1 before and 9.7 after, 15 of 16 reached the trunk both times, and the quick player never went below it. That is why the choice stands before the first card. By hand a strong deck did today's whole dive on turn 1 and laid all eight for the strongroom on turn 2 with two breaths left. The choice itself, counted: `fights.md`, 47.

## 6. Captain Royce

**Now.** He hands you a paper every other turn from turn 3. A strong deck is through with him by then, or signs without thinking.

**The rule.** On turn 1 a relic lies on top of his drawer, seen and named. Sign It is in your hand that turn. Sign, and the relic is yours, and the Signed Statement is in your deck for good. When turn 2 begins it has gone back into the drawer. The later papers are as today.

It stands in the place of a first turn in which he only talks. Both prices last the whole run, and nobody is hurt by looking.

| | Regular and Hard |
| --- | --- |
| On the drawer | one uncommon or rare relic you do not have |
| The price | one Signed Statement: a dead card, and 1 more on the last boss's biggest step |
| How often | once, on turn 1 |

**Where.**

- `packages/content-noir/src/act1/fights/royce.ts`: the rule's data says that there is a drawer.
- `packages/mechanics/src/case/rooms/act1/signed.ts`. It keeps `{ top }`. `turnStart` of turn 1 rolls `rollRelics(game, run, rngKeys.bonus(es.enc.key, 40), relicPool(game, run, ["uncommon", "rare"]), 1, 0)[0]` and puts the pen in hand (`lendToHand`). `turnStart` of turn 2 forgets it. `hears.signed` on turn 1 gives the relic, `giveRelic(es, top, "drawn")`, and holds back nothing: there is no blow on turn 1, and one paper buys one thing. If he shows his blackjack for turn 2 it stays.
- In a run whose deal has no relics (Judge Birdsall's) the pool is empty. Then nothing lies there and there is no pen on turn 1.

**Signs.** On turn 1 the relic's own picture on the room's sign; pointing at it reads the relic. From turn 2 the paper, as today. The relic goes to his row the way every relic does.

**Words.**

- `line` on turn 1, by `observe`: "On top of his drawer lies the Press Card: Sign It now and it's yours, but the paper stays in your deck." The relic's name is the one that lies there.
- `line` from turn 2, and in a run with no relics: "Every other turn he hands you Sign It: he holds back one blow, but the paper stays in your deck."
- `more`: "Each paper makes the last boss ask 1 more."
- `short`: "Sign It: the relic is yours" on turn 1; then as today.

**The test players.** A paper is worth 10 health to them, and a relic what they give one in a shop. If that number cannot be read in a fight, use 12.

**Tests.** `act1-fights.test.ts`, "Captain Royce". The pen is in hand on turn 1 and gone on turn 2, and back on turn 3. Signed on turn 1: one relic more, one paper, and the blackjack still comes. Not signed: no relic, and none on turn 3. Under a deal with no relics there is no pen on turn 1. The same seed shows the same relic.

**A run saved before.** Saved on turn 1, there is nothing on the drawer. From turn 2 nothing is different.

**The wiki.** His hint: "On turn 1 the relic on his drawer is yours for one Signed Statement, and it won't be offered again. After that, Sign It only when a blow would land that you cannot Block. Every Signed Statement stays in your deck and makes a step of the last boss ask more." In `entries.ts`: "He wants your name on a paper. Sign it, and the blow doesn't come, but the paper stays in your deck. The first one buys what lies on his drawer."

**Measured.** One paper costs a strong deck 6 to 8 health a case for the rest of the run, by the count of the one who tried it. So a relic for a paper is close to even, and that is what makes it a question. By hand twice, one signed and one not. Not counted over whole runs.

**Built** on 2026-12-25. Four things are otherwise than above.

- On turn 1 the pen says "The Press Card is yours." and not that he holds back one blow, which was untrue there (`RoomRule.cardText`).
- Pointed at on turn 1, the sign says what the relic does before "Each paper makes the last boss ask 1 more."
- A relic gained in a fight was not seen going anywhere. It leaves the sign, hangs large over the drawer, and is on the shelf as it lands.
- The test players had never signed a paper of his, before or after: his room counted the papers lent for the fight too, so the search priced each a second time, at some 200 to 300 health. They read it right now, and a relic is worth to them what one is at the door.

Counted at his door, the quick player, Hard, 24 fights each, half strong decks and half middling: 10.8 health in 4.7 turns before and 9.6 in 4.4 after, nobody fell; he signs on turn 1 in 23 of the 24. The strongest on six strong decks: 7.0 before, 0.5 after. Part of that is that they now sign for a blow as well.

## 7. Ma Mulcahy's Table

**Now.** They swing first and sit down on turn 3. A strong deck never sees the supper the room is about.

**The rule, on Hard.** They are at supper as you walk in, and hungry: each has 8 less health than he should. Let them eat, and they have it back. Hit one, and all three get up with 2 Grit and never get it. From turn 2 on, as today. Regular stays as it is.

It stands in the place of a turn 1 in which they waited. The 8 less is so that a deck that turns the table over on turn 1 pays nothing for having done it.

**Where.**

- `packages/content-noir/src/act1/fights/ma-mulcahy.ts`: `hardAtIt: "supper"` on all three places, and `mech: saysOnHard(today's, { says, rule: { id: "hungry", short: SUPPER } })`.
- `packages/mechanics/src/case/rooms/act1/hungry.ts`, new, a dozen lines: `turnStart` of turn 1 takes `short` off each one's health and leaves his most as it is.
- A relic or a Habit that hits by itself on turn 1 spoils the supper with no choice made. If the condition `anyHit` can be asked for hits of a card you played, ask that. If not, leave it, and say so where the change lands.

**Signs.** On each a plate with a heart and 8, as at every supper today. Their bars show the 8 missing.

**Words.**

- Hard, `line`: "They're at supper: hit one, and all three get up with 2 Grit."
- Hard, `more`: "Only a card's blow gets them up; left alone they mend 8. Every other turn they sit down again."
- Regular, `line`: "Every other turn is supper: hit one then, and all three get up with 2 Grit." `more`: "Only a card's blow gets them up. Left alone at supper they mend 8."
- `short`: "Hit nobody at supper", as today.

**The test players.** Nothing new.

**Tests.** `act1-fights.test.ts`: the two of today. New, on Hard: they begin 8 short; a turn 1 without a hit makes them whole; a hit on turn 1 has all three up with 2 Grit on turn 2, still 8 short. On Regular they begin whole.

**A run saved before.** Whole, and at what they were at.

**The wiki.** Big Pat's hint stays, and gets: "On Hard they're eating as you come in. Ask Ma while they do, or knock down two before they are up."

**Measured.** Sixteen boards, the quick player, Hard: 0.8 health up both before and after, 3.4 turns and 3.1. The supper was spoiled in 14 of the 16 where it had been 6. So it costs nothing, and the room is seen on turn 1.

## 8. Visiting Hours

**Now.** More cards in a turn than there are of them, and they stand still; three such turns wake the ward. A deck of small cards closes it by laying, and nobody looks up.

**The rule.** Every card you play puts 1 on *Wake the ward*. More cards in a turn than there are of them, and they stand still, as today.

It stands in the place of "three noisy turns", which goes, and the step asks more for it.

| | Regular and Hard |
| --- | --- |
| Wake the ward, lips or boot | 14 (8, or three noisy turns, today) |
| Each card played | 1 on it, whatever it is |

**Where.**

- `packages/content-noir/src/act1/fights/visiting-hours.ts`: the step is `[symbols(14, "lips", "boot")]`; the deed and `TURNS` go.
- `packages/mechanics/src/case/rooms/act1/ward.ts`: `cardDone` hushes as today and then `runAtOnce(es, [{ op: "fill", n: 1 }], …)`; `turnEnd` no longer counts a deed.
- The step can fill in the middle of a turn. The case closes as it does when a card fills a step anywhere.

**Signs.** The row fills by one as each card is played, with the small sound a symbol makes. The number beside END TURN as today.

**Words.**

- `line`: "Play more cards in a turn than there are of them, and they stand still." What the sign at its head counts.
- `more`: "Every card you play puts 1 on Wake the ward."
- `short`: as today, "2 more cards, and they stop".

**The test players.** They see it in the row. One that plans its cards by what they do has to count 1 symbol for each.

**Tests.** `act1-fights.test.ts`, "Visiting Hours": the standing still as it is; three cards played are 3 on the row; the fourteenth closes it in the turn. `lead-jobs.test.ts` and the wiki's worked example of a Quiet Job (`games/four-dollars/test/questions/first.ts`, "quiet-hit") close this case with a fixed hand and have to be played anew.

**A run saved before.** The step keeps the 8 it was saved with, and the cards count on it. The noisy turns it had count for nothing.

**The wiki.** The Visitor's hint: "Every card you play is 1 on the step, so play the small ones and spend the rest. More cards in a turn than there are visitors, and they stand still."

**Measured.** Sixteen boards, the quick player, Hard: 0.6 health lost before and 2.1 gained after, in 3.25 turns both times. A little kinder, which Act 1 may be. Regular has the same numbers there and was not counted by itself.

## 9. Dot's run: past the limit, one of them goes first

This is a rule of one witness, not of a room. Whoever does not choose Dot never meets it.

**Now.** In her run whoever is beaten gets up again and only steps close a case, so everything is about how much a hand can lay. The limit is ten cards, which is no limit, and nine cards laid at once are answered by nobody.

**The rule.** Her spend limit is 6, and you may go past it. For each card past it, before any of them lands, the first in the row who has not moved this turn makes his move; then the next. On turn 1 it is the move he shows for the next turn. Whoever has moved so has no other move that turn. With nobody left to move, more cards are free. Whoever only comes in with a wave never moves as he comes. Cards played with Both do not count.

It stands in the place of the ten, and of half of what her steps ask on top: a step asks a quarter more, not half more. A deck that lays six cards has a kinder run than today, and one that lays ten pays with four moves, or puts somebody down first.

| | Regular and Hard |
| --- | --- |
| Spend limit | 6 (10 today) |
| For each card past it | one of them goes first |
| A step that asks for two or more | a quarter more (half more today) |
| Whoever is beaten | up after 2 turns with half his health, as today |

One number for the whole run, said before it begins. A limit that got shorter in Act 2 would have to be found out by being hit.

**Where.**

- `packages/content-noir/src/witnesses/dot.ts`: `SPEND` 6, `STEPS` 12500, `rules: { …, oneGoesFirst: true }`. The seven names in `leaves` come out of that list: Big Score, Chaser, the Typewriter and the others raise a limit that is one again.
- `packages/core/src/content.ts`, `DealRules`: `readonly oneGoesFirst?: true`.
- `packages/core/src/engine/enemy-turn.ts`: `goesFirst(es, uid)`. His own Block goes as it does when his turn begins, he makes the move he shows, and then he has none (`intent` null) until the next turn begins. The phase is the player's again after it, unless that was the end.
- `packages/mechanics/src/case/module.ts`, `spendSets`: under this rule the whole hand may go down.
- `packages/mechanics/src/case/spend.ts`, `endTurnSpend`: after what the turn's end sets off and before the first symbol lands, once for each card past the limit. If the case or the run is over by then, stop.
- `packages/core/src/engine/forecast.ts`: what is shown beside END TURN has these moves in it as the cards are laid.
- On Hard whoever has gone first has no last blow as the case closes. The others keep theirs.

**Signs.** The seventh card laid lights the first man in the row, the eighth the next, and the number over END TURN counts those blows in. Take the card back, and he is dark again. The next free place is red and says under the pointer who moves for one more; once nobody is left to, it is a free place like the first six (2026-12-25).

**Words.**

- On her page before the run: "Nobody stays down: only steps win. Spend 6 cards a turn; for each more, somebody moves early."
- Exactly: "Whoever you beat lies still for your next 2 turns, then stands with 50% of their health. A step that asks for two or more asks for 25% more. Your spend limit is 6, and you can go past it: for each card more, the first of them who hasn't moved makes his move before your cards land, on turn 1 the one he shows for the next, and he has no other that turn. With nobody left to move it costs nothing. A case with no steps closes as it always did."
- On the man, pointed at while he is lit: "He moves early: you're past your limit."

**The test players.** They have to try spends past the limit; `spendSets` offers them, and the moves are played out in front of them. Watch that the longer list does not eat their time.

**Tests.** `witnesses.test.ts`, "Dot Pruitt". Six cards laid and nobody moves. Eight, and the first two in the row have moved, before a symbol lands, and neither moves again. A man put down or stopped is passed over. Nobody left: the tenth card is free. A man who came in this turn does not move. In any other run the seventh card cannot be laid. A Chaser raises the 6.

**A run saved before.** The new limit counts from the next turn. A case under way keeps the size of its steps.

**The wiki.** Her page takes the exact text. The seven cards and relics lose "not in Dot's run".

**Measured.** Three decks of her run in Act 1, the night court, Captain Royce and Visiting Hours, 36 fights for each row, the quick player:

| Her run in Act 1 | Health a fight | Moves they made a fight | Fell |
| --- | --- | --- | --- |
| today | 5.8 | 1.0 | 0 |
| limit 6, steps half more | 9.0 | 1.7 | 1 |
| limit 5, steps half more | 11.5 | 2.1 | 0 |
| **limit 6, steps a quarter more** | 6.7 | 1.1 | 1 |
| limit 6, steps a tenth more | 6.2 | 1.0 | 1 |

So with the shorter steps Act 1 costs about what it does today, and with the long ones it gets dearer, which it must not. In Act 2, with steps half more, two decks lost 34 and 18 a fight before and 41 and 26 with a limit of 6, on seven to nine fights each, half of them lost before and after: too few to say more than that it is not kinder. The quarter has not been counted there.

**The next number.** 5 in place of 6.

## What is built first, and beside what

1. **Down Number Nine, Yes or No and the Mayor's Special**, and with the first of them the place for the second sentence. Then the whole runs are counted, thirty for each player.
2. **The last man in the two rooms of Act 3, Captain Royce, Ma Mulcahy's Table, Visiting Hours.** One count of Act 3 after them.
3. **Air.**
4. **Dot's limit**, last. It touches the engine, and nobody meets it who has not chosen her.

They can all be built at the same time. Each has its own fight file and its own rule file. Five files are shared, and in each of them everybody touches only his own rows: `level.ts` (2, 4, 5), `games/four-dollars/wiki/hints.ts` (all), `packages/content-noir/test/act2-fights.test.ts` (1, 2, 3, 5) and `act1-fights.test.ts` (6, 7, 8), and `fights.md` (all). Two reach further than their own room: 4 changes how a symbol's worth is said wherever it is said, and 9 changes the end of a turn in the engine.

**If the strongest falls under the aim, turn back in this order.** First the Special: 5 for each who claps in place of 9. Then Hale's health on Hard, 300 to 273. Then Rooke, 10 a kind to 8. The rules themselves stay.

**If he stands over it, and he will.** First Dig in Number Nine. The room turns alone move few wins. A reckoning from the health they take put the strongest at 47 of 100 with them and 50 without, and a person's habits at 48 and 51. With each room's next number it was 45 and 44. So these nine are the question, and the harder hits in the other cases of Acts 2 and 3 have to bring the wins down. That is the next round, and it starts from this page.

**Counted.** Health lost a fight, turns, and how many fell. Hard. The quick player unless it says otherwise. The same boards before and after.

| Room | Boards | Before | After |
| --- | --- | --- | --- |
| Down Number Nine | 14 | 18.8, 2.9, 2 | 20.8, 2.6, 3 |
| Down Number Nine, the strongest | 4 | 14.8, 2.5, 1 | 5.3, 2.0, 0 |
| Yes or No | 14 | 6.4, 3.6, 0 | 13.9, 3.8, 0 |
| Yes or No, the strongest | 5 | 2.6, 3.4, 0 | 3.2, 3.6, 0 |
| The Mayor's Special, with 10 for each who claps | 10 | 13.0, 4.8, 2 | 12.2, 4.5, 0 |
| The Mayor's Special, a person's habits' boards | 10 | 6.5, 4.9, 1 | 7.3, 4.5, 1 |
| The Mayor's Special, the strongest | 5 | 11.6, 4.6, 2 | 15.0, 4.0, 2 |
| Every Death in Harrow | 22 | 28.4 | 24.4 |
| The Quiet House, careful runs' boards | 8 | 6.1, 4.4, 0 | 10.5, 4.3, 0 |
| The Quiet House, a person's habits' boards | 12 | 7.8, 5.4, 1 | 8.8, 4.4, 0 |
| The Quiet House, the strongest | 2 | 14.5, 4.0, 0 | 0, 4.0, 0 |
| Ma Mulcahy's Table | 16 | up 0.8, 3.4 | up 0.8, 3.1 |
| Visiting Hours | 16 | 0.6, 3.25 | up 2.1, 3.25 |

Ten or fourteen boards tell a room that got twice as dear from one that did not. They do not tell 13 from 12, and the rows of the strongest say only that nothing breaks.

## One for the road

No. The card of the last case that came along into the next one, free, was loved by the one who tried it, and it has gone out of the game with everything that hung on it. The best way to play it was to stay in a fight that was won and turn the deck over until the right card was the last. A thing that is best when it is dull is not kept, whatever it does for the wins. It would have made first turns stronger besides, which is the opposite of what these rooms are for.

## Tried, and not kept

**In these rooms.**

- Rooke at 8 a kind: 8.5 health where 10 a kind takes 13.9, and no other question. Ten a kind with a third more health: 10.4. The longer fight gave the short answers more turns.
- Hale's crowd with 7 on the speech for everybody in the room, the Torpedoes too: 12.4. Putting a Torpedo down then paid twice, and the crowd was not the thing that mattered. Ten for each who claps: 12.2.
- Six a symbol in Act 3: it hardly showed. Twelve with no more health: the two rooms became cheap.
- Every noise in the ward 1 on a row of 12: over by turn 2 in five fights of sixteen.
- In the dive, a card laid takes air: only 6 of 16 reached the trunk where 15 had. Going deeper with no word given first: the players never did.
- Royce's drawer full again after each paper: four to six relics for whoever waited. Two energy for a signature: always right.

**Other rooms.**

- *Crates Off the Molly B.*, a crate for each step you fill: 21.5 health before and 17.9 after. Kinder, and it is Number Nine's own shape a few days away. Its turn comes with the other cases of Act 2.
- *The Other Detective*, the first in the row goes first when a step fills: 2.8 and 3.7 before, 3.3 and 3.8 after. Nothing.
- *The first in the row goes first, in every case*, when more than one step fills in a turn: two times of three it was a plain blow, and it gave every room the same shape.
- *The Midnight Incline*, a sleeper who has got up as his still wakes to their own symbol: fair, and small. The last fights get their share last, when it is known who arrives there and with what.
- *Three Minutes with Victor*, one relic more for three minutes with him on his feet: it pays a strong deck for not playing, and it is a clock.
- *Mrs. Abernathy's Glass*, her hatchet for each step you fill: 1.9 and 1.8. *The School*, a boy put down gets up again: 5.9 and 13.9, and it asks enough already.
- *The Civic Improvement Ball*, a second one of the card in the glass to take home: the same to the point, and most took it without knowing. *Ashworth's Mirrors*, whoever is beaten steps out of the glass again: 19.5 and 19.9, in a room that is dear.
- *The Dolan Brothers*, the one who is told swings at his brother there and then: seen, and no turn was better for it.
- *Sluice Gate Nine*, three men behind the gate whom the water takes one by one: a good fight, kept in reserve. One boss of Act 2 at a time.
- *The Ashworth House*, four ways to have his reflection step out sooner: none held.
- *June's run*, symbols left over stand on the next case and its people are waiting: it holds, and it is small.

**Left alone, because they ask already.** The Ragman, Election Night, Pruitt's court, Sluice Gate Nine, the School, the Dolan Brothers, Fingers Farrow, the Athenaeum Choir, the Jungle under the Viaduct.

## What nobody has seen yet

- A whole run with all nine in it. Each was played and counted by itself.
- The choice on the lead for Air, and Royce's relic over a whole run.
- Dot's shorter steps in Acts 2 and 3.
- Any of it on Regular. The numbers there are reckoned from today's.
- The type check and the tests: the trials were played, and are not what will land.
