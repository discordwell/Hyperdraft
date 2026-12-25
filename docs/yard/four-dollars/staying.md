# Staying in a case that is won: what pays for it, and what changes

Written on 2026-12-25, before any of it was built. A change that is in the game says **Built** under its title, and all of them are since that day.

**The question** (the owner, 24 December 2026, on the last card of a case coming along to the next: "this leads to optimal play being unfun where people cycle through their decks to pick the right card"). Would somebody who plays as well as possible stay a turn longer for it, or lay a card for nothing? If yes, it goes or it is mended.

- **What passes:** a case that closes by itself as soon as nothing is left that could hurt or help. Or something fixed, the same however long he stays.
- **What does not:** anything whose worth hangs on the card played last, on the cards in the hand, or on the state the room is left in.

Where nobody is left who strikes, a turn costs nothing, so in Harrow a small prize is enough to hold a person there. In twenty runs on Hard the strongest test player stayed in 20 of 440 won fights, 15 times for one turn. It won 10 runs with staying and 9 without. So none of this wins runs. It is about what the best play asks a person to do.

## The five cases that pay for waiting

Chosen on 2026-12-25 out of ten proposals. Nobody's word is waited for: each is built as it stands here, a landing each, and says so under its title.

**How sure this is.** Each rule is argued from the rules of the game, not played. The proof planned for it, hands dealt at random with the question asked after every card, was not run. The figures under **Counted** come from 24 December, before Act 3 got harder on Hard. Those under **Built** are of the build. Each case was held open up to four turns on the boards of whole runs, by a planner that keeps its health up and gathers what the case pays, and then closed. That is 8 to 13 boards a case: enough to see a prize for waiting, too few for a point of health.

**Played by hand and searched, later on 2026-12-25,** on 14 strong boards with up to three first hands each, and up to three turns past the first one that could close: the Pot, Dunphy's and Around the Block never left a dollar, a card or a point of health more. The Funhouse and Five Chairs did on Hard, by the last blow alone.

**The last blow, once for Acts 2 and 3.** On Hard whoever shows a blow lands it as an ordinary case closes. He lands it this turn too if the case stays open, so waiting alone saves nothing. The cards that would have closed the case can stop the blow instead, and then a turn more is worth what they stop, if the next turn is a quiet one. That is so in every ordinary case of both acts. The most seen: 29 health in The Last Car up the Hill (35 on turn 4, 64 two turns later), and 20 and 15 in The Funhouse (45 on turn 3, 65 on turn 4; 19 and 34). It is a price for closing, no pay for waiting, and it stays.

### The Pot

**Built** 2026-12-25. Held open on 8 boards of Act 1: closing now paid $37 on the average ($35 before), and no turn more ever paid a dollar better. The sign says what their blows will leave if the turn ends as it stands: 40 → 20.

**Now.** "The pot grows $10 a turn while they both roll. Each of them hits for 4, and 1 more for every $10 in it." The strongest test player once stayed nine turns at full health, for $104.

**Then.** "There's $40 in the pot. Every blow that hurts you knocks $10 out of it." Nickels hits for 5 and the Butcher for 7, on both settings. "Switch his dice" goes.

**Why.** Nothing puts a dollar in, so the pot is never fatter a turn later. **At its worst** he stops every blow, and then now and later pay the same.

**What stays.** The fat pot, and walking out with it. He sees all of it as he comes in, and the question is how much is left at the corner.

**Counted** in 16 fights: $28 on the average, and about $34 by the new rule read off the same fights. A slow hand without Block gets less: $10 to $20 on turn 4, where it is $40.

**Steps.**

