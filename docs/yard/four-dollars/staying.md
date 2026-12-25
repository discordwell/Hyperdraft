# Staying in a case that is won: what pays for it, and what changes

Written on 2026-12-25, before any of it was built. A change that is in the game says **Built** under its title.

**The question** (the owner, 24 December 2026, on the last card of a case coming along to the next: "this leads to optimal play being unfun where people cycle through their decks to pick the right card"). Would somebody who plays as well as possible stay a turn longer for it, or lay a card for nothing? If yes, it goes or it is mended.

- **What passes:** a case that closes by itself as soon as nothing is left that could hurt or help. Or something fixed, the same however long he stays.
- **What does not:** anything whose worth hangs on the card played last, on the cards in the hand, or on the state the room is left in.

Where nobody is left who strikes, a turn costs nothing, so in Harrow a small prize is enough to hold a person there. In twenty runs on Hard the strongest test player stayed in 20 of 440 won fights, 15 times for one turn. It won 10 runs with staying and 9 without. So none of this wins runs. It is about what the best play asks a person to do.

## The five cases that pay for waiting

The Pot, The Back Room at Dunphy's, The Funhouse, Five Chairs and Around the Block are decided on their own. What becomes of them goes here.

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

## Four changes

The most-met first. Each can be built without asking. Paths are inside `yard/packages/` unless they begin with `games/`.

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
- **Down Number Nine, Visiting Hours, Ma Mulcahy's on Hard and Captain Royce's drawer** have new rules (`room-turns.md`), and nothing in them pays for waiting.

## Tried or weighed, and left

- **The Reading Room: only the first burned card is gone for good.** Two of five strong boards can close it on turn 1. They would end that turn first, to be rid of a card.
- **Ring the Bell: the marks go up every turn**, or Magnus hits harder every turn. The strongest decks still waited for the 34 until turn 6, at the same health.
- **Ring the Bell: two prizes**, $36 for the blow and $16 for the symbols. One strong board still gained $20 by a turn's wait.
- **A case that closes by itself as soon as the cards in the hand could close it.** It would play his last turn for him. A room with nobody left closes by itself already.

## The test

One for the game (`content-noir/test/staying.test.ts`), the owner's ruling of 24 December 2026 above it: a case that is won pays the same, whether he closes it now or three turns later. A Lesson, The Reading Room, Ring the Bell and Too Heavy, each one symbol short and with health to spare. Each is closed at once, and then after three END TURNs with other cards played. The same both times: what the case says it pays, the deck before he picks, the favors, the relics and the max health. (In The Reading Room a Lamplighter stays on his feet and a card is kept each turn, so that the fire burns and no book does.)

Plant the old prizes of Ring the Bell, and then `loseForRun` in the fire, and see it go red each time.

## The order

1 to 4 as they stand, a commit each, with the hint and the documents that name it in the same commit. The test comes with 1 and gets its rows as they are built. None of them waits for another.
