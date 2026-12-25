# architect (branch lasttrain/next, worktree next, made once the rules stand on lasttrain/page)
- 09:45 read briefs grow + first, the design whole, contract + engine (lasttrain/engine), words/data/scales/worth (lasttrain/words), foes (lasttrain/foes).
- 10:05 step 1 done: every card, fitting, rider and owed thing is written as data in the new language and type-checks against it: `reference/cards/*.ts` (122 cards, 46 fittings, 9 riders, 8 things owed; `language.ts` there is the draft the contract is made from). A content unit copies its rows from there.

## What the walk came to
A carriage, a card played, a fitting, a rider and a thing the run owes speak one language. A fitting is the Couple side of a carriage that never leaves and never activates: only rules (`on`, `while`). Words that say five cards at once:
- `Count`: every number may be `n` for each (or every so many) of a tally, `plus` more. So `hitPer`, `hitAll`, `blockPer`, `drawPer`, `heatPer`, `blast`, `ram` go; `hit`, `block`, `draw`, `energy`, `heat`, `cows`, `next` say them all.
- `Who`: one list that names carriages (front, rear, ahead, behind, self, heard, sides, all, others, allAhead, heaters, cowed, first n, last n), read by `activate`, `destroy`, `light`, `cows`, `gather`, `tune`, `copy`, `sitOut` and by what holds (`safe`, `tuned`, `twice`, `fireproof`). So `fire`, `fireAll`, `again`, `loose`, `uncouple` become `activate` and `destroy`.
- `took`: what the face's last spend, burn, discard or destroy took. "Spend all your Heat. Deal 4 damage for each." is two acts in the card's own order; so are Steer Into It, Greener Grass, Udder Destruction, Pressure Cooker.
- `Which` on a listener: `who`, `first`, `nth`, `every`, `atLeast`, `when`, `inFight`.
- `while` + `till` + `uses`: what holds while coupled, and the same word left by a card played.