1. `content-noir/src/act1/fights/the-pot.ts`: `OPENS` 40, and `TAKES` 10 in place of `GROWS_BY`, `MOST`, `HIS_DICE` and `HIT`. The two moves are `attack(5)` and `attack(7)`. The line is the one above, its short form "A blow that hurts takes $10". `rule: { id: "the_pot", opens: OPENS, takes: TAKES }`, `optional: null`, and the pay is `{ min: 0, max: OPENS }`.
2. `mechanics/src/case/rooms/act1/pot.ts`: `turnStart` only opens the pot. `turnAhead`, `hears.pot`, `rolling`, `grown` and `TENS_IN_THE_POT` go. New is `afterHit(es, s, hit)`: if `hit.attack` and `(hit.lost ?? 0) > 0`, the pot is `takes` less, never under 0, with the `emitMech` that `hears.pot` had. `observe` loses "The pot stays as it is". `carries` and `value` stay.
3. `games/four-dollars/wiki/hints.ts`. nickels: "Every blow that gets through takes $10 out of the pot. His is the lighter one: 5 Block stops it." the_butcher: "Stop his blow, or be gone before he lands two. You need not beat him." `entries.ts`, both: "He wants the pot back: every blow of his that hurts you knocks $10 out of it."
4. `fights.md`, 19. **Best:** all your cards on the way out, and Block for one of the two. **Wrong:** a fight to the end over an empty pot. `frame.md`: it pays 0 to 40, opens at 40, and a blow takes 10.
5. `content-noir/test/act1-fights.test.ts`: the three of The Pot go. `client/test/run/receipt-optional.test.ts`: the one on his dice moves to Taken for a Ride or Mrs. Toth's Furniture, if the optional step there feeds the case's own pay, and goes if neither does.

### The Back Room at Dunphy's

**Built** 2026-12-25. Held open on 8 boards of Act 1: it can be closed a turn sooner and pays $12 to $20, and no turn more brought anything. By the old rule those boards went out $6 poorer than they came. The sign has what he holds against the number, 4/7, and a tick once it is enough.

**Now.** "As your turn ends, add up what the cards left in your hand cost. Reach his number and you win $8. Miss it and you pay $4." Three pots clean him out.

**Then.** "End a turn with cards left in your hand that together cost his number or more, and you clean him out. His number drops by 1 every turn." Under the pointer: "It starts at 7 and stops at 3." One hand is enough. The case pays what any ordinary case of Act 1 pays, $12 to $20 and a card, however it is closed. A miss costs nothing.

**Why.** The pay is the same on every turn, and there is no second pot. **At its worst**, with both Goons down, a turn more costs nothing and brings nothing.

**What stays.** Holding the hand that beats Silk Dunphy. Now it is the end of the case and not a third of it, and with seven cards in the first hand it can come on turn 1.

**Counted.** Five cards kept cost 7 or more in 1 of 100 hands, 6 in 14, 5 in 45, 4 in 79 and 3 in 96. Read off 16 fights: none closes later, three close a turn sooner. As it is he goes out $3 poorer on the average. The two that won three pots got $24 and $20, a little more than they would then.

**Steps.**

1. `content-noir/src/act1/fights/dunphys.ts`: `numbers: [7, 6, 5, 4, 3]`. `POTS`, `POT`, `STAKE` and the whole of `pays` go. The deed is `deed("win one hand", "a hand", { did: "rule" }, 1, { pic: "hand" })`. The line above, and `more` for what is under the pointer. "Clean him out" and "Open his cash drawer" stay as they are.
2. `mechanics/src/case/rooms/act1/his-number.ts`: `numberNow` is `numbers[Math.min(es.enc.turn, numbers.length) - 1]`, so it stops at the last. `turnEnd` calls `didDeed(es, 1)` when the hand reaches it, and does nothing else. `gainGold`, `keep`, `pot`, `stake`, `wins` and `costs` go.
3. `client/src/encounter/RuleSign.tsx`: `Pot` loses `wins` and `costs`. In place of the coin and its sum stands a tick when the hand reaches the number, and nothing when it does not.
4. `hints.ts`, silk_dunphy: "Don't hit him. Hold back your dear cards: the first turn they cost his number or more, you have won." `entries.ts`: "He never hits you. He plays cards with you, with what is left in your hand." The answer in `questions.ts` holds.
5. `games/four-dollars/test/questions/first.ts`, "dunphy-spent": four Rough Ups kept cost 8 and close the case on turn 1, and with two of them spent it stays open.
6. `fights.md`, 9. `frame.md`: the two rows on his stake go. `later.md`: the line on his pot goes.
7. `content-noir/test/act1-fights.test.ts`: the one on winning 8 and paying 4 goes.

