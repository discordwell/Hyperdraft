# What a run shows of its cards: our games beside Slay the Spire

Measured 2026-12-13 on Hard, 300 whole runs per build, the same seeds for every build. The reference numbers are the reference seat's (`results/sts_report_tables.md`, Ironclad, a middle run); the other three characters are within a few points of them.

## The answer

In Slay the Spire a run shows about 18 of its 20 commons, 22 of its 36 uncommons and 8 of its 16 rares: 92%, 62% and 50% of each rarity. Commons come round again and again there too. What keeps runs apart is that any one uncommon turns up in only 62% of runs and any one rare in 50%. A rarity's share of the pool seen is also the chance a given card of it turns up in a run.

| Game, build | Cards a run is offered | Commons seen | Uncommons seen | Rares seen | Offers that repeat an earlier one | Two runs alike (Jaccard), C / U / R |
|---|---|---|---|---|---|---|
| Slay the Spire, Ironclad | 95 | 18.5 of 20 (92%) | 22.4 of 36 (62%) | 8.0 of 16 (50%) | 48% | 86% / 45% / 34% |
| Mothlight, played | 46 | 7.6 of 8 (96%) | 6.4 of 7 (92%) | 3.9 of 4 (98%) | 61% | 92% / 85% / 96% |
| Mothlight, widened pool | 62 | 18.6 of 29 (64%) | 14.8 of 28 (53%) | 8.4 of 12 (70%) | 32% | 47% / 36% / 54% |
| The King Below, trunk | 51 | 10.0 of 11 (91%) | 6.3 of 7 (91%) | 3.9 of 4 (98%) | 60% | 84% / 83% / 96% |
| The King Below, played | 51 | 9.9 of 11 (90%) | 6.2 of 7 (89%) | 3.9 of 4 (98%) | 61% | 82% / 82% / 95% |
| The King Below, pool lane | 51 | 15.1 of 36 (42%) | 13.0 of 39 (33%) | 9.1 of 21 (43%) | 21% | 27% / 25% / 35% |
| The Last Train, trunk | 50 | 9.3 of 10 (94%) | 9.8 of 14 (70%) | 3.9 of 4 (98%) | 53% | 88% / 54% / 95% |
| Everybody Back In, played | 27 | 10.3 of 15 (69%) | 6.3 of 10 (63%) | 1.0 of 2 (50%) | 35% | 53% / 46% / 38% |
| Everybody Back In, trunk | 27 | 11.1 of 18 (61%) | 8.0 of 22 (37%) | 1.4 of 9 (16%) | 25% | 45% / 23% / 12% |
| Her Mark, trunk | 105 | 25.1 of 30 (84%) | 26.9 of 55 (49%) | 9.4 of 15 (63%) | 41% | 72% / 35% / 46% |
| Her Mark, played | 110 | 25.7 of 30 (86%) | 28.0 of 55 (51%) | 9.2 of 15 (61%) | 43% | 75% / 36% / 45% |

- **Mothlight (played) is the worst.** 19 cards against 46 offers a run: a run shows 18 of the 19, any given uncommon 92% of the time and any rare 98%, and two runs share 90% of their cards. The widened pool (69 cards, 4 to a choice) brings it to 64% / 53% / 70%: commons and uncommons now vary more than Slay the Spire's, rares still less (12 rares against 12.6 rare offers a run).
- **The King Below (trunk and the build played) is as bad.** 22 cards against 51 offers: 20 seen a run, 91% / 91% / 98%, and 6 of its 11 commons are the starter deck's own cards. Its opening choice and its Bench offer the same named cards in every run. The pool lane (96 cards) turns it round: 42% / 33% / 43%, wider than Slay the Spire at every rarity, and two runs share 28% of their cards.
- **The Last Train is close behind.** 28 cards against 50 offers: every common and every rare shows in nearly every run (4 rares, 8.7 rare offers); its 14 uncommons, at 70%, are a little surer than Slay the Spire's.
- **Everybody Back In** is wide by share and thin by count. It is one act of 12 stops, 27 offers a run, so a run sees only 18 to 21 different cards (Slay the Spire: 49). On the trunk's 49-card pool nothing can be counted on (61% / 37% / 16%, a rare offered 1.6 times a run). On the played build's 27 cards the uncommons and rares sit at Slay the Spire's shares (69% / 63% / 50%), but 2 rares is a pool of two, and a third of a run's offers repeat a card already shown.
- **Her Mark is the one near Slay the Spire:** 84% / 49% / 63%, uncommons a little wider, rares a little surer. Its five powers, one of which leads every elite's choice, turn up in 79% to 89% of runs; its other 50 uncommons in 39% to 53%.

**By the end of Act 1** Slay the Spire has shown a given uncommon in 28% of runs and a given rare in 26%. The King Below: 62% and 89%; Mothlight played: 57% and 82%; The Last Train: 38% and 81%; Everybody Back In (its one act): 37% and 16% on the trunk, 63% and 50% played; Mothlight widened: 22% and 42%; The King Below's lane: 15% and 26%; Her Mark: 21% and 31%.

The owner's reading holds: Mothlight and The King Below show nearly their whole pool every run, Everybody Back In partly so (few cards a run, not too few in the pool).

**What would match Slay the Spire.** The draw is even, so a rarity's share follows from its offers per run and its pool (below, What limits each number). At each build's own offer counts, a given uncommon at 62% and a given rare at 50% need about: The King Below 17 uncommons and 15 rares (it has 7 and 4); Mothlight played 16 and 14 (7 and 4); The Last Train 17 and 13 (14 and 4); Mothlight widened 21 and 19 (28 and 12); Her Mark's uncommons are already wider (41 would do; it has 55) and its rares need 21 (it has 15). No game needs more commons: none shows more than 96% of its commons a run (Slay the Spire 92%). Everybody Back In has the cards; its run makes too few offers to show them.

## How a reward picks a card

