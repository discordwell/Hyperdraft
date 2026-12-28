# Automatic takes: how often they exist elsewhere, and in ours (27 December 2026)

**The finding.** A card that gives more energy AND the card back exists 8 times in the 685 hero cards of both Slay the Spires. All 8 are rare; 7 are used up for the fight, the eighth harms you every turn.
Last Train has 5 in 129 cards: none rare, none used up, one that asks nothing. That is about three times as many, and the two things that hold them down elsewhere are missing.
The Beast has slightly more cards that give a card back than Slay the Spire, but 5 of its 15 ask nothing; in Slay the Spire it is one card a game.

**What is counted.** A turn is short of energy and of cards. A card is *automatic* when playing it leaves you no poorer in either, with something on top, by its own text alone (not when another card must set it off).
**Both** = more energy, and the card back. **Cards** = free, and draws more than itself. **Even** = free, gives itself back, and does something beside. Plain versions, not the bettered ones. All sorting is mine, by hand, from the texts.
Monster Train has the same two shortages. The Beast has no energy, so only cards count, and its price is noise. In Wildfrost a turn is one card, so "for nothing" is a card that does not end the turn. In Balatro it is money and five places.

## 1 and 2. How many, how rare, what they ask

| Pool (without starting cards) | Both | Cards | Even | Together | Common / uncommon / rare | Ask nothing at all |
|---|---|---|---|---|---|---|
| [Slay the Spire 1](https://github.com/runttekita/mts-bot/blob/master/data/basegame.json), four heroes, 285 | 4 | 3 | 6 | **13 (4.6%)** | 0 / 7 / 6 | 1 |
| [Slay the Spire 2](https://spire-codex.com/api/cards), five heroes, 400 | 4 | 3 | 4 | **11 (2.8%)** | 0 / 5 / 6 | 1 |
| [Monster Train 1](https://github.com/Spireblight/Spireblight/tree/master/argo/mt1), six clans, 242 | 1 | 4 | 4 | **9 (3.7%)** | 2 / 6 / 1 | 3, the card comes next turn |
| [Monster Train 2](https://github.com/Spireblight/Spireblight/tree/master/argo/mt2), without the paid ones, 502 | 2 | 5 | 8 | **15 (3.0%)** | 5 / 7 / 3 | 7, three of them give a small made card |
| **Last Train**, 129 | **5** | 0 | 3 | **8 (6.2%)** | 3 / 5 / 0 | 2 |
| **The Beast**, 121 | none possible | 6 | 9 | **15 (12.4%)** | 5 / 3 / 7 | 5 |

- **What the 24 of Slay the Spire ask:** used up for the fight 11 (two of them cost 6 health too), a condition or once a turn 5, a junk card 2, no more draws this turn 2, dearer each time 1, harm every turn 1, nothing 2 (Escape Plan, in both games).
- **Neutral cards** (mostly from the shop) are freer: 10 of 35 and 10 of 53. There stand Finesse and Flash of Steel, which ask nothing.
- **A card for energy** (Bloodletting, TURBO): 10 of 285, 11 of 400. Weaker, and common ones exist. See 3.
- **The usual price of "gives itself back" is 1 energy:** Pommel Strike, Shrug It Off, Backflip. About 17 more in the first game, about 20 in the second. All cards that give themselves back, free or paid: about 11% and 8% of the pool. Last Train 19%, the Beast 12%.
- **Things that give 1 energy every turn:** 11 of the 30 boss relics in the first game. Ten take something away for good, the eleventh works only against bosses and hard foes. None is found outside a boss. Last Train's two boss things do it the same way.
- **[Wildfrost](https://github.com/martin-servold/WFM-Archipelago/blob/main/apworld/wildfrost/base.wildfrost.json):** 3 of 90 items do not end the turn; two of them eat a card or a friend. One item draws.
- **[Balatro](https://github.com/raycast/extensions/blob/main/extensions/balatro-compendium/src/jokers.json):** 17 of 150 jokers earn their money back, 8 of them common. None gives back its place, and there are five.
- **The five plainest:** Adrenaline, Offering, Big Bang, Battle Trance, Escape Plan.

## 3. Do people take them always, and does it pay?

[Spire Codex](https://spire-codex.com/api/runs/metrics/cards?bracket=solo) over 2,050,640 solo runs of all versions; in brackets, players who win more than 75% (2,813 runs).

| | Taken when offered | The middle rare of that hero | Place among its 25 rares, by how often taken |
|---|---|---|---|
| Big Bang | 70% (77) | 28% (19) | 1st |
| Adrenaline | 68% (76) | 26% (24) | 1st |
| Offering | 55% (78) | 29% (32) | 1st |
| Neurosurge | 45% (67) | 29% (30) | 2nd |

- **So "always" is not reached there:** no hero card passes 71%. In the newest main version alone (69,046 runs) the four stand at 68, 65, 45 and 37%.
- **They also win:** first, fourth, first and first of their hero's 25 rares by wins above what the same players usually win.
- **The milder kinds are ordinary good cards:** Battle Trance 42% (the middle uncommon: 21), Escape Plan 39 (24), Overclock 34 (22), FTL 25 (22), Reboot 30 (the middle rare: 30).
- **How a deck with them fares** [counted, 7,224 solo runs since 10 December]. Runs that left Act 2 and then won, by how many they held:

| Held | none | one | two | three or more |
|---|---|---|---|---|
| "Both" | 50% (±2) | 61% (±5) | 80% (67 to 88; 54 runs) | 10 runs, too few |
| All automatic takes | 49% (±3) | 56% (±4) | 57% (±7) | 68% (87 runs) |
| Only energy for a card | 53% | 54% | 53% | 46% (65 runs) |

- Holding any other rare at that point: 54%. So about 7 of the 11 points of the first are the card's own. Good players may also take them more; this count cannot part the two.
- **The best meaning of "automatic", then: more energy and the card back.** Energy for a card is not it: it wins nothing by itself.
- They stay rare in play: 9% of runs left Act 1 with one, 20% left Act 2 with one, 28% of won decks held one.

## 4. Turns without end

| Game | Known | Pieces |
|---|---|---|
| Slay the Spire 1 | 12 kinds, three a hero ([one guide](https://slaythespire.info/en/slay-the-spire-12-infinite-loop-combo-builds-by-character/)) | 3 to 8 named cards, in a deck cut to about that |
| Slay the Spire 2 | 5, one a hero ([one guide](https://sts2front.com/tips/infinite-combos-guide/), 17 March, two days before the pass against them), and one the makers name | 3 or 4 |
| Cobalt Core | about 25 ways ([one guide](https://cobaltcore.wiki.gg/wiki/Guide_to_Infinite_Loops)) | 2 to 4, up to two of them starting cards |
| Last Train, by our search | 35 to 46 a search | of those it prints, five need only two cards, and all five run on Second Wind, Dine and Dash or Dining Car |
| Moult; Mothlight; five others | 5 to 20; 1 to 3; none | |

A guide lists what people know; our search tries tens of thousands of tiny decks. The numbers cannot be set side by side, the pieces can.

## 5. Ours

**Last Train: above the others, and without the price.**
- "Both": Second Wind (junk card), Dine and Dash (3 health), Pressure Valve (2 Heat; common), Cut Loose (a carriage comes off), Dining Car (nothing).
- Coupled, five cards can give energy every turn; Slay the Spire 2 has three such in 400, two of them rare. Dining Car coupled does what Pyre does (rare, 2 energy, taken 53%), as an uncommon for 1 and a carriage's place.
- **To try [mine]:** Second Wind and Dine and Dash used up for the fight when played, or rare. Pressure Valve pays in Heat and can stay.
- **Dining Car asks nothing because the opening hand of five counts as drawn,** on both sides. The coupled line is the owner's own wording ("your third card this turn"), marked in the code. The first draft read it as three
  cards *after* the opening five, and warned that counting the five "would make it a plain energy car" (`docs/yard/last-train/mechanic/draft-1.md`, line 258); a later draft took it as worded. Decided on the 27th: the coupled
  side keeps his sentence with the opening hand counted; the play side, which is ours, pays next turn.

**The Beast: about as many, but too many for nothing.** Its price is noise, and noise is sometimes a gain.
- Quiet, not used up, no condition: New Plan, Give It Away (common); Head Count, Sneak Peek, Nowhere to Hide (uncommon). Nowhere to Hide also lasts the whole fight.
- **To try [mine]:** a quiet card that gives itself back is used up, or draws one less. Loudness is no sure price here.
- Just a Rehearsal (this turn's cards back, each Loud +2) is rare and used up, as such cards are elsewhere, and yet he names it as the strongest in the game (BRIEF, 27 December). With no energy, what it gives back is a whole turn.
  Rarity does not mend that; its price has to grow with the cards it returns. Decided on the 27th: it takes back one card for each thing in the cage.

**Not established.** Cobalt Core's whole pool: the only full lists stand on sites that turn programs away, so it is not in table 1; its row in table 4 is from a page read earlier today, before I left that site. Griftlands, Roguebook, Across the Obelisk: no clean list found. Whether taking such a card *causes* the wins.
How often ours are taken: the other agent's count. The Slay the Spire 1 list is version 2.0 of January 2020. Raw runs are deleted.