### The Funhouse

**Built** 2026-12-25. Held open on 13 boards of Act 3 on Hard: closing at once left 50 health on the average (49 by the old rule), and no turn more left a point more there. On two boards searched since it did, by the last blow above. By the old rule one turn more made 62 of 15 and 80 of 28, and the next change left 1 to 4. Before he ends a turn that closes the case, the mark at his bar has the health he will leave with, and so has the list on CLOSE THE CASE.

**Now.** "As every third turn ends, you change places with him: his health is yours, and yours is his." One turn's wait was worth 27 to 55 health, and the change after it goes against him.

**Then.** "As your first turn ends, you change places with him: his health is yours, and yours is his." Once, and never again. If the case closes on turn 1, that is the end of his first turn too: he leaves with the man's health if it is the better.

**Why.** From turn 2 on nothing in the room gives health. On turn 1 closing gives at once what the end of the turn would give. **At its worst** a turn more is worth the last blow above: 31 on turn 3, on Hard.

**What stays.** Coming in nearly dead, keeping his hands in his pockets, and then taking a man apart who has his 20 health. He holds back for one turn, not three.

**Counted.** Nine strong boards. Five that came in at 40 of 100 left with 71 health on the average, where it was 41 for whoever did not wait. Four healthy ones left with 51, where it was 57. If it is too kind to whoever comes in hurt, turn the man's 80.

**Steps.**

1. `content-noir/src/act3/fights/funhouse.ts`: `EVERY` and `waits` go. The scene is `cycle([trade], [action("the_glass_is_still", "The Glass Is Still", [])])`. The line above, its short form "You change places once", and `rule: { id: "trade", who: GLASS }`. `onClose: [{ op: "heal", amount: { base: 0, per: 1, of: { count: "mech", id: "case", of: "the health he has over yours, if you haven't changed places yet" } } }]`. The man keeps his moves, and he still gets up.
2. `mechanics/src/case/rooms/act3/trade.ts`: on turn 1 `owed` is `max(0, tradedHealth(es, who) - es.run.hp)`, after it 0. `counter` and `value` are both `owed`, with `carries: true`. `observe` on turn 1: `short: "You change places as this turn ends"` and `leaves`; the health he will have stands at his bar and over the street, so the sign needs no number. After it: `short: "You have changed places"` and `sign: { off: true }`. `COUNTS` goes.
3. `hints.ts`, man_in_the_glass: "Don't hit him on turn 1. As it ends you change places, and what you leave him is what you get. Hit him from turn 2 on." `entries.ts`: "As your first turn ends you change places with him: his health is yours, and yours is his."
4. `fights.md`, 74: its first line, Says, Who, Best.
5. `content-noir/test/act3-fights.test.ts`: in the two of the Funhouse the turns before the change go.

### Five Chairs

**Built** 2026-12-25. On Regular, held open on 11 boards of Act 3: closing at once left 52 health on the average (54 by the old rule), and no turn more left a point more. By the old rule three turns more made 45 of 31 and 74 of 68. Hard plays as it did.

**Now.** On Hard it is mended already (`hard-round-2.md`): Bishop Carrow heals nobody, and while he is up every blow at you is 5 less. On Regular he still heals 5 every turn, for as long as one sits there.

**Then.** Hard's rule on both. The case's own line stays as it is.

**Why.** Nothing in the room gives health any more. A room where nobody strikes gives nothing for sitting in it. **At its worst**, on Hard, there is the last blow above.

**What stays.** The bishop on nobody's side, who is worth waking first. He is worth most now when the room is full.

**Counted** on four boards only: he healed 28 in all, and would have taken 35 off.

**Steps.**