## Decided (a sentence each)
1. A listener hears a thing once it is done; carriages hear front to back as they stood when it happened, then what cards played have left, in the order played, then the fittings in the order got.
2. A listener whose answer activates (Dead Man's Switch, Round Trip, Trip Hammer, Rivet Gun, Overtime) starts a chain of its own each time, and is not asked again by anything its own answer sets off: Round Trip and Greener Grass would otherwise go round for ever.
3. Copycow's Couple side IS the one ahead's, acts, listening and holding, `n` times over, read by one function; "ahead" is then read from where Copycow stands, and the cows are its own.
4. Tune-Up reads its own reach at its own printed side, so two of them never argue about each other; a carriage tuned by a card played is remembered by its card for the fight.
5. A card laid this turn stands on its carriage: it has left the hand and is paid for, its carriage counts as loaded (`cars`, `full`, `laid`), and it does, hears and holds nothing till it couples.
6. A Cinder slung with Slingshot is played, not burned: it hits for its number, is gone for the fight, counts as a card played, and nothing that listens for a burn hears it.
7. You can't pay your last health for a card (Dine and Dash); an act that costs health ("Lose 6 health") can kill, and the page says so.
8. Heat that comes back (Condenser) was not made: it is not in "Heat made", no Big Stack and no Stoker's Pride grows it.
9. "Since your last turn" (Straw Cow) counts from when that turn began to end, so a carriage that burned up then counts, and one you wreck this turn counts too.
10. A carriage that rests (Buffalo Gun, Emergency Brake, the Cold Front) misses its own turn in the next pass that comes to it and nothing else: a bell or a Double Shift still activates it. That one rule reads "the next pass" and "this pass" both.
11. A card coupled in your turn or as it ends activates once as it couples; one that couples as your turn starts (Spare Parts, Ghost Car, Yardmaster) does not: the pass is about to come to it.
12. More passes in a Highball (Till the Cows Come Home) throw no more Cinders: it is one Highball. The Play side's Highballs are several, and each throws its own.
13. Pressure Cooker's Heat is made of the Block that would have gone, before anything keeps it; with it coupled nothing is left to keep.
14. Block, energy and carriages promised for next turn come after the hand is drawn, all together, just before the pass; cards promised come with the draw.
15. "Destroy … to" and "If you do" are one thing: `then` is done only if something went.
16. "Deal 5 damage, and 5 more for each" is one hit, not two; a burned Cinder's "for each" stays one hit for each, so a foe that falls does not swallow the rest.
17. Crankshaft: (its number and its cows) doubled once for each of its own repeats.
18. Two of a kind: numbers that are "more" add up, "twice as much" multiplies, "three times each pass", a price and a limit do not stack (the best one counts).
19. A foe thrown off its carriage has nothing to stand on: its next hit on "the carriage it stands on" lands on Daisy, as with an empty train.
20. A Berth stays the run's own; it is the one fitting with no rule row.

## The build (from 10:15), in the scratch clone /tmp/arch/clone (branch arch, a shared clone of the repo; moved onto lasttrain/next by cherry-pick)
- Proof of "same fights": `node games/last-train/tools/same-fights.ts record|check <file>`; the record made on the unsplit code (1e751cf9c is the same as f3591dfa1 but for whistle.ts's two bugs) is /tmp/arch/before.json (180 fights, 6027 presses).
- Order: (1) tool commit; (2) language.ts + the split and the renames, today's 39 cards the same, proof; (3) Rivet Gun, Dining Car's Play side, Stoker's Pride get their real faces, `carHeat` goes; (4) lays as in-turn acts `lay:`/`lift:`, Cinders played, health for energy, prices, core hooks + core tests; (5) every other word as a row that throws "not built: <name>", one table by family, wired everywhere by the reader; (6) briefs/family-{a,b,c,d}.md; (7) proof, builds, plays.
- Shape settled:
  - `mechanics/language.ts` (what a card says) and `mechanics/types.ts` (state, foes, port, tuning; passes language.ts on).
  - One row for each word with all that is known of it: acts {does, says, there, worth, grows}, tallies {reads, each, asks, mean, grows}, hears {says, often, grows}, what holds {says, worth}. A family file holds its words' rows; the tables are joined lazily (import circles).
  - `Cond` is only {count, least?}: yes/no things (aheadHeat, atBack, full, flagged, goesForTrain) are tallies of 0 or 1, so Bellows is ONE heat act (`n 4 per aheadHeat plus 2`): two acts would be heard twice.
  - `if` with one act on each side of the same kind says "Deal 12 damage, or 22 if ..." / "Deal 6 damage, twice if ...": seven cards.
  - A card's own sentence names its numbers by the acts (`{hit}`, `{hit.plus}`, `{block#2}`), so they cannot differ; a test finds a bare digit or a number left unsaid.
  - `port.uses(word)`: whether anything in the run says a word; every reader asks it first (speed of the search's leaf).
  - Counting: a thing that happens is counted for the turn and the fight by its `Hears` name as it happens, and heard after; a listener with who/atLeast/when counts its own.
  - Stub faces must not change today's fights: `on played` etc. keep today's order.

## Progress (12:35)
- Step 1 to 3 done and committed on lasttrain/next: be38c017e (core copyJson), 084555c0c, **5568c825c the split**. Suite without soak 884 of 884 (far), client suite fails the same 27 as the unsplit code at 04f92e84b, same-fights: 180 fights the same but Flywheel's Play (one hit, decision 16); search a fifth cheaper than the unsplit code (it was a third dearer before the last mends: a foe's view is plain data now, `port.names(foe)` says which carriages it names).
- Next: 3b (Rivet Gun, Dining Car, Stoker's Pride for real; `heats` goes; `third` by GROW's rule), 4 (junkFace + paidShort in core, prices, lay/lift acts, the page's engine.tsx), 5 (table tool, family briefs, reference/cards in the final language), 6.

## Decided since (a sentence each)
21. Each answer has its own chain, and its listener is deaf while it answers.
22. `twice {first: n}` counts carriages as they activate, so a front carriage that sits out passes its bell on.
23. All counts live in one record by the thing's `Hears` name, for the turn and for the fight.
24. A fitting's numbers live in its row, not in the tuning; a variant sets `relics.<key>.mech.rules.<i>.n`.
25. `safe` stops every way off the train; a safe carriage that is alight works twice and its fire goes out when its time is up; a swing onto one is refused.
26. A rest is used up when the carriage's turn comes.
27. A doubling and Heat that comes back are not "Heat made".
28. A laid card is heard as `coupled` after its own first activation; `laidTimes`' extra ones are each a turn of their own.
29. Cows named for nobody go to the cab; "each carriage that made Heat" with none there puts none anywhere.
30. Cards kept in the hand are not drawn.
31. `till nextTurn` ends once that turn's Block has gone or been kept; `till turnEnd` ends with the whistle, but keepHand's lasts till the hand would have gone.
32. The turn's start: energy and Block promised, Berths, carriages that couple again, the hand heard, `turnStart`, the pass. `back` returns to its own place, else the first empty one, else nowhere (its card stays in the discard pile).
33. `handBack` brings back those of the last n still in the discard pile.
34. `fewerCinders` and `softCinders` are a fitting's only (the ash reads the run's relics, never the train's state).
35. A word not built is no fault of the pack's check; it throws where it is read.
36. Regular takes 1 off a number that is one hit (town, kick, call) and leaves a number "for each" (bill, pack) as it is.
37. A room may set a foe's own start (`skip`); a fight's kind stands in its row, its act is its file.
38. `third` keeps today's reading through the split, and then is GROW's: the third loaded one, or your last if fewer.
39. Which step the turn's end is in is a field of the turn (`turn.ending`: laid, lever, end), read by the forecast; it was two quiet events for an hour, and every list of events in the wiki's examples had them.

## Progress (13:15)

Committed on lasttrain/next: core hooks (`junkFace`, `shortOf`, a card back to its place in the hand), the same-fights tool (keeps its decks, leaves cards out), the lays in the fight (`lay:`/`lift:`), family/play.ts, Rivet Gun, Dining Car, Stoker's Pride, the third carriage, the page's engine on the fight's own lays, tests.
Proof: same-fights without those three cards: 179 of 180 equal, the 180th is Flywheel's Play as one hit (decision 16). Page suite: the 27 failures from before and no other. Game suite: green after the examples were brought over.
Record to check against: /tmp/arch/before3.json (made on the unsplit code; `rivet_gun,dining_car,stokers_pride` left out).
Next: a playable Cinder's words and the page's health price; tests of the play family; split of the shared test tables (canary); brief table; family briefs.

## Progress (13:35)
- d018eb052 page (health price, why a counted card stays), a playable Cinder's words, tests `test/family/play.test.ts`, `test/lays.test.ts`, `client/test/prices.test.tsx`, helper `test/helpers/own-cards.ts` (a test's own cards in a real fight: every family uses it). 9dd8d1677 protocol: `acts.read` was declared and never called; the text game reads "lay X on carriage N", "take X back" now.
- core3 (core, sim, protocol with the hooks): 18 failed of 1939, the same number as before the hooks' last form; `corebase` (unsplit) still running, to compare names.
- Now: the tests' split. Way: a canary (a card in each build's file, a fitting, a foe and a fight in each act planted in a scratch copy) and every failure is a shared place to split or make generic.

## Decided since (40 on)

Laying:
40. A lay is paid when it is made. `lay:` is one act for an empty and a loaded carriage; over a loaded one it couples at once and is not taken back.
41. Cards laid are counted each once a turn. A card taken back returns its energy or its free use and its old place in the hand; not once a card played has counted the lays (`laid`, `cars`, `full`, or what the foes go for: `named`, `goesForTrain`), and not into a full hand.
42. "First" and "next" limits of one name run side by side; `less` adds up for the turn; in a payload the first lay in carriage order is the free one, in the turn the first laid.
43. The search still lays in the payload. `lay:` is on the menu only where another card of the hand counts lays, `lift` never. The page keeps no lays of its own: it reads the fight's.
44. A foe's name for a carriage counts the laid cards in your turn, for they will have coupled by the time it moves.

Playing:
45. A Cinder slung is a card played: it does not burn, and it is gone for the fight.
46. The health price is refused where it would leave none, and counts as costing energy for "comes back".
47. Regular takes 1 off a number that is one hit, and leaves a number "for each" as it is.
48. Cards say "money", numbers in a card's own sentence are said without a sign, a share rounded up is rounded once.
49. Rivet Gun says "this carriage"; Dining Car+ "third or ninth card".

Meanings settled for the words still to be filled (all in `language.ts` and `types.ts` now):
50. A foe's hit: `noHits`, `softer`, the carriage named or the decoy, Block, `saves`, the carriage, Daisy; then `stopped`, `struck`, `foeHits`. A hit that deals nothing is a hit.
51. `couple` is no lay: free, not counted by `laid`; one with a laid card is not empty; as your turn starts it activates nothing.
52. `return` takes a card from the discard pile or the hand, never off the hook; as the turn ends, to the next one's hand. What is promised back leaves the piles before the draw.
53. `gather` takes the cab's cows too, and those already there do not climb. `cowsThere` counts heads, whatever each cow counts for.
54. `sitOut`: the pass under way where its turn has not come; between passes and for itself, the next one. A destroyed carriage forgets it.
55. `halve` is not spending. `kick` from the front, or with no carriage left, is the brake. `bill` and `pack` are one hit each. `pricks` costs health, not Block, on the hit that fells it too.
56. A carriage hears the foe that climbs onto it, though it then sits out.
57. A Highball that throws nothing is a Highball: `cut` lets the back carriage be.
58. `then`: once it has fallen and no foe stands, one a fight. Built (`foes.ts` `standsAgain`, core `cleared`).

The engine and its tests:
59. A foe's own things are rows beside its words. A fight throws on one that is not built; the content check does not.
60. A shuffle is heard before the cards of its draw. `won` is heard only by what is bolted on, once every act has stopped.
61. The first Drag that slips is counted whoever lays it. `seeTwo` only tells the page.
62. What her own cards cost her has a share of its own in the turn ahead (`daisy.own`).
63. Every listener's times are worded one way (`say.ts` `opening`), and an unbuilt count throws in the words and the worth too.
64. The back carriage's bell leaves a train of one alone.
65. Tests of cards hold the sentence with # for its numbers (`test/helpers/cards.ts`), so a tuned number breaks no test; the plan's counts are read off the rows.
66. The story stays one file (`bible/story.ts`: act 1's scenes, act 2's, act 3's, then the chart record), for its lines are one voice. The foes units add lines to their own act's part.
67. `route` is the plan's older four; `cinderCars` went (no card reads it); the closed fork `flying-switch idle` went.

## The foes' words, and who says them in the design

| Word | Said by | Family |
|---|---|---|
| `drag`, `board`, `light`, `hook`, `pull`, `town` | as today; `board:front`, `:middle`, `:third`, `:newest`, `:hardest`, `light:front`, `:hardest` are there for the new fights | built |
| `car:` flags `rear front third middle newest hardest mine blue white yellow` | every hit on a carriage | built |
| `freeze`, `turn` | the Cold Front, the Turntable | a |
| `bill`, `pack`, `rob`, `halve` | Pasture Due and the Auditor; the Hounds; the Bailiff; the Cold Front | b |
| `through`, `air`, `pricks` | Model Two; Vultures; the Fence | c |
| `tip`, `cut`, `kick`, `call`, `mad`, `herd`, `calls` | Cow Tippers; the Sawyers; the Devil aboard; the Ramrod and the Wire-Stringer; Coyotes; the Night Herd | d |
| `inWay`, `smoke`, `then` | Clowns, the Fence, Models; the Drovers; the Devil | built |

For the foes units: Models are +7 health and +2 to each hit (`town.step`, `harder`). Brand Hands, Clowns, Coyotes and two of the three Hounds move together (`apart: 0`, or `skip` in the room). A foe that differs from its twin by a colour or an end needs a key of its own (Brand Hands, Outriders). "Every foe +n Strength" is `everyFoe(n)`. Every fight needs one foe whose hits grow, or a train that stops them all never has to end it. 18 fights (*) have their scene in the story and no body; the 4 new ones (†) need two or three lines each, and Right of Whey, Model Two and the Trestle Gang one more line each.

## What a new row needs beside itself

- A card: its row in `content/cards/<build>.ts` (copy it from `reference/cards/<build>.ts`), its line in `test/cards/<build>.test.ts`, one short test a side. Keys, the plan's counts, the wiki, the pools and the scales follow from the row.
- A fitting: its row in `content/fittings.ts`, its picture, its line in `test/fittings.test.ts`.
- A foe: its row in `content/foes/act{n}.ts` at Hard's numbers (Regular's are made from them), its line in the act's test. A fight: its row in `content/fights/act{n}.ts` naming the story's scene, its line in the test.
- A rider or a debt: its row in `content/riders.ts` (`RIDERS`, `OWED`), read as a fitting's rules are; how it is met and offered is the road's (`mechanics/road/`, `content/events/`).
- Every sentence beside GROW's: `reference/cards/check/rows.sh <worktree> <key>`. Every card in random company against what the page said: `company.sh <worktree> <what> [trains]`.

## For the join

- The live line changed three cards (Rake, Well Done, Ash Blanket): their sentences also stand in `test/cards/ash.test.ts` and `firebox.test.ts`; its foe numbers go to `content/foes/act{n}.ts` and `test/foes/act{n}.test.ts`.
- `LtState` has no `lays` and `FightObs` no `reserved`: tests of the page drop `lays: []`. The page's end key is `endTurn:`. The line's `Acts.play` would weigh `aim:` too.
- `lastStand` needs the line's core hook `keepsUp`; it is the road's.
- The page does not word `rests`, `robs`, `lets` and `turns` of a foe's act yet, nor show a second move where `seesTwo` is true.
- `company.sh <worktree> "" 6000` with every word built is the join's first test: random trains of all 122 cards.

## Progress (14:26)

- Built since 13:35: the test helpers (`ahead.ts`, `own-foes.ts`), the shared engine points (promised cards off the piles, every Highball counted, Drag taken off told, the boarded carriage's hearing, whose turn has come in a pass, `then`), the briefs `families.md` and `family-{a,b,c,d}.md`, the tools `rows.sh` and `company.sh` (6000 random trains of the 18 new cards and 9 fittings whose words are built: 22,015 turns and 32,052 plays, every one as the page said).
- Known from before the split: the 27 failing page tests (their names: `reference/page-fails-known.txt`; the last commit fails the same 27 and no other), Flywheel's Play as one hit in the same-fights record.
- The soak's "three cards on the Hangman's hook" failed before the split too (1 of its 3 seeds won). It wins none now, and the reason is a card, not the split: its deck holds a Rivet Gun, which dealt 9 at the hook car and by GROW's rule deals 5 with no card laid this turn. The searching player does not lay first. The number (the hook car's health, or the deck of that state) is the numbers' to settle.
- The other soak test that failed on the unsplit code, "no fight of the fourteen is left at the cap", is a time-out of 600 s on a loaded worker.

## Done (14:37)

The last commit is 24e1d5782. Types clean in all 12 projects; the game's suite 951 of 951; the same fights but Flywheel's; 3000 random trains of every built card as the page said; the built game played its first fight to the end in Chrome, every promised health true.
The shared packages at the last commit: core and the text game 1 failed of 1070 (`chassis-lines`, as before the split); the measuring tools' suite 17 failed (`play-build` 9, `behaviour-digest` 2, `reading-bin` 2, `spread` 2, `text-digest`, `waves`), every one also failing on the unsplit code; `damage-census` did not finish in the seven minutes it was given.
