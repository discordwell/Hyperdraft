# Slay the Spire: how much of the card pool one run shows

Measured 2026-12-13 for the comparison with the YARD games. Simulation:
`/private/tmp/claude-501/-Users-discordwell--paradev-worktrees-HYPERDRAFT-big-fluffy-claude-going-64a80661/a84d12b8-345a-48b5-b6c9-d4133a9b0dfb/scratchpad/pool-seen/sts.py`.
Results: `/private/tmp/claude-501/-Users-discordwell--paradev-worktrees-HYPERDRAFT-big-fluffy-claude-going-64a80661/a84d12b8-345a-48b5-b6c9-d4133a9b0dfb/scratchpad/pool-seen/results/sts.json`.
The simulation ran 20,000 runs per class in each case.

## The answer

A typical winning three-act run of Slay the Spire has about 27 card rewards and 2 to 3 shop visits. Together they show about 95 class cards, drawn from a pool of 71 or 72:

| Per run (middle case) | Commons | Uncommons | Rares |
|---|---|---|---|
| Pool per class | 18 to 20 | 33 to 36 | 16 to 19 |
| Cards offered | about 50 | about 35 | about 10 (6 of them from the two boss rewards) |
| Offers per card in the pool | 2.5 to 2.8 | 1.0 | 0.55 to 0.65 |
| Different cards seen | 17 to 18.5 | 21.5 to 22.5 | 8 to 8.5 |
| Chance a given card is offered at least once | 92 to 94% | 62 to 65% | 44 to 50% |
| Same, by the end of Act 1 | 58 to 62% | 28 to 30% | 22 to 26% |
| Offers that repeat a card already shown this run | 63 to 66% | 35 to 38% | 20 to 23% |
| Overlap of two runs' sets (shared ÷ seen in either run) | 86 to 90% | 45 to 49% | 29 to 34% |

So Slay the Spire does not avoid repeats among its commons. Nearly every common shows up in every run, most of them two or three times. Its "you can't count on a card" feel comes from the uncommons and rares. A given uncommon or rare is close to a coin flip per run, and less than one in three by the end of Act 1. The design that does this is a pool of 33 to 36 uncommons and 16 to 19 rares against about one offer per uncommon and about 0.6 per rare in a whole run.

A rule of thumb fits every number above to within about 2 points. Let x be the number of offers of a rarity divided by the number of cards of that rarity. Then the share of that rarity seen in a run is about 1 − e^(−x):

| x | Share seen |
|---|---|
| 0.3 | 26% |
| 0.6 | 45% |
| 1 | 63% |
| 2.5 | 92% |

The same rule applies to our games if their draws are uniform within a rarity.

## Rules, as sourced

**Pools.** The counts leave out starter (Basic) cards and colourless Special cards, which no reward or shop offers.

| Class | Common | Uncommon | Rare | Total |
|---|---|---|---|---|
| Ironclad | 20 | 36 | 16 | 72 |
| Silent | 19 | 33 | 19 | 71 |
| Defect | 18 | 36 | 17 | 71 |
| Watcher | 19 | 35 | 17 | 71 |
| Colourless (shop only here) | 0 | 20 | 15 | 35 |

Sources: the Fandom class pages (Ironclad_Cards, Silent_Cards, Defect_Cards, Watcher_Cards, Colorless_Cards, read with `api.php?action=parse&prop=wikitext`) and the wiki.gg Cargo table `Cards` with `Game=1`. Both give the same counts. The game-code port sts_lightspeed (`include/constants/CardPools.h`, `groupSize`) gives the same counts too, and the same split by type. For example, the Ironclad has 14 attacks and 6 skills among its commons, 11 attacks, 17 skills and 8 powers among its uncommons, and 5 attacks, 5 skills and 6 powers among its rares. No class has a common power.