1. `content-noir/src/act3/fights/five-chairs.ts`: `spares` goes into `DATA`, `mech` is `{ case: RULE }`, and the bishop's move is `action("forgives_you", "Forgives You", [])`. `HEALS` and `saysOnHard` go. The razor keeps its two numbers.
2. `hints.ts`. red_sandals: "Lift this towel early. Bishop Carrow is under it, and while he is up every blow at you is 5 less." bishop_carrow: "You can't hit him. While he is up, every blow at you is 5 less, so wake him early." The line in `entries.ts` holds.
3. `fights.md`, 51: he heals nobody on either setting.
4. `content-noir/test/act3-fights.test.ts`: "the bishop forgives you after the razor" goes. The razor is 5 less with him up.

### Around the Block

**Built** 2026-12-25. Held open on 13 boards of Act 3 on Hard: closing at once left 52 health on the average (48 by the old rule), and no turn more ever left a point more. By the old rule one turn past the lap made 70 of 52 and 74 of 58. The mark at his bar and the button CLOSE THE CASE have the health he will leave with, beside what the last blows take.

**Now.** "Every third turn the street starts over: their health, yours, your deck. The case keeps what's on it, and every lead is a day older." One turn more made 60 health out of 14.

**Then.** "You leave with the health you came with. Every third turn the street starts over, all but the case, and every lead is a day older." The laps stay as they are. If he has more than he came with, he keeps it.

**Why.** Closing gives what the lap would have given. **At its worst**, inside one lap, now and later are the same. Past a lap every lead is a day older. The last blows land before the health comes back, so they count only if they fell him.

**What stays.** The lap that puts everything back, for whoever did not make it. New is the last throw: with little health left and four men round him he puts every card on the door, and walks home with 60. On Hard he needs enough for their last blows.

**Counted.** Five strong boards left with 66 on the average, where it was 51. It is kinder to whoever hurries. If a count says it is too kind, turn the double pay.

**Steps.**

1. `content-noir/src/act3/fights/around-the-block.ts`: the line above, and `onClose` as in The Funhouse, with `of: "the health you lost since you came in"`.
2. `mechanics/src/case/rooms/act3/laps.ts`: `back` is `max(0, was.hp - es.run.hp)`. `counter` is `back`, `value` is `back - A_DAY * was.laps`, with `carries: true`. `COMES_BACK` goes. `startOver` stays as it is.
3. `hints.ts`, man_in_gray: "Don't try to beat him slowly: every third turn he has all his health back. Block only what would kill you, for you leave with the health you came with."
4. `fights.md`, 71: Says and Best.

### For both cases that give health as they close

- The page tells it before he ends the turn. Both rules say `leaves` in `observe`, the health he has if the case closes now, and `heartOf` in `client/src/encounter/plan.ts` puts it into `then` when the plan closes the case. On Hard the last blows come first, so the number is the higher of `leaves` and what the blows leave him.
- Knock Three Times heals as it closes already. Look there at how the receipt shows it, and read the sentence the wiki makes of `onClose` on both pages.

### Their test, and the order

`content-noir/test/staying.test.ts` gets a row for The Pot and one for Dunphy's. For the other three one more `it.each` stands in the same file: brought down to a little health, he leaves with no more three turns later than now. See each go red with the old rule.

The Pot, Dunphy's and The Funhouse come first, a commit each with their hints and documents. Then Around the Block, then Five Chairs.

### The ten proposals, and what broke