Every game draws its cards the same way (core `run/rewards.ts` `rollOffer`, `run/fence.ts` `rollFenceStock`, `run/economy.ts` `offerSlots`, unchanged across the checkouts measured). The rarities a reward can show are common, uncommon and rare; starter-rarity, special and junk cards are never drawn. A card choice is a number of different cards. Each card first rolls its rarity at the odds of the fight it pays for (a fight's, a hard fight's; every card of a boss's choice is rare), then is drawn evenly from that rarity's cards not already in the choice. Rare pity, where a game has it, adds to the rare chance and takes from the common. A shop stocks its cards at a fight's odds with no pity. Nothing a player takes leaves the pool, and the last act's boss pays nothing (the run is won at once).

| Build | Run | Fight | Hard fight | Boss (Acts 1, 2) | Shop | Other cards shown | Pity |
|---|---|---|---|---|---|---|---|
| Her Mark (trunk, played) | 3 acts of 12 days: a case a day, 4 days off an act (rest, study or the Fence), the boss on day 12 | 3 cards at 60 / 37 / 3 | one choice of 5: one of the five powers (all uncommon), a rare, and 3 at 50 / 40 / 10 | 3 rares | 6 cards (one at half price), 3 relics | some cases' optional steps pay a fight's card choice | rare chance starts at -5%, +1% per common a card choice shows, back to -5% when one shows a rare |
| The King Below (trunk, played) | 3 acts, each a map of 6 rows of 3: rows 0 and 3 fixed fights, row 5 a rest, rows 1, 2, 4 chosen (fight, hard fight, rest, Bench, trader) | 3 at 60 / 35 / 5 | 3 at 40 / 45 / 15 | 3 rares | trader: 3 cards, no relics | the run opens on a choice of Drive Home, Raise the Fold or Temper; the Bench offers Cairn, Drystone Wall or Hone; both the same in every run | none |
| The King Below (pool lane) | same map | 3 at 55 / 37 / 8 | 3 at 30 / 50 / 20 | 3 rares | 3 cards, 2 relics | the same opening choice; the Bench offers Cairn, Drystone Wall or Lampstone (the last two starter cards) | +1% rare per common shown |
| Everybody Back In (trunk, played) | 1 act: a map of 11 rows of 3 or 4, 3 hard rooms on it, the boss after | 3 at 60 / 35 / 5 | 3 at 40 / 45 / 15 | the only boss is the last: pays nothing | 5 cards, 2 relics | none (fights pay no gold) | none |
| Mothlight (played) | 3 acts of 6 days: a case a day, 2 days off an act, one elite an act, the boss on day 6 | 3 at 60 / 35 / 5 | 3 at 30 / 50 / 20 | 3 rares | 3 cards, no relics | none | none |
| Mothlight (widened pool) | same | 4 at 60 / 35 / 5 | 4 at 30 / 50 / 20 | 4 rares | 3 cards, no relics | none | none |
| The Last Train (trunk) | 3 acts of 6 days, 2 days off an act | 3 at 60 / 35 / 5 | 3 at 40 / 45 / 15 | 3 rares | 5 cards, 2 relics | none | none |

Odds are common / uncommon / rare. Her Mark, The Last Train and the lane's King Below upgrade a found card at 25% in Act 2 and 50% in Act 3, Mothlight at 10% and 20%; an upgrade does not change which card is shown. Relics (kept things; The King Below has none on the trunk or the played checkout): an elite's relic is a choice of 2 (the lane's King Below: 1), a boss's a choice of 3 (Mothlight's widened pool: 4), drawn evenly from the relics not owned; shops stock relics where the table says so; Mothlight opens on a choice of 3 relics (widened: 4), Everybody Back In's trunk on a choice of 3 after the first fight, and its Stores stops offer one.

## Each build

Whole run unless the column says Act 1. The chance a given card is offered is the share of runs in which it is shown at least once, averaged over the rarity's cards, with the lowest and highest card. Two runs: the cards both offer, averaged over every pair of runs, and their Jaccard overlap.

### Her Mark (four-dollars), trunk

Hard, 300 whole runs of 300 played; 3 acts; fights per run 15.22 normal, 6.24 elite, 3 boss; the floor revived the player 3.16 times a run.

| Rarity | Pool | Offers per run | Distinct seen (10th-90th) | Share of pool seen | Chance a given card is offered (lowest-highest card) | Offers that repeat | Two runs: cards both offer (Jaccard) | By end of Act 1: offers / distinct / chance / repeats |
|---|---|---|---|---|---|---|---|---|
| common | 30 | 52.1 | 25.1 (23-27) | 84% | 84% (78%-87%) | 51% | 20.9 (72%) | 17.8 / 13.8 / 46% / 22% |
| uncommon | 55 | 38.7 | 26.9 (23-32) | 49% | 49% (39%-89%) | 30% | 14.0 (35%) | 12.7 / 11.5 / 21% / 9% |
| rare | 15 | 14.3 | 9.5 (8-11) | 63% | 63% (57%-67%) | 33% | 6.0 (46%) | 5.2 / 4.6 / 31% / 10% |
| all | 100 | 105.1 | 61.4 (56-67) | 61% | 61% (39%-89%) | 41% | 40.8 (50%) | 35.7 / 29.9 / 30% / 16% |

Offers per run by source (cards shown, whether taken or not):

| Source | Choices or visits | Common | Uncommon | Rare | Starter-rarity | Cards |
|---|---|---|---|---|---|---|
| boss | 2.0 | 0.0 | 0.0 | 5.5 | 0.0 | 5.5 |
| hard fight (elite) | 6.2 | 8.9 | 12.8 | 7.5 | 0.0 | 29.1 |
| fight | 17.0 | 29.7 | 18.0 | 0.7 | 0.0 | 48.4 |
| shop | 3.7 | 13.5 | 8.0 | 0.6 | 0.0 | 22.1 |
| all | 28.9 | 52.1 | 38.7 | 14.3 | 0.0 | 105.1 |

The most-offered card of a run is shown 4.83 times (90th percentile 6); most often that card is Walk It Off (22 runs), Deduce (21 runs), Dead to Rights (21 runs).
Cards at each end, by the share of runs offering them: commons: most Peephole 87%, Pick the Lock 86%, Index Cards 86%; least Coffee Royale 82%, Jimmy 81%, Spit on Your Hands 78%. uncommons: most The Long Con 89%, Bad Temper 87%, Airtight Case 86%; least Under the Table 40%, Follow the Trail 39%, Long Way Round 39%. rares: most Old Partner 67%, Con Artist 66%, Mind Palace 65%; least Smoking Gun 61%, Eureka 59%, The Fix Is In 57%.
Relics: pool 18 common, 15 uncommon, 8 rare, 5 fence, 10 boss; offered per run 6 by bossRelic, 12.47 by eliteRelic, 11.05 by shop; 25.14 different relics seen a run; a given relic is offered in 45% of runs on average.
Regular (100 whole runs): offers C/U/R 52.7 / 37.0 / 11.9; distinct 25.0 / 26.8 / 8.5; chance 83% / 49% / 56%; repeats 41%; Jaccard 48%.

### Her Mark (four-dollars), played checkout

Hard, 300 whole runs of 300 played; 3 acts; fights per run 16.06 normal, 5.25 elite, 3 boss; the floor revived the player 3.45 times a run and closed 0.31 boss, 0.05 elite fights a run past turn 60.

| Rarity | Pool | Offers per run | Distinct seen (10th-90th) | Share of pool seen | Chance a given card is offered (lowest-highest card) | Offers that repeat | Two runs: cards both offer (Jaccard) | By end of Act 1: offers / distinct / chance / repeats |
|---|---|---|---|---|---|---|---|---|
| common | 30 | 56.3 | 25.7 (23-28) | 86% | 86% (81%-89%) | 54% | 22.0 (75%) | 17.9 / 14.0 / 47% / 22% |
| uncommon | 55 | 40.3 | 28.0 (24-32) | 51% | 51% (42%-84%) | 30% | 14.8 (36%) | 12.6 / 11.4 / 21% / 9% |
| rare | 15 | 13.7 | 9.2 (7-11) | 61% | 61% (55%-67%) | 32% | 5.6 (45%) | 5.1 / 4.6 / 31% / 10% |
| all | 100 | 110.2 | 62.8 (58-67) | 63% | 63% (42%-89%) | 43% | 42.4 (51%) | 35.6 / 29.9 / 30% / 16% |

Offers per run by source (cards shown, whether taken or not):

| Source | Choices or visits | Common | Uncommon | Rare | Starter-rarity | Cards |
|---|---|---|---|---|---|---|
| boss | 2.0 | 0.0 | 0.0 | 5.7 | 0.0 | 5.7 |
| hard fight (elite) | 5.3 | 7.8 | 11.1 | 6.3 | 0.0 | 25.2 |
| fight | 17.9 | 31.9 | 19.3 | 0.9 | 0.0 | 52.1 |
| shop | 4.5 | 16.5 | 10.0 | 0.8 | 0.0 | 27.2 |
| all | 29.7 | 56.3 | 40.3 | 13.7 | 0.0 | 110.2 |

The most-offered card of a run is shown 5.04 times (90th percentile 6); most often that card is Jimmy (24 runs), Walk It Off (23 runs), Inside Man (22 runs).
Cards at each end, by the share of runs offering them: commons: most Pick the Lock 89%, Stakeout 88%, Index Cards 87%; least Canvass 83%, Rotgut 83%, Cheap Shot 81%. uncommons: most The Long Con 84%, Bad Temper 84%, On the Payroll 83%; least Lucky Break 43%, Process of Elimination 43%, Every Angle 42%. rares: most Old Partner 67%, Snap Judgment 65%, Back Alley Rules 64%; least Smoking Gun 58%, The Fix Is In 55%, Eureka 55%.
Relics: pool 18 common, 15 uncommon, 8 rare, 5 fence, 10 boss; offered per run 6 by bossRelic, 10.49 by eliteRelic, 13.62 by shop; 25.4 different relics seen a run; a given relic is offered in 45% of runs on average.

### The King Below (delve), trunk

Hard, 300 whole runs of 300 played; 3 acts; fights per run 8.01 normal, 3 boss, 1.02 elite; the floor revived the player 6.51 times a run and closed 0.49 boss, 0.01 normal, 0 elite fights a run past turn 60.

| Rarity | Pool | Offers per run | Distinct seen (10th-90th) | Share of pool seen | Chance a given card is offered (lowest-highest card) | Offers that repeat | Two runs: cards both offer (Jaccard) | By end of Act 1: offers / distinct / chance / repeats |
|---|---|---|---|---|---|---|---|---|
| common | 11 | 24.6 | 10.0 (9-11) | 91% | 91% (88%-98%) | 59% | 9.1 (84%) | 8.2 / 6.1 / 55% / 25% |
| uncommon | 7 | 16.2 | 6.4 (5-7) | 91% | 91% (86%-100%) | 60% | 5.8 (83%) | 6.2 / 4.3 / 62% / 28% |
| rare | 4 | 10.1 | 3.9 (4-4) | 98% | 98% (95%-100%) | 61% | 3.8 (96%) | 5.7 / 3.6 / 89% / 36% |
| common (not the starter's) | 5 | 11.1 | 4.6 (4-5) | 92% | 92% (88%-98%) | 57% | 4.2 (85%) | 3.7 / 2.8 / 56% / 21% |
| all | 22 | 50.9 | 20.3 (19-22) | 92% | 92% (86%-100%) | 60% | 18.7 (86%) | 20.0 / 13.9 / 63% / 30% |

Offers per run by source (cards shown, whether taken or not):

| Source | Choices or visits | Common | Uncommon | Rare | Starter-rarity | Cards |
|---|---|---|---|---|---|---|
| boss | 2.0 | 0.0 | 0.0 | 6.0 | 0.0 | 6.0 |
| hard fight (elite) | 1.0 | 1.2 | 1.5 | 0.4 | 0.0 | 3.1 |
| fight | 8.0 | 14.5 | 8.4 | 1.2 | 0.0 | 24.0 |
| the run's opening choice | 1.0 | 0.0 | 1.0 | 2.0 | 0.0 | 3.0 |
| shop | 4.1 | 7.1 | 4.5 | 0.6 | 0.0 | 12.2 |
| Bench stop | 0.9 | 1.8 | 0.9 | 0.0 | 0.0 | 2.7 |
| all | 17.0 | 24.6 | 16.2 | 10.1 | 0.0 | 50.9 |

The most-offered card of a run is shown 5.14 times (90th percentile 6); most often that card is Cairn (54 runs), Drystone Wall (50 runs), Drive Home (47 runs).
Cards at each end, by the share of runs offering them: commons: most Hone 98%, Drystone Wall 97%, Muffle 91%; least Lampstone 89%, Topple 88%, Pick 88%. uncommons: most Drive Home 100%, Cairn 96%, Set a Prop 90%; least Sledge 88%, Read the Grain 87%, False Dawn 86%. rares: Temper 100%, Raise the Fold 100%, Struck Lode 96%, Light the Room 95%.
Relics: none in this build.
Regular (300 whole runs): offers C/U/R 24.7 / 16.1 / 10.1; distinct 10.0 / 6.3 / 3.9; chance 91% / 91% / 98%; repeats 60%; Jaccard 86%.

### The King Below (delve), played checkout

Hard, 300 whole runs of 300 played; 3 acts; fights per run 7.79 normal, 3 boss, 0.1 elite; the floor revived the player 5.98 times a run and closed 0.46 boss fights a run past turn 60.

| Rarity | Pool | Offers per run | Distinct seen (10th-90th) | Share of pool seen | Chance a given card is offered (lowest-highest card) | Offers that repeat | Two runs: cards both offer (Jaccard) | By end of Act 1: offers / distinct / chance / repeats |
|---|---|---|---|---|---|---|---|---|
| common | 11 | 25.4 | 9.9 (9-11) | 90% | 90% (85%-100%) | 61% | 9.0 (82%) | 8.3 / 6.1 / 56% / 25% |
| uncommon | 7 | 15.8 | 6.3 (5-7) | 89% | 89% (84%-100%) | 59% | 5.6 (82%) | 6.1 / 4.3 / 62% / 27% |
| rare | 4 | 9.8 | 3.9 (3.9-4) | 98% | 98% (94%-100%) | 59% | 3.8 (95%) | 5.6 / 3.6 / 89% / 36% |
| common (not the starter's) | 5 | 11.7 | 4.6 (4-5) | 91% | 91% (87%-100%) | 59% | 4.2 (84%) | 3.8 / 2.8 / 57% / 22% |
| all | 22 | 51.0 | 20.1 (19-22) | 91% | 91% (84%-100%) | 61% | 18.4 (84%) | 20.0 / 14.0 / 64% / 30% |

Offers per run by source (cards shown, whether taken or not):

| Source | Choices or visits | Common | Uncommon | Rare | Starter-rarity | Cards |
|---|---|---|---|---|---|---|
| boss | 2.0 | 0.0 | 0.0 | 6.0 | 0.0 | 6.0 |
| hard fight (elite) | 0.1 | 0.1 | 0.2 | 0.1 | 0.0 | 0.3 |
| fight | 7.8 | 14.1 | 8.1 | 1.1 | 0.0 | 23.4 |
| the run's opening choice | 1.0 | 0.0 | 1.0 | 2.0 | 0.0 | 3.0 |
| shop | 4.1 | 7.2 | 4.4 | 0.6 | 0.0 | 12.2 |
| Bench stop | 2.0 | 4.1 | 2.0 | 0.0 | 0.0 | 6.1 |
| all | 17.0 | 25.4 | 15.8 | 9.8 | 0.0 | 51.0 |

The most-offered card of a run is shown 5.51 times (90th percentile 7); most often that card is Cairn (96 runs), Drystone Wall (83 runs), Hone (82 runs).
Cards at each end, by the share of runs offering them: commons: most Hone 100%, Drystone Wall 99%, Muffle 90%; least Lampstone 87%, Topple 87%, Pick 85%. uncommons: most Drive Home 100%, Cairn 100%, Swing Through 87%; least Read the Grain 85%, Sledge 84%, False Dawn 84%. rares: Temper 100%, Raise the Fold 100%, Struck Lode 96%, Light the Room 94%.
Relics: none in this build.
Regular (300 whole runs): offers C/U/R 25.4 / 15.8 / 9.8; distinct 9.9 / 6.3 / 3.9; chance 90% / 89% / 98%; repeats 61%; Jaccard 85%.

### The King Below (delve), pool stage's lane (yard-trunk-lanes/gameplay)

Hard, 300 whole runs of 300 played; 3 acts; fights per run 7.78 normal, 3 boss, 0.12 elite; the floor revived the player 6.05 times a run and closed 0.33 boss, 0.09 normal fights a run past turn 60.

| Rarity | Pool | Offers per run | Distinct seen (10th-90th) | Share of pool seen | Chance a given card is offered (lowest-highest card) | Offers that repeat | Two runs: cards both offer (Jaccard) | By end of Act 1: offers / distinct / chance / repeats |
|---|---|---|---|---|---|---|---|---|
| common | 36 | 19.2 | 15.1 (12-19) | 42% | 42% (37%-51%) | 21% | 6.4 (27%) | 6.1 / 5.7 / 16% / 6% |
| uncommon | 39 | 16.7 | 13.0 (10-16) | 33% | 33% (26%-100%) | 22% | 5.2 (25%) | 6.4 / 5.9 / 15% / 8% |
| rare | 21 | 11.1 | 9.1 (7-11) | 43% | 43% (30%-100%) | 18% | 4.6 (35%) | 6.1 / 5.5 / 26% / 9% |
| all | 96 | 46.9 | 37.2 (33-41) | 39% | 39% (26%-100%) | 21% | 16.2 (28%) | 18.5 / 17.0 / 18% / 8% |

Offers per run by source (cards shown, whether taken or not):

| Source | Choices or visits | Common | Uncommon | Rare | Starter-rarity | Cards |
|---|---|---|---|---|---|---|
| boss | 2.0 | 0.0 | 0.0 | 6.0 | 0.0 | 6.0 |
| hard fight (elite) | 0.1 | 0.1 | 0.2 | 0.1 | 0.0 | 0.4 |
| fight | 7.8 | 12.5 | 8.7 | 2.1 | 0.0 | 23.3 |
| the run's opening choice | 1.0 | 0.0 | 1.0 | 2.0 | 0.0 | 3.0 |
| shop | 4.1 | 6.6 | 4.7 | 0.9 | 0.0 | 12.2 |
| Bench stop | 2.0 | 0.0 | 2.0 | 0.0 | 4.1 | 6.1 |
| all | 17.0 | 19.2 | 16.7 | 11.1 | 4.0 | 51.0 |

The most-offered card of a run is shown 3.1 times (90th percentile 4); most often that card is Cairn (155 runs), Drystone Wall (97 runs), Lampstone (97 runs).
Cards at each end, by the share of runs offering them: commons: most Glowworm Jar 51%, Ambush 49%, Take Down a Peg 49%; least Spit on Your Hands 38%, Clear the Rubble 37%, Waymark 37%. uncommons: most Drive Home 100%, Cairn 96%, Moonstone 35%; least Ore Cart 26%, Cast the Light 26%, Every Weak Spot 26%. rares: most Temper 100%, Raise the Fold 100%, Guide Stone 41%; least Leave a Gap 34%, Keld's Mark 33%, Light the Room 30%.
Relics: pool 14 common, 13 uncommon, 9 rare, 10 boss, 1 fence; offered per run 6 by bossRelic, 0.12 by eliteRelic, 8.14 by shop; 12.91 different relics seen a run; a given relic is offered in 28% of runs on average.
Regular (300 whole runs): offers C/U/R 19.2 / 16.7 / 11.1; distinct 15.1 / 13.1 / 9.1; chance 42% / 34% / 43%; repeats 21%; Jaccard 28%.

### Everybody Back In (beast), trunk

Hard, 297 whole runs of 300 played; 1 act; fights per run 6.58 normal, 0.59 elite, 1 boss; the floor revived the player 0.49 times a run.

| Rarity | Pool | Offers per run | Distinct seen (10th-90th) | Share of pool seen | Chance a given card is offered (lowest-highest card) | Offers that repeat | Two runs: cards both offer (Jaccard) | By end of Act 1: offers / distinct / chance / repeats |
|---|---|---|---|---|---|---|---|---|
| common | 18 | 16.3 | 11.1 (9-13) | 61% | 61% (57%-68%) | 31% | 6.8 (45%) | 16.3 / 11.1 / 61% / 31% |
| uncommon | 22 | 9.7 | 8.0 (6-11) | 37% | 37% (32%-42%) | 15% | 2.9 (23%) | 9.7 / 8.0 / 37% / 15% |
| rare | 9 | 1.6 | 1.5 (0-3) | 16% | 16% (13%-18%) | 4% | 0.2 (12%) | 1.6 / 1.5 / 16% / 4% |
| all | 49 | 27.5 | 20.6 (18-23) | 42% | 42% (13%-68%) | 25% | 10.0 (32%) | 27.5 / 20.6 / 42% / 25% |

Offers per run by source (cards shown, whether taken or not):

| Source | Choices or visits | Common | Uncommon | Rare | Starter-rarity | Cards |
|---|---|---|---|---|---|---|
| hard fight (elite) | 0.6 | 0.7 | 0.8 | 0.3 | 0.0 | 1.8 |
| fight | 6.6 | 12.1 | 6.7 | 1.0 | 0.0 | 19.7 |
| shop | 1.2 | 3.5 | 2.2 | 0.3 | 0.0 | 6.0 |
| all | 8.4 | 16.3 | 9.7 | 1.6 | 0.0 | 27.5 |

The most-offered card of a run is shown 2.85 times (90th percentile 4); most often that card is Lean In Hard (42 runs), Encore (40 runs), Read Me the Rules (38 runs).
Cards at each end, by the share of runs offering them: commons: most Found You! 68%, Hold Still 65%, Read Me the Rules 64%; least Creepy Mask 58%, Wait For It 58%, A Prize Nobody Asked For 57%. uncommons: most I Bet I Can 42%, Previously On 42%, Never Seen Anything Like It 41%; least Double Dare 33%, Squeeze In 33%, Rattle the Bars 32%. rares: most You Won a House! 18%, Everybody Back In 18%, A Hundred Days 18%; least Megaphone 15%, The Big Reveal 14%, The Crowd Goes Wild 13%.
Relics: pool 8 uncommon, 2 rare, 5 common; offered per run 1.17 by eliteRelic, 3 by opening, 0.34 by prizeRelic, 2.4 by shop; 6.07 different relics seen a run; a given relic is offered in 41% of runs on average.
Regular (300 whole runs): offers C/U/R 16.1 / 9.6 / 1.5; distinct 10.9 / 8.0 / 1.4; chance 61% / 36% / 15%; repeats 25%; Jaccard 32%.

### Everybody Back In (beast), played checkout

Hard, 300 whole runs of 300 played; 1 act; fights per run 6.81 normal, 1 boss, 0.08 elite; the floor revived the player 0.11 times a run and closed 0.02 normal, 0.01 boss fights a run past turn 60.

| Rarity | Pool | Offers per run | Distinct seen (10th-90th) | Share of pool seen | Chance a given card is offered (lowest-highest card) | Offers that repeat | Two runs: cards both offer (Jaccard) | By end of Act 1: offers / distinct / chance / repeats |
|---|---|---|---|---|---|---|---|---|
| common | 15 | 16.4 | 10.3 (8-12) | 69% | 69% (63%-74%) | 36% | 7.1 (53%) | 16.4 / 10.3 / 69% / 36% |
| uncommon | 10 | 9.6 | 6.3 (5-8) | 63% | 63% (55%-67%) | 32% | 4.0 (46%) | 9.6 / 6.3 / 63% / 32% |
| rare | 2 | 1.3 | 1.0 (0-2) | 50% | 50% (47%-53%) | 14% | 0.5 (38%) | 1.3 / 1.0 / 50% / 14% |
| all | 27 | 27.3 | 17.6 (15-21) | 65% | 65% (47%-74%) | 35% | 11.6 (49%) | 27.3 / 17.6 / 65% / 35% |

Offers per run by source (cards shown, whether taken or not):

| Source | Choices or visits | Common | Uncommon | Rare | Starter-rarity | Cards |
|---|---|---|---|---|---|---|
| hard fight (elite) | 0.1 | 0.1 | 0.1 | 0.0 | 0.0 | 0.3 |
| fight | 6.8 | 12.4 | 7.1 | 0.9 | 0.0 | 20.4 |
| shop | 1.3 | 3.9 | 2.4 | 0.3 | 0.0 | 6.6 |
| all | 8.2 | 16.4 | 9.6 | 1.3 | 0.0 | 27.3 |

The most-offered card of a run is shown 3.27 times (90th percentile 4); most often that card is Never Seen This Before (35 runs), Tally (34 runs), Wait For It (33 runs).
Cards at each end, by the share of runs offering them: commons: most Found You! 74%, I Bet I Can 73%, Hold the Door 73%; least A Week Goes By 65%, Turn It Up 64%, Take Cover 63%. uncommons: most Jump Cut 67%, The Unboxing 66%, Raise the Stakes 65%; least And the Prize Is... 61%, Head Count 61%, Squeeze In 55%. rares: Megaphone 53%, Everybody Back In 47%.
Relics: pool 2 rare, 4 uncommon, 4 common; offered per run 0.17 by eliteRelic, 0.46 by prizeRelic, 2.64 by shop; 2.97 different relics seen a run; a given relic is offered in 30% of runs on average.
Regular (300 whole runs): offers C/U/R 16.2 / 9.5 / 1.3; distinct 10.3 / 6.3 / 1.0; chance 68% / 63% / 49%; repeats 35%; Jaccard 49%.

### Mothlight, played checkout

Hard, 300 whole runs of 300 played; 3 acts; fights per run 9 normal, 3 elite, 3 boss; the floor revived the player 1.84 times a run.

| Rarity | Pool | Offers per run | Distinct seen (10th-90th) | Share of pool seen | Chance a given card is offered (lowest-highest card) | Offers that repeat | Two runs: cards both offer (Jaccard) | By end of Act 1: offers / distinct / chance / repeats |
|---|---|---|---|---|---|---|---|---|
| common | 8 | 21.7 | 7.6 (7-8) | 96% | 96% (93%-97%) | 64% | 7.3 (92%) | 7.3 / 5.1 / 63% / 28% |
| uncommon | 7 | 15.3 | 6.4 (6-7) | 92% | 92% (90%-97%) | 56% | 5.9 (85%) | 5.3 / 4.0 / 57% / 22% |
| rare | 4 | 9.4 | 3.9 (4-4) | 98% | 98% (97%-99%) | 56% | 3.9 (96%) | 4.1 / 3.3 / 82% / 17% |
| all | 19 | 46.4 | 18.0 (17-19) | 95% | 95% (90%-99%) | 61% | 17.1 (90%) | 16.7 / 12.3 / 65% / 26% |

Offers per run by source (cards shown, whether taken or not):

| Source | Choices or visits | Common | Uncommon | Rare | Starter-rarity | Cards |
|---|---|---|---|---|---|---|
| boss | 2.0 | 0.0 | 0.0 | 6.0 | 0.0 | 6.0 |
| hard fight (elite) | 3.0 | 2.8 | 4.4 | 1.9 | 0.0 | 9.0 |
| fight | 9.0 | 16.4 | 9.4 | 1.3 | 0.0 | 27.0 |
| shop | 1.5 | 2.6 | 1.6 | 0.2 | 0.0 | 4.4 |
| all | 15.5 | 21.7 | 15.3 | 9.4 | 0.0 | 46.4 |

The most-offered card of a run is shown 5.26 times (90th percentile 7); most often that card is Fog Horn (48 runs), Searchlight (48 runs), Sea Foam (46 runs).
Cards at each end, by the share of runs offering them: commons: most Fog Horn 97%, Flashbulb 97%, Marsh Wisp 96%; least Fan the Wick 95%, Searchlight 95%, Sea Foam 93%. uncommons: most Salt Spray 97%, Cinder Coat 95%, Spark Shower 92%; least Sun Fleck 91%, Prism 90%, Live Ember 90%. rares: Daybreak 99%, Echo Chamber 98%, Fresnel Lens 98%, Bell Buoy 97%.
Relics: pool 3 rare, 3 common, 2 uncommon, 4 boss; offered per run 6 by bossRelic, 6 by eliteRelic, 3 by opening; 10.6 different relics seen a run; a given relic is offered in 88% of runs on average.
Regular (300 whole runs): offers C/U/R 22.2 / 14.6 / 8.9; distinct 7.7 / 6.3 / 3.9; chance 96% / 91% / 98%; repeats 61%; Jaccard 89%.

### Mothlight, widened pool (yard-moth-pool)

Hard, 300 whole runs of 300 played; 3 acts; fights per run 9 normal, 3 elite, 3 boss; the floor revived the player 1.92 times a run.

| Rarity | Pool | Offers per run | Distinct seen (10th-90th) | Share of pool seen | Chance a given card is offered (lowest-highest card) | Offers that repeat | Two runs: cards both offer (Jaccard) | By end of Act 1: offers / distinct / chance / repeats |
|---|---|---|---|---|---|---|---|---|
| common | 29 | 28.8 | 18.6 (16-22) | 64% | 64% (59%-68%) | 35% | 11.9 (47%) | 9.9 / 8.6 / 30% / 12% |
| uncommon | 28 | 20.2 | 14.8 (11-18) | 53% | 53% (48%-58%) | 26% | 7.8 (36%) | 6.9 / 6.3 / 22% / 8% |
| rare | 12 | 12.6 | 8.4 (7-10) | 70% | 70% (66%-74%) | 32% | 5.9 (54%) | 5.6 / 5.0 / 42% / 9% |
| all | 69 | 61.6 | 41.7 (38-45) | 61% | 61% (48%-74%) | 32% | 25.5 (44%) | 22.3 / 19.9 / 29% / 11% |

Offers per run by source (cards shown, whether taken or not):

| Source | Choices or visits | Common | Uncommon | Rare | Starter-rarity | Cards |
|---|---|---|---|---|---|---|
| boss | 2.0 | 0.0 | 0.0 | 8.0 | 0.0 | 8.0 |
| hard fight (elite) | 3.0 | 3.7 | 5.7 | 2.5 | 0.0 | 12.0 |
| fight | 9.0 | 21.8 | 12.4 | 1.8 | 0.0 | 36.0 |
| shop | 1.9 | 3.3 | 2.1 | 0.3 | 0.0 | 5.6 |
| all | 15.9 | 28.8 | 20.2 | 12.6 | 0.0 | 61.6 |

The most-offered card of a run is shown 3.62 times (90th percentile 5); most often that card is Flashbulb (23 runs), Broken Glass (22 runs), Driftwood (22 runs).
Cards at each end, by the share of runs offering them: commons: most Skim 68%, Flashbulb 68%, Brine Lash 67%; least Broken Glass 60%, Driftwood 60%, Lamp Wick 59%. uncommons: most Salt Spray 58%, Ghost Light 58%, Dawn Chorus 56%; least Corposant 49%, Live Ember 49%, Night Watch 48%. rares: most Moth Rain 74%, Daybreak 73%, Sea Fire 72%; least Kindle 68%, Echo Chamber 67%, Bell Buoy 66%.
Relics: pool 6 rare, 6 common, 9 uncommon, 6 boss; offered per run 8 by bossRelic, 6 by eliteRelic, 4 by opening; 14.49 different relics seen a run; a given relic is offered in 54% of runs on average.
Regular (300 whole runs): offers C/U/R 28.3 / 18.7 / 11.8; distinct 18.4 / 14.1 / 8.2; chance 63% / 50% / 68%; repeats 31%; Jaccard 43%.

### The Last Train Out of Hell (last-train), trunk

Hard, 300 whole runs of 300 played; 3 acts; fights per run 9 normal, 2 elite, 3 boss; the floor revived the player 4.88 times a run and closed 0.62 boss, 0.21 normal fights a run past turn 60.

| Rarity | Pool | Offers per run | Distinct seen (10th-90th) | Share of pool seen | Chance a given card is offered (lowest-highest card) | Offers that repeat | Two runs: cards both offer (Jaccard) | By end of Act 1: offers / distinct / chance / repeats |
|---|---|---|---|---|---|---|---|---|
| common | 10 | 24.9 | 9.4 (8-10) | 94% | 94% (91%-96%) | 62% | 8.7 (88%) | 9.6 / 6.6 / 66% / 30% |
| uncommon | 14 | 16.0 | 9.8 (8-12) | 70% | 70% (67%-73%) | 38% | 6.9 (54%) | 6.3 / 5.3 / 38% / 15% |
| rare | 4 | 8.7 | 3.9 (3.9-4) | 98% | 98% (97%-98%) | 54% | 3.8 (95%) | 4.1 / 3.2 / 81% / 18% |
| all | 28 | 49.5 | 23.1 (21-25) | 82% | 82% (67%-98%) | 53% | 19.4 (73%) | 20.0 / 15.1 / 54% / 24% |

Offers per run by source (cards shown, whether taken or not):

| Source | Choices or visits | Common | Uncommon | Rare | Starter-rarity | Cards |
|---|---|---|---|---|---|---|
| boss | 2.0 | 0.0 | 0.0 | 6.0 | 0.0 | 6.0 |
| hard fight (elite) | 2.0 | 2.5 | 2.7 | 0.8 | 0.0 | 6.0 |
| fight | 9.0 | 16.1 | 9.6 | 1.3 | 0.0 | 27.0 |
| shop | 2.1 | 6.3 | 3.7 | 0.5 | 0.0 | 10.5 |
| all | 15.1 | 24.9 | 16.0 | 8.7 | 0.0 | 49.5 |

The most-offered card of a run is shown 5.03 times (90th percentile 6); most often that card is Bellows (47 runs), Hot Box (45 runs), Pressure Valve (44 runs).
Cards at each end, by the share of runs offering them: commons: most Mail Car 96%, Steam Hammer 95%, Cowcatcher 94%; least Coal Shovel 93%, Rivet Gun 93%, Hot Box 91%. uncommons: most Cut Loose 73%, Double Shift 72%, Whistle Stop 72%; least Semaphore 68%, Armour Plate 68%, Ash Hopper 67%. rares: Stoker's Pride 98%, Dead Man's Switch 98%, Steer Into It 97%, Runaway Boiler 97%.
Relics: pool 5 uncommon, 6 common, 4 rare; offered per run 4 by eliteRelic, 4.21 by shop; 6.87 different relics seen a run; a given relic is offered in 46% of runs on average.
Regular (300 whole runs): offers C/U/R 22.9 / 13.7 / 7.9; distinct 9.2 / 9.0 / 3.9; chance 92% / 64% / 97%; repeats 50%; Jaccard 69%.

## Across builds (Hard, whole run; C / U / R)

| Build | Pool | Offers per run | Distinct seen | Chance a given card is offered (= share of pool seen) | Offers that repeat (all) | Two runs' Jaccard (all) | Next run also offers | Most-offered card, times a run | Pool that would give the reference chance at these offers |
|---|---|---|---|---|---|---|---|---|---|
| Her Mark, trunk | 30 / 55 / 15 | 52.1 / 38.7 / 14.3 | 25.1 / 26.9 / 9.5 | 84% / 49% / 63% | 51% / 30% / 33% (41%) | 72% / 35% / 46% (50%) | 67% | 4.83 | 21 / 41 / 21 |
| Her Mark, played checkout | 30 / 55 / 15 | 56.3 / 40.3 / 13.7 | 25.7 / 28.0 / 9.2 | 86% / 51% / 61% | 54% / 30% / 32% (43%) | 75% / 36% / 45% (51%) | 67% | 5.04 | 23 / 42 / 20 |
| The King Below, trunk | 11 / 7 / 4 | 24.6 / 16.2 / 10.1 | 10.0 / 6.4 / 3.9 | 91% / 91% / 98% | 59% / 60% / 61% (60%) | 84% / 83% / 96% (86%) | 92% | 5.14 | 10 / 17 / 15 |
| The King Below, played checkout | 11 / 7 / 4 | 25.4 / 15.8 / 9.8 | 9.9 / 6.3 / 3.9 | 90% / 89% / 98% | 61% / 59% / 59% (61%) | 82% / 82% / 95% (84%) | 92% | 5.51 | 11 / 17 / 15 |
| The King Below, pool stage's lane (yard-trunk-lanes/gameplay) | 36 / 39 / 21 | 19.2 / 16.7 / 11.1 | 15.1 / 13.0 / 9.1 | 42% / 33% / 43% | 21% / 22% / 18% (21%) | 27% / 25% / 35% (28%) | 46% | 3.1 | 8 / 18 / 17 |
| Everybody Back In, trunk | 18 / 22 / 9 | 16.3 / 9.7 / 1.6 | 11.1 / 8.0 / 1.5 | 61% / 37% / 16% | 31% / 15% / 4% (25%) | 45% / 23% / 12% (32%) | 48% | 2.85 | 7 / 11 / 3 |
| Everybody Back In, played checkout | 15 / 10 / 2 | 16.4 / 9.6 / 1.3 | 10.3 / 6.3 / 1.0 | 69% / 63% / 50% | 36% / 32% / 14% (35%) | 53% / 46% / 38% (49%) | 66% | 3.27 | 7 / 10 / 2 |
| Mothlight, played checkout | 8 / 7 / 4 | 21.7 / 15.3 / 9.4 | 7.6 / 6.4 / 3.9 | 96% / 92% / 98% | 64% / 56% / 56% (61%) | 92% / 85% / 96% (90%) | 95% | 5.26 | 9 / 16 / 14 |
| Mothlight, widened pool (yard-moth-pool) | 29 / 28 / 12 | 28.8 / 20.2 / 12.6 | 18.6 / 14.8 / 8.4 | 64% / 53% / 70% | 35% / 26% / 32% (32%) | 47% / 36% / 54% (44%) | 62% | 3.62 | 12 / 21 / 19 |
| The Last Train Out of Hell, trunk | 10 / 14 / 4 | 24.9 / 16.0 / 8.7 | 9.4 / 9.8 / 3.9 | 94% / 70% / 98% | 62% / 38% / 54% (53%) | 88% / 54% / 95% (73%) | 84% | 5.03 | 10 / 17 / 13 |
| Slay the Spire, Ironclad, middle case (the reference seat's results/sts_report_tables.md) | 20 / 36 / 16 | 49.7 / 34.5 / 10.4 | 18.5 / 22.4 / 8.0 | 92% / 62% / 50% | 63% / 35% / 23% (48%) | 86% / 45% / 34% | - | - | 20 / 36 / 16 |

## What limits each number

- **Offers per run** are set by how many card choices a run's shape holds, and then by the route. On the board games (Her Mark, Mothlight, The Last Train) the calendar fixes the fights; only the days off move (a shop visit adds 3 to 6 cards, a rest or study none). On the map games the run policy chooses: The King Below's greedy player visits the trader 4 times a run, a quarter of its offers, and its hard fights move with how it is played (1.0 a run on the trunk, 0.1 on the played map, 0.4 when revived at full); Everybody Back In's player spends 2 to 4 of its 12 stops resting or reading and takes few of the 3 hard rooms (0.6 a run on the trunk, 0.1 on the played map). A player who skips the shop, or takes every hard room, moves offers by a few cards a run and the shares below by a few points; it cannot close the gaps between games, which are factors of two and more.
- **Distinct seen, share of the pool, and the chance a card is offered** follow from offers per rarity and the rarity's pool alone: the draw is even, so N offers from P cards show P(1-(1-1/P)^N) cards (measured within 0.5 everywhere but where a fixed slot repeats a few cards). The lever is the ratio of offers to pool, rarity by rarity. The last column of the cross table turns this around: the pool each rarity would need, at the build's own offer count, for a given card's chance to match the reference game's (92% / 62% / 50%).
- **Repeats and two-run overlap** follow from the same ratio. Fixed choices add to them: The King Below's opening choice (Drive Home, Raise the Fold, Temper) is the same in every run, and its Bench always offers Cairn, Drystone Wall and Hone (the lane: Cairn, Drystone Wall, Lampstone), so the opening's three are offered in every run and the Bench's three top its most-offered list.
- **Starter cards.** On the trunk and the played checkout, 6 of The King Below's 11 commons are the starter deck's own cards (Pick, Mattock, Chisel, Brace, Drystone Wall, Lampstone), drawn like any common; its tables show the commons with and without them. Every other build gives its starter cards their own rarity, which no reward draws (the lane's Bench still offers two of them; they are left out of its pool rows).
- **One act.** Everybody Back In is one act, so its by-the-end-of-Act-1 columns are the whole run, and its only boss pays nothing: 27 card offers a run against 46 to 110 in the three-act games.
- **The help that makes runs whole.** Revives and fights closed at turn 60 are counted in each build's line. Against the unhelped player, Act 1's offers match within 0.3 cards in every build checked. How hurt the player is moves one thing, on the board games: a day off goes to the shop when healthy and to rest when hurt. Revived at full health instead of 30%, The Last Train's player visits the shop 3.2 times a run instead of 2.1, which adds 5.5 cards offered and 0.8 distinct (82% of the pool seen becomes 85%); Her Mark's visits it 4.0 times instead of 3.6 (+1.9 cards, +0.7 distinct, on 100 seeds); on Mothlight and the map games the same change moves cards offered and distinct by less than 0.2. So a strong player, who is rarely hurt, sees a few more shop cards than these tables show (Her Mark's unhelped survivors: 1 to 3 more an act in Acts 2 and 3); the shares of the pool move by a few points at most. The run policy is the expert's; a human's route is not measured.
- **Sampling.** 300 runs put a rarity's mean chance within about 1 point and one card's chance within about 3 points (one standard error). The two Her Mark builds differ by their content, not by noise: on the same seeds the played checkout shows the trunk's very offers on 3 of 50.

## How the numbers were taken

- **Builds.** A build is a checkout and a game. Her Mark, The King Below, Everybody Back In and The Last Train are measured on the trunk; The King Below, Everybody Back In, Mothlight and Her Mark on the checkout the owner has been playing; Mothlight's widened pool on `yard-moth-pool`; The King Below's pool stage on `yard-trunk-lanes/gameplay`, whose pool (36 / 39 / 21) differs from the trunk's. The Last Train's tuning lane has the trunk's pool and economy to the byte (same hashes), so it is not measured again. Only Skating has no mechanic yet and is left out.
- **Runs.** 300 whole runs per build on Hard, on the sim's dev seeds 0 to 299 (the same seeds for every build). Regular: 300 runs for every build but Her Mark (100 on the trunk, none on the played checkout), shown as the last line of each build. Regular changes little: the map games move by less than 0.3 cards a run; the board games make fewer hard fights (The Last Train none, 44.5 cards a run against 49.5; Mothlight 2 a run instead of 3), and Her Mark's rares fall from 63% to 56%.
- **Player.** The ladder's greedy rung (`--bot greedy`): it fights one card at a time by the leaf, and picks its route, days off, shops and cards by the sim's run policy, the one the expert plays by. It is the cheapest player that picks routes by their worth.
- **Going the whole length.** The greedy player alone dies in Act 1 in most games. So in a fight the player holds a million extra health (and maximum, so a heal stops where its own maximum stops it); out of the fight its own health comes back, and a player whose own health fell to 0 comes back at 30% of its maximum (a revive, counted). A fight still going at turn 60 is closed as won by the engine's own close (counted). Every run counted reaches the last act's boss, whose close pays nothing.
- **What the help changes.** Against the same player with no help (`seen.ts compare`), over the runs that reach each act's boss: in Act 1 the cards offered before the boss differ by at most 0.3 (of 17 to 33) in every build checked (all but the played Her Mark), and the distinct cards by at most 0.3. The one route difference there: The King Below's helped player takes a hard fight in 9% to 21% of Act 1s where the unhelped one never does. The unhelped player rarely gets further. Where enough do, Mothlight's Act 2 matches (213 runs); Her Mark's few survivors (67 runs reach Act 2's boss, 15 Act 3's) spend more of their days off at the shop and see 1 to 3 more cards an act, 0.7 to 1.7 more different ones. Reviving at full health instead of 30% shows the same thing on every build (`results/floorcheck.json`, below under What limits each number): a healthier player shops more on the board games' days off, and nothing else moves.
- **An offer** is a card shown to be taken or bought: every card of a card choice (fight, hard fight, boss, the run's opening choice, a prize stop such as the Bench) and every card stocked on a shop visit (a visit's stock once), taken or not. No card is gained any other way in any build (0 a run). The engine draws each card from the whole pool: a card taken stays in the pool, and a pick changes later offers only through the route its deck leads to.
- **Proof of the tool**, The King Below on the trunk, against a hand count from its map and reward rules. Each act's map is 6 rows of 3 and the boss; rows 0 and 3 are fixed fights, row 5 is the rest, rows 1, 2 and 4 are the player's choice. Measured per run: 8.01 fights = 3 acts x 2 fixed + 2.01 chosen, 3 cards each = 24.0 cards, split 14.5 / 8.4 / 1.2 where the 60 / 35 / 5 odds give 14.4 / 8.4 / 1.2. Hard fights 1.02 x 3 = 3.1 cards, split 1.2 / 1.5 / 0.4 against 1.2 / 1.4 / 0.5 at 40 / 45 / 15. Bosses: Acts 1 and 2 pay 3 rares each (6.0), Act 3's pays nothing. The opening choice is the same 3 named cards every run (1 uncommon, 2 rares). The trader: 4.05 visits x 3 = 12.2 cards (measured 12.2). The Bench: 0.88 visits x its 3 named cards (Cairn, Drystone Wall, Hone). Stops taken: 21.0 a run = 3 x (6 rows + boss). The Last Train checks the same way: 9 fights x 3 = 27 cards (16.1 / 9.6 / 1.3 against 16.2 / 9.5 / 1.4), 2 hard fights x 3, 2 bosses x 3 rares, 2.11 shop visits x 5.
- **A second check.** Drawn uniformly, N offers of a rarity from its P cards show P(1-(1-1/P)^N) different cards on average. Every build's measured distinct count is within 0.5 of that (`results/formula.json`), except where a fixed slot keeps showing the same few cards: Her Mark's uncommons (0.9 fewer; an elite's choice always starts with one of the five powers) and the lane's King Below uncommons (0.6 fewer; Cairn at every Bench). So once a build's offers per rarity are known, its pool size fixes the rest.

## Files

- Tool: `seen.ts` (`play`, `sum`, `compare`), with `batch.sh`, `tables.ts`, `formula.py`, `floorcheck.py`, `same.py`, `rules.ts` beside it.
- Per build and difficulty: `results/<build>.<difficulty>.f<floor>.runs.jsonl` (one line per run: every offer with its act and source, the route, how it ended) and `results/<build>.<difficulty>.f0.3.json` (the summary, with every card's share of runs).
- `results/ours.json`: every build's numbers in one file. `results/rules.json`: each build's reward rules as its content states them. `results/formula.json`, `results/floorcheck.json`: the two checks.
