# Ponderous: where it stands, and what a third ship would need

28 December 2026, code 464890bbb5 on `broadside/crew`. Players' list worked through but for D13 (nobody has seen it gone on a machine that showed it) and D18 (could not be brought about).

## The two ships

Both are offered at the first stop once their captain is beaten. They start as small as hers, each with twelve cards of its own, and at the end of an act the captain holds out a part only that ship can have. Neither meets its own captain.

- **The Rake.** One of his two arms, to starboard. As she goes or swings the arm does 3 to whatever it passes. For an order it sweeps once around that side, 2 to each foe and 1 more for each other thing it comes over. The deck holds, pushes and brings, so that everything lies there together. Own part: Second Arm.
  Great turn: five small ships in one sweep at 4 each (Interceptor, act 1 by hand).
- **Cold Start.** Four of six bays asleep, a loaded gun out of her deck in each. Asleep a bay is an armor on its side, at bow and at stern. Waking costs no order, the gun goes off in that turn. With the last one every loaded gun fires, on both sides and twice as far. Own part: Long Sleep, 1 more for each turn a gun has slept.
  Great turn: Ambush from 11 to 0 on turn 7, by hand.

## The three finds

- **Scuttle**, a card, 1 order (none refitted): every ship of hers that strikes this turn blows up, what hull it has left comes on top, and it is lost.
- **Second Watch**, a part: orders not given stay for one more turn. It had no end at first, and eight orders lay there.
- **Range Finder**, a part: from the third hit on the same foe in a turn on, each hit does 1 more.

Runs that had one and were won, on Hard, all three ships together (180 runs a player). Whoever gets far finds more, so this says what was there and not what it was worth:

| | strongest player | plain player |
|---|---|---|
| Scuttle | 26 of 42 | 18 of 45 |
| Second Watch | 24 of 35 | 2 of 14 |
| Range Finder | 12 of 29 | 5 of 13 |
| all runs | 90 of 180 | 53 of 180 |

The Range Finder is the one that shows least. None of the three has been played by hand for a whole act.

## What was counted, and with which player

Hard, the same sixty starts for every ship. "Strongest" is `knows` in `players/run.ts`, "plain" is `looks`.

| won of 60 | strongest | plain |
|---|---|---|
| hers | 26 | 12 |
| The Rake | 35 | 21 |
| Cold Start | 29 | 20 |

- The Rake is nine above hers with the strongest player. That is more than the "about six" that was to be left alone, and it was NOT turned: on 20 starts only The Rake won, on 11 only hers, which chance gives about one time in seven. The Rake was tuned against "hers 18 of 30", which was a lucky thirty, so it may well be a notch too strong. If it is to be turned, the numbers are `ARM` in `play/grid/shadow/arms.mjs`.
- Both ships are kinder to a plain player than hers.
- Cold Start was counted before the fault with the double Gun+ was mended (a8898a45c1), so a few of those runs may have had a gun too many. The mended strongest player was used.
- Hers with the strongest player was counted a little earlier in the day; four of those runs were played again with today's code and came out the same to the last card.
- Regular has been counted only in thirties, and for Cold Start only in its earlier form.

What the counts cannot see, learned the hard way:
- Thirty runs are too few. Hers won 18 of the first thirty starts and 8 of the next. Sixty, always the same starts, and hers beside it.
- A test player has to know what the ship is for. The strongest one gave a sleeping gun no worth and got a little for every order, so it woke four bays on turn 1 whatever I changed. Look at when it uses the rule before believing how often it wins.
- It looks two turns ahead. Whether waiting is a choice has to be judged by hand.

## What a third captain would need

None is begun, and none should be before somebody has played the two.

Left to choose from: The Carrier (act 1), The Salvo, One Cable, The Halves (act 2). The Other One holds act 3 and is made out of her own lost ship.

1. **His rule turned into an order.** What he does by himself asks a player nothing. The arm struck in one turn of eight until it could be swept for an order; his bays wake by the clock, hers by a button. Find first what the player decides each turn.
2. **A reason not to do it yet.** Something to lose by using it now, and something it is worth waiting for.
3. **One turn only this ship can have**, and the page says before the press what it does: whom, how much.
4. **Its price in what the game is short of.** Cards and places are short, orders are not: two or more were left over in 53 of 69 turns.
5. **Twelve cards that want the rule**, and one part of its own for the end of an act.
6. **A body**: his hull in her colors, small, and a small picture before and after for the berth. The state of the rule has to be seen on the hull.

Where it goes: `play/grid/shadow/starters.mjs` (deck, `bound`, own part), a file for the rule beside `arms.mjs` and `asleep.mjs`, `play/grid/her/starters.js` (hull), `names/shadow.json` (`ships`, `parts`), `play/grid/players/` (what the rule is worth), `cards.md`. The berth, the wiki, the beaten captain in the profile and `?trial&start=ships` follow from the id. Put the ship among those in the first tests of `test.mjs` (`TURNS`): they found two faults that had nothing to do with it.

Order that worked: rule, count, one act by hand on the page, and only then the words. By hand found what no count did: a second press that did not send a ship, a button that went away under the pointer, a Gun+ that lay in two places, and guns that were one space too short.