| Case | Proposal | Would he stay, or lay a card for nothing? |
| --- | --- | --- |
| The Pot | It opens at $60 and loses $10 a turn while both roll. Filling the dice stops that | Yes, with Dime Novel, which heals 6 when the optional step fills. Nickels is down, the dice stand at 2 of 3, and his Block stops the Butcher. The hand could close the case and has no lens and no lips, so he waits for one. It is also the nearest to a timer |
| The Pot | $40, and a blow that hurts takes $10 | No. **Chosen** |
| Dunphy's | Three pots of $8 on the table. He wins one or pays $8, and closing takes the rest | No. But a hand won is worth nothing: it only moves a pot from the table to his pocket, where closing would have put it as well. With an empty pocket he may as well miss. The good moment is gone |
| Dunphy's | The number falls from 7 to 3, one hand closes the case, and it pays $4 a point | No. But with Silk down the number stands still, so it pays most for hitting the one man nobody should hit. **Chosen**, with a fixed pay |
| The Funhouse | They change places once, as the first turn ends | Yes, if he can close on turn 1. On Regular that is 12 symbols: A Careful Man fills 3, Head Start 2, and Skeleton Key gives two spends more. In at 24 of 66, the change is worth 42. **Chosen**, with a close on turn 1 paid as well |
| The Funhouse | A card on him changes places, once. Unused, he leaves with the better of the two | Yes, with one card left, Needle Beer, that fells the man: the case closes at his own low health, and a turn's wait is worth about 15. And whoever leaves the man alone walks out healed, in an act where nothing else heals |
| Five Chairs | The bishop gives 5 Block a turn | No. But it would be a second rule beside the one Hard has |
| Five Chairs | Every blow is 5 less while he is up | No. **Chosen** |
| Around the Block | Closing gives back the health he came with | No. **Chosen** |
| Around the Block | The same, and nobody has a last blow | No. But the blows land before the health comes back, so it need not go |

## The closing turn: nothing takes the place of the card that came along

Of 100 cases 68 end by laying cards, and in 70 of 100 of those all the energy is still there. The card that came along was to give that turn something to do. It is out, and nothing comes in its place.

Whatever pays for energy in that turn pays by the hand he holds in it. Then waiting for a better hand pays as well, and that is the very thing the owner took out. The turn needs no mend either. He wins it by the cards he lays, it is over in a press or two, and it is 12 of 100 turns. In all the others half an energy is left.

Ten ways were weighed, and each was held against the question.

| A use for the energy | Would he stay for it? |
| --- | --- |
| The last card he plays comes along to the next case | Yes, for the right card. Out by the owner's word |
| Every card he plays in the closing turn is in his next first hand | Yes, for a hand of good cards |
| Four energy left over deals the reward's cards again | Yes, for a turn in which he plays nothing |
| Energy left over pays a little gold or health | The same |
| Energy left over is there on the next first turn | The same |
| A man beaten down before the case closes gives up what he has on him | Yes, to beat the next man |
| The case can be held open for more, at a price he sees | It is staying itself |
| An optional step pays more for whatever he still does | Yes, and only 26 of 148 cases have one |
| Two energy lay a further card on the case | No, it ends a case sooner. But ordinary cases of Act 1 shrink from 3.7 turns to 2.7, every step would have to grow, and 38 of 100 closing turns still stand idle. It waits in `later.md` |
| The last blow lands in Act 1 too, as it does in Act 2 | No, and it is a reason to block. But Act 1 stays as it is or gets kinder, and this takes 9 to 25 health a case |

## Five changes

The most-met first, and the last one found by playing. Each can be built without asking. Paths are inside `yard/packages/` unless they begin with `games/`.

### 1. A Lesson

**Built** 2026-12-25. The stamp has to say something under the pointer (`holds-say.test.ts`), so it says what the lead pays: "Pays $8 to $12 and a card made better."

**Now.** "The card you close it with is upgraded: the last one you play or spend." It pays $8 to $12.

**Then.** It says nothing of its own. It pays "$8 to $12 and a card made better", and he picks the card once the case is closed.

**Why.** It is the rule the owner took out, in eleven cases. With one symbol to go and nobody who strikes, he goes through his deck until his best card is the last one laid. In Nobody Touches Him four of five boards could be held like that for six turns at the same health.

**Counted.** On the real rules with the new line: four boards closed Nobody Touches Him as a lesson, and the page where he picks the card came each time.

**What a player who never stalled loses.** Nothing. He picks the card, and until now it was the one he happened to lay last.

**Steps.**

1. `content-noir/src/jobs.ts`. A run saved before needs nothing.

   ```ts
   { id: LESSON, name: "A Lesson", says: "",
     pays: always(way("For your time", { min: 8, max: 12 }, { gives: [{ grant: "deck", does: "upgrade", n: 1 }] })) },
   ```

