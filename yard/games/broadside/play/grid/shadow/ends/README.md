# Whoever holds the end of an act

Each act has several, and a run draws one of them when it begins (`holds` in `../../../run/road.mjs`). The last act is always held by the same villain, The Other One, who fights in one of several ways. He plays by her rules, and one more is his alone. That rule is one file here, listed in `index.mjs`, and his entry in `../captains.mjs` names it: `end: '<id>'`. The rest of the game knows the places where a rule hangs in and not who stands there. The Carrier, The Salvo and the first Other One have no rule of their own.

Written on 24 December 2026, when seven of the ten were made in one night. What was counted for each stands in `../../../../duel.md`, in `../COUNTS.md` and beside his entry in `../captains.mjs`.

## The ten, and what is weak in each

Costs are hull of 12 on forty real decks of that act on Hard, about 0.5 either way in acts 1 and 2 and 0.7 in act 3. "Easy" and "hard" are finished decks of one plan, eight to twelve matches each: read the order and not the size. The three of act 2 were counted together on 24 December at 06:37, by the rules of 2852d8a7e0. The others were counted before a plain Torpedo turned once and a lone Gun brought 5 (letter 53): count one anew before you change him. The Rake was, on sixty decks, when his arms began to take hull; The Carrier cost 1.9 beside him.

| Act | Id | What is his alone | Costs | Easy for, hard for | Weak |
|---|---|---|---|---|---|
| 1 | `carrier` | no rule; two Shield Ships before him, Fighters out | 2.5 | flights, escorts; torpedoes, guns | A deck of torpedoes meets a wall (8.5) and a deck of flights nothing (0.5) |
| 1 | `coldstart` | he sleeps in armor, a bay more wakes every turn | 2.3 | torpedoes, the ram; flights, guns | He lies still for six turns, so torpedoes cost 1.0. His hull hardly matters, his armor and where he lies do |
| 1 | `rake` | an arm on each side crushes small ships and takes 2 hull of hers, and breaks off at 8 in one turn | 3.3 | torpedoes; flights, escorts (before the arms took hull) | Still nothing lost in 19 of 60. An arm falls when the turn has been shown and not at the blow. On the desk his far arm lies partly under the upper bar in turn one |
| 2 | `salvo` | no rule; all of it in one turn from one side | 2.8 | flights; the ram, guns | Of his turns of 8 or more, two had only Fighters+ as an answer |
| 2 | `onecable` | whoever swings drags the other, the cable cuts what is small, and from turn six he draws it in | 3.8 | not counted by plan | No deck of one plan was ever set against him. His ram is what costs most, and his sentence does not speak of it |
| 2 | `halves` | at half his hull he breaks in two | 3.6 | torpedoes, flights; one great blow (the ram 10.9) | His back hardly ever rams a player who looks (0.1 hull a match). See below |
| 3 | `other` | no rule; what she left lying, Bulkheads on turn five | 6.4 | torpedoes; strong ships | He lives by what she refused: poor offers make a poor villain |
| 3 | `otherLost` | the same with the ship she lost last | 7.4 | not counted by plan | The heaviest of the ten. Turn `CARRIES` in `../left.mjs` and not his hull |
| 3 | `shuts` | ice between the two, the Ram on turn five | 6.3 | flights; strong ships, the ram | Little makes him too heavy: with a whole bow and the ship of `other` he cost 8.4 and beat her in 12 of 40 |
| 3 | `fall` | he does not move, and everything falls toward him | 6.2 | torpedoes; flights, the ram | Nearly all his hull goes to torpedoes (16.7 of 24). On the phone's map of act 3 his far end is cut off straight |

The strongest test player, with the same ships against each end of an act (17 in act 1, 14 in act 2), lost 2.4 to The Carrier, 2.1 to Cold Start and 0.5 to The Rake as he was, and 4.6 to The Halves, 3.1 to One Cable and 2.6 to The Salvo. The count here gave the old Rake 2.3, and nobody has found out why the two differ so much. With arms that take hull The Rake took 2.9 from the same 17 ships (24868bcd92), let eight by for nothing where it was 13, and was over in 6 turns where it was 9; Cold Start took 2.0 and The Carrier 2.6 beside him. The three ends of act 1 are level, and each is hard on other ships than the others: leave them.

**Why The Rake cost nothing:** he stayed three to six spaces off, an arm over her great ship did nothing, and she shot him down from there. The 2 hull alone did not mend it (2.5, and nothing lost in 28 of 60), because he hardly came near her. He also had to begin two spaces nearer (3.3, and 19). If a later change makes him too heavy, turn `RULE.takes` in `rake.mjs` first.

**What The Halves cost:** on 64 decks 3.3, nothing in 18 and two ships lost. 0.9 of it falls before he breaks, in turn six or seven, and 2.5 after. The back tells a lane 1.7 times a match, runs 1.2 times and meets her 0.3 times.

In act 1 both new ones are kind to torpedoes and only The Carrier is not. The next one there should ask something of them.