**Card rewards.** Fandom *Card Rewards*, wiki.gg *Cards § Card Distribution*, and the code (sts_lightspeed @7476a81, `GameContext.cpp` `rollCardRarity` and `createCardReward`) agree on these rules:
- A reward shows 3 cards. Each card rolls its own rarity, then a card of that rarity is picked uniformly.
- The base odds (rare / uncommon / common) are 3 / 37 / 60 after a normal fight and 10 / 40 / 50 after an elite. A boss reward is all rares.
- The odds move with an offset. The rare chance starts 5 points below its base. Each common rolled in a card reward adds 1 point, up to +40. Any rare rolled, a boss reward's rares included, resets it to −5. A negative offset first takes from the rare chance, then from the uncommon chance. Over a long run of normal fights this gives about 5% rares. Elites alone give about 9%. Both figures come from the sim's own check.
- No card appears twice in one reward. The code rerolls the card within the rarity it rolled.
- The Act 1 and Act 2 bosses give a card reward. The Act 3 boss gives none (wiki.gg *Map Locations*, and the code's `createBossCombatReward`: `if (act < 3)`).
- Ascension changes only the chance that a card comes upgraded. It does not change rarity.

**Shop.** Fandom *Merchant*, wiki.gg *The Merchant*, and the code (`Shop.cpp` `setupCards`) agree:
- A shop shows 5 class cards: 2 attacks, 2 skills and 1 power. It also shows 2 colourless cards, always 1 uncommon and 1 rare.
- The shop's odds are 9 / 37 / 54. They read the offset but never move it.
- From the code alone: the second card of each type rerolls its rarity and card until it differs from the first. A power that rolls common becomes uncommon. Because the shop picks by type, cards of one rarity are not quite equally likely in a run. That is why each table shows a range across cards.

**? rooms.** Fandom *Unknown Location* and the code (`getEventRoomOutcomeHelper`):
- A ? room is a fight with chance 10%, plus 10 for each ? room that was not a fight.
- It is a shop with chance 3%, plus 3 for each ? room that was not a shop. The chance is 0 right after a shop (code; Fandom *Merchant* patch notes, Weekly Patch 5).
- It is a treasure room with chance 2%, plus 2 the same way. Otherwise it is an event. The chances reset each act.

**Map.** wiki.gg *Map Generation* and the code (`Map.cpp`):
- Each act has 15 floors and then the boss.
- Floor 1 is always a fight, floor 9 a treasure room and floor 15 a rest site.
- The other rooms come from a list sized to the map: shops 5%, rest sites 12%, elites 8% (×1.6 from Ascension 1), ? rooms 22%, and fights for the rest.
- Floors 1 to 5 hold no elites or rest sites, and floor 14 holds no rest site. A shop, rest site or elite never follows the same kind of room.

**Where the sources differ.**
- Fandom says Orrery's five rewards use normal-fight odds. wiki.gg says they use shop odds. The sim does not use Orrery.
- Fandom puts a shop uncommon at 68 to 82 gold. wiki.gg says 68 to 83. Price does not matter here.
- On everything the sim uses, the two wikis and the code agree.

## Assumptions

1. **How many fights, elites and shops a run has (assumed).** I found no published per-run average. The two papers built on Mega Crit's 77-million-run dump report none. They are Andersson et al. 2023 and Bazzaz and Cooper 2025. So the counts come from the game's own map generator (ported from `Map.cpp`). Three ways of choosing a path are walked on the same maps:
   - **low:** the path with the fewest expected card offers;
   - **middle:** at every fork, each way equally likely;
   - **high:** the path with the most expected card offers, preferring elites.

   The map is the Ascension 1+ map.

| Case | Fights per act (? fights included) | Elites per act | Shops per act (? shops included) | Card rewards per run (10th to 90th percentile) | Shop visits per run |
|---|---|---|---|---|---|
| Low | 5.5 | 1.0 | 0.6 | 21.5 (19 to 24) | 1.8 (0 to 3) |
| Middle | 6.6 | 1.7 | 0.9 | 27.0 (24 to 30) | 2.7 (1 to 4) |
| High | 7.4 | 2.3 | 1.6 | 31.1 (28 to 34) | 4.9 (3 to 7) |
| Middle, Ascension 0 map | 7.3 | 1.1 | 0.9 | 27.1 (24 to 30) | 2.7 (1 to 4) |

   The two boss rewards are counted in the card rewards. Every act gives about the same counts. How much the result depends on this assumption, from low to high:
   - chance a given common is offered: 86 to 97%;
   - chance a given uncommon is offered: 52 to 74%;
   - chance a given rare is offered: 39 to 56%.

   The conclusion holds at both ends.
2. **"Seen" means offered.** A card counts when it is offered in a reward or sits in a shop, whether or not it is taken or bought. Skipping a reward does not change later rewards.
3. **Sources of cards left out:**
   - Neow's choice of a card, and events that give cards;
   - relics: Prayer Wheel, Question Card, Tiny House, Orrery, Dream Catcher, Prismatic Shard, N'loth's Gift, Busted Crown and The Courier;
   - potions, transforms, and Act 4.

   In real runs these add some offers. As a test, one extra normal reward per act raises the chance a given card is offered by about 2 points for commons, 3 for uncommons and 2 for rares (`results/sts_sensitivity.json`). Dropping the shops entirely lowers it from 92 to 90% for commons, 62 to 54% for uncommons and 50 to 46% for rares (Ironclad; the table further down).
4. **A winning run** clears all three acts and gets no Act 4 rewards.

## Per class: low / middle / high, and Act 1

Column notes:
- "Chance a given card is offered" equals the share of the pool seen, averaged over the rarity's cards. The range in brackets is the spread across single cards, which comes from the shop's split by type.
- "Two runs share" compares independent pairs of runs. It gives the mean number of cards both runs offered, and that number as a share of the cards either run offered.

### Ironclad

| Rarity | Pool | Offers per run: low / mid / high | Different cards seen (mid) | Chance a given card is offered: low / mid / high (range across cards, mid) | Offers that repeat (mid) | Two runs share (mid): cards (overlap) | By end of Act 1 (mid): offers / seen / chance / repeats |
|---|---|---|---|---|---|---|---|
| Common | 20 | 38.4 / 49.7 / 61.1 | 18.5 | 86% / 92% / 96% (91 to 94%) | 63% | 17.1 (86%) | 16.5 / 11.6 / 58% / 30% |
| Uncommon | 36 | 25.9 / 34.5 / 44.5 | 22.4 | 52% / 62% / 71% (59 to 67%) | 35% | 13.9 (45%) | 11.5 / 10.0 / 28% / 13% |
| Rare | 16 | 8.9 / 10.4 / 12.2 | 8.0 | 45% / 50% / 56% (48 to 52%) | 23% | 4.0 (34%) | 4.5 / 4.2 / 26% / 7% |
| All class cards | 72 | 73.2 / 94.6 / 117.9 | 48.9 | 60% / 68% / 75% | 48% | | 32.5 / 25.7 / 36% / 21% |
| Colourless uncommon (shop) | 20 | 1.8 / 2.7 / 4.9 | 2.5 | 9% / 13% / 22% | 6% | 0.3 (7%) | 0.9 / 0.9 / 4% / 2% |
| Colourless rare (shop) | 15 | 1.8 / 2.7 / 4.9 | 2.5 | 11% / 17% / 28% | 8% | 0.4 (10%) | 0.9 / 0.9 / 6% / 2% |

### Silent

| Rarity | Pool | Offers per run: low / mid / high | Different cards seen (mid) | Chance a given card is offered: low / mid / high (range across cards, mid) | Offers that repeat (mid) | Two runs share (mid): cards (overlap) | By end of Act 1 (mid): offers / seen / chance / repeats |
|---|---|---|---|---|---|---|---|
| Common | 19 | 38.4 / 49.7 / 61.2 | 17.8 | 88% / 93% / 97% (93 to 94%) | 64% | 16.6 (88%) | 16.5 / 11.3 / 60% / 31% |
| Uncommon | 33 | 25.9 / 34.5 / 44.5 | 21.5 | 55% / 65% / 74% (63 to 73%) | 38% | 14.1 (49%) | 11.5 / 9.8 / 30% / 15% |
| Rare | 19 | 8.9 / 10.4 / 12.3 | 8.4 | 39% / 44% / 49% (43 to 48%) | 20% | 3.7 (29%) | 4.5 / 4.2 / 22% / 6% |
| All class cards | 71 | 73.2 / 94.6 / 117.9 | 47.7 | 60% / 67% / 74% | 50% | | 32.5 / 25.4 / 36% / 22% |
| Colourless uncommon (shop) | 20 | 1.8 / 2.7 / 4.9 | 2.5 | 9% / 13% / 22% | 6% | 0.3 (7%) | 0.9 / 0.9 / 4% / 1% |
| Colourless rare (shop) | 15 | 1.8 / 2.7 / 4.9 | 2.5 | 11% / 17% / 28% | 8% | 0.4 (9%) | 0.9 / 0.9 / 6% / 2% |

### Defect

| Rarity | Pool | Offers per run: low / mid / high | Different cards seen (mid) | Chance a given card is offered: low / mid / high (range across cards, mid) | Offers that repeat (mid) | Two runs share (mid): cards (overlap) | By end of Act 1 (mid): offers / seen / chance / repeats |
|---|---|---|---|---|---|---|---|
| Common | 18 | 38.4 / 49.6 / 61.1 | 17.0 | 89% / 94% / 97% (94 to 95%) | 66% | 16.1 (90%) | 16.5 / 11.1 / 62% / 33% |
| Uncommon | 36 | 25.9 / 34.5 / 44.5 | 22.4 | 52% / 62% / 71% (59 to 67%) | 35% | 13.9 (45%) | 11.5 / 9.9 / 28% / 13% |
| Rare | 17 | 8.9 / 10.5 / 12.3 | 8.2 | 43% / 48% / 53% (46 to 50%) | 22% | 3.9 (32%) | 4.5 / 4.2 / 25% / 6% |
| All class cards | 71 | 73.2 / 94.6 / 117.9 | 47.5 | 59% / 67% / 74% | 50% | | 32.5 / 25.3 / 36% / 22% |
| Colourless uncommon (shop) | 20 | 1.8 / 2.7 / 4.9 | 2.5 | 9% / 13% / 22% | 6% | 0.3 (7%) | 0.9 / 0.9 / 4% / 1% |
| Colourless rare (shop) | 15 | 1.8 / 2.7 / 4.9 | 2.5 | 11% / 17% / 28% | 8% | 0.4 (10%) | 0.9 / 0.9 / 6% / 2% |

### Watcher

| Rarity | Pool | Offers per run: low / mid / high | Different cards seen (mid) | Chance a given card is offered: low / mid / high (range across cards, mid) | Offers that repeat (mid) | Two runs share (mid): cards (overlap) | By end of Act 1 (mid): offers / seen / chance / repeats |
|---|---|---|---|---|---|---|---|
| Common | 19 | 38.4 / 49.7 / 61.2 | 17.8 | 88% / 94% / 97% (93 to 94%) | 64% | 16.6 (88%) | 16.5 / 11.3 / 60% / 31% |
| Uncommon | 35 | 25.9 / 34.5 / 44.5 | 22.1 | 53% / 63% / 72% (61 to 68%) | 36% | 14.0 (46%) | 11.5 / 9.9 / 28% / 14% |
| Rare | 17 | 8.9 / 10.4 / 12.2 | 8.1 | 43% / 48% / 53% (46 to 52%) | 22% | 3.9 (32%) | 4.5 / 4.2 / 25% / 7% |
| All class cards | 71 | 73.2 / 94.6 / 117.9 | 48.0 | 60% / 68% / 74% | 49% | | 32.5 / 25.4 / 36% / 22% |
| Colourless uncommon (shop) | 20 | 1.8 / 2.7 / 4.9 | 2.5 | 9% / 13% / 22% | 6% | 0.3 (7%) | 0.9 / 0.9 / 4% / 1% |
| Colourless rare (shop) | 15 | 1.8 / 2.7 / 4.9 | 2.5 | 11% / 17% / 28% | 8% | 0.4 (10%) | 0.9 / 0.9 / 6% / 2% |

## Middle case across classes

C / U / R = common / uncommon / rare.

### Whole run

| Class | Pool C / U / R | Offers C / U / R | Offers per pool card C / U / R | Different cards seen C / U / R | Chance a given card is offered C / U / R | Offers that repeat C / U / R | Two runs' overlap C / U / R |
|---|---|---|---|---|---|---|---|
| Ironclad | 20 / 36 / 16 | 49.7 / 34.5 / 10.4 | 2.48 / 0.96 / 0.65 | 18.5 / 22.4 / 8.0 | 92% / 62% / 50% | 63% / 35% / 23% | 86% / 45% / 34% |
| Silent | 19 / 33 / 19 | 49.7 / 34.5 / 10.4 | 2.61 / 1.05 / 0.55 | 17.8 / 21.5 / 8.4 | 93% / 65% / 44% | 64% / 38% / 20% | 88% / 49% / 29% |
| Defect | 18 / 36 / 17 | 49.6 / 34.5 / 10.5 | 2.76 / 0.96 / 0.62 | 17.0 / 22.4 / 8.2 | 94% / 62% / 48% | 66% / 35% / 22% | 90% / 45% / 32% |
| Watcher | 19 / 35 / 17 | 49.7 / 34.5 / 10.4 | 2.61 / 0.99 / 0.61 | 17.8 / 22.1 / 8.1 | 94% / 63% / 48% | 64% / 36% / 22% | 88% / 46% / 32% |

### By the end of Act 1 (Act 1 boss reward included)

| Class | Offers C / U / R | Offers per pool card C / U / R | Different cards seen C / U / R | Chance a given card is offered C / U / R | Offers that repeat C / U / R | Two runs' overlap C / U / R |
|---|---|---|---|---|---|---|
| Ironclad | 16.5 / 11.5 / 4.5 | 0.83 / 0.32 / 0.28 | 11.6 / 10.0 / 4.2 | 58% / 28% / 26% | 30% / 13% / 7% | 41% / 16% / 16% |
| Silent | 16.5 / 11.5 / 4.5 | 0.87 / 0.35 / 0.24 | 11.3 / 9.8 / 4.2 | 60% / 30% / 22% | 31% / 15% / 6% | 43% / 18% / 13% |
| Defect | 16.5 / 11.5 / 4.5 | 0.92 / 0.32 / 0.26 | 11.1 / 9.9 / 4.2 | 62% / 28% / 25% | 33% / 13% / 6% | 45% / 16% / 15% |
| Watcher | 16.5 / 11.5 / 4.5 | 0.87 / 0.33 / 0.26 | 11.3 / 9.9 / 4.2 | 60% / 28% / 25% | 31% / 14% / 7% | 42% / 17% / 15% |

### Card rewards only, shops left out (whole run)

| Class | Offers C / U / R | Different cards seen C / U / R | Chance a given card is offered C / U / R | Offers that repeat C / U / R | Two runs' overlap C / U / R |
|---|---|---|---|---|---|
| Ironclad | 43.9 / 28.0 / 9.3 | 18.0 / 19.6 / 7.4 | 90% / 54% / 46% | 59% / 30% / 20% | 81% / 37% / 31% |
| Silent | 43.9 / 28.0 / 9.3 | 17.3 / 19.0 / 7.7 | 91% / 58% / 40% | 61% / 32% / 17% | 83% / 40% / 26% |
| Defect | 43.8 / 28.0 / 9.3 | 16.6 / 19.6 / 7.5 | 92% / 54% / 44% | 62% / 30% / 19% | 85% / 38% / 29% |
| Watcher | 43.8 / 28.0 / 9.3 | 17.3 / 19.4 / 7.5 | 91% / 56% / 44% | 61% / 31% / 19% | 83% / 38% / 29% |

## Sources

- Fandom, read with `api.php?action=parse&prop=wikitext`:
  - Card_Rewards: odds, offset, no duplicates;
  - Merchant: shop slots, colourless slots, the "no shop in a ? room right after a shop" patch note;
  - Unknown_Location: the ? room odds;
  - Ironclad_Cards, Silent_Cards, Defect_Cards, Watcher_Cards, Colorless_Cards: the pools.
- slaythespire.wiki.gg:
  - Cards § Card Distribution: odds, offset, shop odds and the Orrery note;
  - The Merchant: shop slots and colourless slots;
  - Map Generation: fixed floors, room shares, elites +60% from Ascension 1;
  - Map Locations: the Act 1 and 2 bosses give 3 rares, the Act 3 boss nothing, elites give 3 cards;
  - the Cargo table `Cards` (`Game=1`): the pools.
- Code: github.com/gamerpuppy/sts_lightspeed @7476a81 (2024-08-10), a port of the game meant to match its random numbers exactly:
  - `src/game/GameContext.cpp`: rollCardRarity, createCardReward, createCombatReward, createEliteCombatReward, createBossCombatReward, getEventRoomOutcomeHelper;
  - `src/game/Shop.cpp`: setupCards, rollCardRarityShop;
  - `src/game/Map.cpp`;
  - `include/constants/CardPools.h`.
- Searched for per-run counts of fights, elites and shops, and found none:
  - Andersson et al., CoG 2023, built on the 77-million-run dump;
  - Bazzaz and Cooper, PCG Workshop 2025, path uncertainty;
  - a 2018 spreadsheet of 200 A15 runs, which holds only aggregate pick rates.