2. What only the closing card needed goes: `JobDef.closer` (`core/src/content.ts`), the fight's `closer` (`core/src/state.ts`, `core/src/engine/encounter.ts`, twice in `mechanics/src/case/spend.ts`), and `closerCounts` and `betteredByClose` (`core/src/run/off-duty.ts`).
3. Their readers go with them. In `core/src`: `run/rewards.ts`, `engine/forecast.ts`, `engine/turn.ts` (`asPut`), `plan.ts` and `observe.ts`. In `mechanics/src/case/module.ts`: the check of the order. In `client`: `session.ts`, `preview.ts`, `PaysList.tsx`, `SpendClip.tsx`, `targeting.ts`, `model.ts`, `EncounterScreen.tsx`, `styles.ts` (`.enc-betters`) and `e2e/policy.ts`. The `betters` of the people at the door (`run/door.ts`, `run/callers.ts`) is another thing and stays.
4. Tests that go with the rule: `client/test/encounter/closes-better.test.ts`, and the three of A Lesson in `content-noir/test/lead-jobs.test.ts`.
5. `games/four-dollars/test/questions/first.ts`, "upgrade-how", ends: "A Lesson upgrades a card you pick." Its `pack` picks one.
6. `fights.md`, "A Lesson". **Pays:** 8 to 12 gold, no new card, and one card of yours upgraded for good, the one you pick. **Risks:** none of its own. **Best:** with one card your deck lives on. **Wrong:** when the deck wants a new card more.

### 2. The Reading Room

**Built** 2026-12-25.

**Now.**

- Regular: "While a Lamplighter is up, the cheapest card you keep burns every turn, for good. Keep none, and he burns a book."
- Hard: "While a Lamplighter is up, the cheapest card you keep burns for good, and each of the others hits you for 8. Keep none, and he burns a book."

**Then.**

- Regular: "While a Lamplighter is up, the cheapest card you keep burns every turn. Keep none, and he burns a book."
- Hard: "While a Lamplighter is up, the cheapest card you keep burns, and each of the others hits you for 8. Keep none, and he burns a book."
- Under the pointer, on both: "The more books are left, the more the case pays. A burned card is back when the case is closed."
- The case pays what it pays today, and a card out of the deck for good besides. He picks it.

**Why.** Every turn it takes a poor card out of his deck for nothing. The shop takes $75 for one, and $25 more each time. Strong boards that held it open were rid of two to five cards. The first two or three turns cost them nothing, and one of them stayed eight turns at the same health.

**Counted** on Hard. Thirty ordinary boards of Act 3 that close as soon as they can: 25 won for 15.2 health with 1.6 cards gone for good as it is, 26 won for 10.3 health with one card gone then. Four strong boards that hold it open for three to eight turns lose no card for good then, however long.

**What a player who never stalled loses.** The fire took 1.6 cards a case, the cheapest he had kept. Then it is one, and he picks it.

**Steps.**

1. `mechanics/src/case/rooms/act3/fire.ts`: `toExhausted(es, card)` in place of `loseForRun(es, card)`, from `@yard/core` as well. The head of the file.
2. `content-noir/src/act3/spine.ts`, `theReadingRoom`: the two lines, `fire` takes the second sentence (`more`), and the pay gets `gives: [{ grant: "deck", does: "remove", n: 1 }]`, as One of Each has it.
3. `client/src/encounter/plan.ts`: the receipt's row FIRE says "back when the case is closed" in place of "gone for good".
4. `games/four-dollars/wiki/hints.ts`, lamplighter, the last sentence: "In The Reading Room, keep one poor card for him to burn: it is back when the case is closed."
5. The row in `fights.md`: "burns at the end of every turn, and is back when the case is closed", and "It pays a card out of your deck too."
6. `content-noir/test/act3-fights.test.ts`: of "pays ten for every book left, and the burned card is out of the deck" the first half stays. `client/test/encounter/fire-as-ends.test.ts` loses its line on the words of the row FIRE.