**If nobody is ever rammed by the back of The Halves:** he tells its lane two turns before, runs, and tells the next lane only in the turn after, so he runs every other turn at most. (On Hard his front goes two spaces a turn and has Grapples, since 25 December 2026: `RULE.front` in `halves.mjs` and `hard` in `../captains.mjs`.) First tell the next lane in the turn in which he runs: the second run comes sooner, and each is still told two turns before. Only if that is not enough, one turn of notice (`in: 2` in `aims`). Never both at once.

## Which place does what

What each gets stands at the head of `index.mjs`. In the order of a match:

| Place | When | Who uses it |
|---|---|---|
| `begins` | the match begins | `coldstart`, `rake`, `shuts`, `halves`, `fall` |
| `turns` | a turn begins; whoever looks ahead sees it | `coldstart`, `shuts`, `halves` |
| `swings`, `drags` | he or she is made to swing; `drags` says the same for the turns to come | `onecable` |
| `went` | after every space and every swing of his | `rake` |
| `struck` | so much has reached a side of him this turn; a bow is `Infinity` | `rake` |
| `moved` | both have gone, no bay has opened | `fall`, `shuts`, `onecable`, `halves` |
| `pulls` | nothing is done: where the rule will have moved a great ship or a torpedo | `fall`, `onecable` |
| `climbs`, `shuns` | how much further a flight has to go; which places at him the game itself avoids | `fall`; `rake` |
| `falls` | his hull is gone, and the rule may give him another | `halves` |
| `tells` | what the page is to know, as `see().him.end` | all |

What a rule keeps lies in `bound` of a great ship, plain JSON that is put there anew and never written into. `go`, `by`, `armor`, `firm`, `floor`, `half` and `until` in it work by themselves, in what is done and in what is told. A bay sleeps while `shut[b]` is a number.

`signs` in `tells` stand in his bar: `{ id, n }` is a sign of `../../board/icons.js` with a number, `{ id, turns }` counts down to something.

Three things that cost time:

- **What a rule does and what it tells are two pieces of code.** Whatever happens when a turn ends is in the preview without more, for that is the turn played ahead. The turn after it is only reckoned: a rule that moves a ship in `moved` has to say the same in `pulls`, and one that swings a ship the same in `drags`, or the outlines on the board lie.
- **Rules run from both chairs.** A captain thinks with himself as `s` (`s.chair` is 1 then). `them(s, fn)` does something in the other chair.
- **A piece of him that is a foe is not a small foe.** The back of The Halves has a hull that stays, and until every place that counts a small foe knew that, the board wrote "4 of 2" on it.

## How a new one is made

1. His sentence first. What he does in one sentence, what one does about it in another. If the second one is "hit him harder", he is not one yet.
2. The rule here, with its numbers in one exported `RULE`, and its line in `index.mjs`.
3. His entry at the end of his act in `../captains.mjs` (nobody is put before another), with `stays: 1`, `last`, `end`, and his hull in `../tuning.mjs`. Nothing else has to know him: the draw, the map, the wiki and `?trial&start=<id>` read these tables. **An id is never renamed or removed**: a run somebody has begun has it in its chart.
4. His ship in `../../her/act1.js` to `act3.js`, a way to go down in `../../her/last.js`, his mark in `LAST` of `../../board/marks.js`. A plain dark one will do at first.
5. What is told: a sign in `../../board/icons.js` and `drawn.js`, whatever has to be drawn on the board, a hint in `../../../../wiki/hints.ts` that a count bears out.
6. One line in `ends.test.mjs`: that the rule does what his box says. That it is told before it comes, `../test.mjs` sees by itself.

The owner's words in `does` carry a dated comment. They change when the owner asks for it, or when what he does has changed.

## What one checks

From `play/`:

- `node --test grid/shadow/ends/ends.test.mjs grid/shadow/test.mjs`, and `grid/shadow/says.test.mjs`, `run/road.test.mjs`. The second plays every captain there is with every card.
- `node grid/board/build.mjs grid/shadow`, and look at him: whole, in the middle of what he does, and going down; at 1728 by 934 and at 844 by 390.

From `yard/`:

- `npx tsc -p games/broadside/tsconfig.json --noEmit`, and vitest on `games/broadside/test/bosses`, `saved` and `plan`.
- `pnpm client:build --game broadside`. This and `build.mjs` are the only ones that read the ships of the captains: a doubled import there passed every test and broke both.
- `node games/broadside/test/site.check.mjs --boss <id> --turns 9`, and again with `--phone`.

Against the other captains: play the same seeds by the rules before and after, state for state. A new place must change nothing for whoever has no rule there.

His weight is counted on decks that real runs brought to that door, never on finished ones, and always beside another end of the same act on the same decks **in the same hour**. One Cable stood at 2.4 and two hours later at 3.8 of 12, and The Salvo at 2.9 and 2.8. The cards had changed in between: his bettered Guns took nothing before and 0.7 now, his Slow Torpedoes 0.3 and 0.8. That his cable gets shorter was not it, for without that he costs 3.6. Aim at the cost of whoever holds that act's end already, 0.7 either way. Then ask three things of the count: does any match go on past turn fourteen, is there a turn of 8 or more without an answer the turn before, and is his sentence true?

The player that counts looks at what is told and gets out of the way. So it says little about a threat that is announced, such as the back of The Halves: there only people can tell.