### 3. Ring the Bell

**Built** 2026-12-25.

**Now.** "One blow of 18 rings the bell. A better blow, a better prize: 26, then 34." It pays $12 to $20 and a card. From 26 it is $32 to $40, and at 34 a relic too.

**Then.** "One blow of 18 rings the bell." Its short form is "One blow of 18". It pays $20 to $30 and a card, whichever way the bell is rung.

**Why.** The right card once more. He holds the last symbol back and goes through his deck for the biggest blow. Strong decks lost no health in three to eight turns of it.

**Counted.** Nineteen different boards that close as soon as they can. Four land a blow of 18 on turn 1 or 2, and fifteen fill the seven symbols on turns 2 to 6. They get $20 on the average today and $25 then.

**What a player who never stalled loses.** Three of the nineteen got the better prize, about $11 more than then, and one of them the relic. The other sixteen gain about $9. What the big blow is worth is the turns it saves.

**Steps.**

1. `content-noir/src/act1/fights/ring-the-bell.ts`: `TWICE`, `TOP` and `blow` go, and so does the last half sentence of the head. `RINGS` stays. `pays` is one row: `{ when: [], says: "The bell rings", gold: { min: 20, max: 30 }, card: true }`.
2. `games/four-dollars/wiki/hints.ts`, great_magnus: "One hit of 18 ends it on the spot: Grit on you and Exposed on him count toward it. Without such a hit, spend keys and boots on the bell."
3. `games/four-dollars/wiki/entries.ts`, great_magnus: "One hit of 18 on him rings the bell."
4. `fights.md`, 14: the line under its title, Says and Pays. **Best:** the big blow as soon as it is in the hand. **Wrong:** seven symbols while it lies there. The row in `frame.md`: 20 to 30 is 4 to 6 nickels.
5. `content-noir/test/act1-fights.test.ts`: "a better blow, a better prize" goes.

### 4. Too Heavy

**Built** 2026-12-25.

**Now.** It pays $10 to $16 and a card out of the deck. With the boat at 4 or less, Captain Toomey owes him one.

**Then.** The same without the favor. The room's sentence stays as it is.

**Why.** The favor goes only to whoever stays. In ten closings as soon as he could, nobody had the boat at 4 or less. Held open for two to five turns more it came for next to nothing, because the river hits for less every turn.

**What a player who never stalled loses.** Nothing. Captain Toomey still owes him one from Dot's files in Act 2 and from lot twelve in Act 3.

**Steps.** `content-noir/src/act2/fights/too-heavy.ts`: `LIGHT`, the row "Across, the boat at 4 or less" and the import of the favor go. "Across" loses its condition and its mark. `weight` stays, for the river. In `fights.md`: Pays in 45, and Captain Toomey's row among the favors (Lot Thirty-One, Dot's files).

### 5. A Quiet Job

**Built** 2026-12-25.

**Now.** It pays double and two picks with nobody beaten down, and nothing with anybody. It asked who lay there as it closed. In Act 3 people get up again, so whoever had put a man down stayed three turns and had the whole fee, $32 to $56 and two cards.

**Then.** A man put down is put down, up again or not.

**Where.** The count `beaten` has `only: "everDown"` (`core/src/ops.ts`), and `jobs.ts` asks for it. The Undertaker on Hard keeps `down`: Amos Crale up again does not count for himself.

## What stays, and why

- **Benny's Envelope.** $25 every fourth turn, and each time he hits 5 harder on Hard. $50 cost 23 health. It ends itself.
- **Big Sal's telling.** A drink pays $2, and comes round again. That is $12 in seven turns, so nobody waits for it. It is small, but it has no end, so a line about it stands in `later.md`.
- **Mrs. Abernathy's telling.** What he throws away is out of the deck for good. That is a turn or two in the first cases of that run, and then it eats the cards he needs. What he lets go is what that whole run is about.
- **Two Undertakers.** Who is left standing pays, and whom he puts down is the fight. The strongest player waited once, a turn for $21.
- **He Can't Talk With His Jaw Broke.** $20 more for leaving him on exactly 1. It took five turns and 6 health on one board of four. If somebody is seen to wait for it, 1 to 8 pay alike.
- **The Tin Derby.** A bet. The long horse came home on one board of five, for 27 health.
- **Bread over the Wall.** He may go at three loaves, and all six are a favor. That is the case's own question. It is asked once, and the loaves fill his hand until they are over.
- **The Dead Cart.** $10 for each of the dead, and 15 to 30 health a turn.
- **A Truck Off Pier Nine, Act 1.** $3 for each symbol no step takes. The water takes 10 to 23 health a turn. In the last turn he lays the misfits first, and that is the room's own game: $24 in all.
- **Optional steps.** Once each, and named on the page. The strongest player waited a turn for one twice in 419 won fights. Lot Thirty-One, The Reading Room and The Jungle under the Viaduct can end with one still open, and in 4 of 17 such cases it was worth a turn more. It stays: the room asks it once, from the start, and it is over when it is filled.
- **Hair of the Dog.** The first Drink of a case heals 3. With none in the hand a turn more to draw one is worth those 3, once.
- **Visiting Hours, Ma Mulcahy's on Hard and Captain Royce's drawer** have new rules (`room-turns.md`), and nothing in them pays for waiting.
- **Down Number Nine paid for waiting, and is closed (2026-12-25).** The three men out of the dark come with the steps, but the last wave's two on turn 4 rode up as well, 2 max health each. The last wave is a Pale Crawler and a Torpedo now, about as much health and as hard a turn as the two men they stand for, and nobody of Nell's. So the cage asks nothing for them, and a turn more has nobody more to bring up. Searched again on the same six boards and both settings: a turn or two more had 2 to 8 more max health in five of ten fights, and has it in two now, 4 for 10 health and 2 for 20. Both had put men of hers down to close on the turn before. Whom he lifts and whom he leaves is the case's own question, and no turn makes there be more of them. The case is as hard as it was: 74 meetings of strong and middling decks lost 3.8 before and 4.9 now, 7 ended both times; 32 of first runs 23.9 and 24.0, 4 ended and now 3.

## Tried or weighed, and left

- **The Reading Room: only the first burned card is gone for good.** Two of five strong boards can close it on turn 1. They would end that turn first, to be rid of a card.
- **Ring the Bell: the marks go up every turn**, or Magnus hits harder every turn. The strongest decks still waited for the 34 until turn 6, at the same health.
- **Ring the Bell: two prizes**, $36 for the blow and $16 for the symbols. One strong board still gained $20 by a turn's wait.
- **A case that closes by itself as soon as the cards in the hand could close it.** It would play his last turn for him. A room with nobody left closes by itself already.

## The test

One for the game (`content-noir/test/staying.test.ts`), the owner's ruling of 24 December 2026 above it: a case that is won pays the same, whether he closes it now or three turns later. The Pot, Dunphy's, A Lesson, The Reading Room, Ring the Bell, Too Heavy, Down Number Nine and a Quiet Job with a man put down, each one symbol short and with health to spare. Each is closed at once, and then after three END TURNs with other cards played. The same both times: what the case says it pays, the deck before he picks, the favors, the relics and the max health. (In The Reading Room a Lamplighter stays on his feet and a card is kept each turn, so that the fire burns and no book does.)

Plant the old prizes of Ring the Bell, and then `loseForRun` in the fire, and see it go red each time.

The three rooms that gave health have a row each beside it: nearly dead, he leaves with no more three turns later than now.

**For the whole game** there is a list and no test: `node tools/level/stays.ts`, run in `yard/`. It goes through every case, card, relic and person for whatever gives health, money, max health, a card or a better deck and can come round again in one fight. It says why each may stay, and puts the ones nobody has given a reason for at the top. It advises and stops nothing.

## The order

1 to 4 as they stand, a commit each, with the hint and the documents that name it in the same commit. The test comes with 1 and gets its rows as they are built. None of them waits for another.
