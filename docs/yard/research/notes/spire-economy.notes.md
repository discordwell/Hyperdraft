# spire-economy research notes

Started 2026-12-02. Topic: numbers and pacing of reference deckbuilders.

## StS1 economy (wiki.gg, fetched 2026-12-02)
- https://slaythespire.wiki.gg/wiki/Cards : rarity normal 3/37/60 (R/U/C), elite 10/40/50, shop 9/37/54. Rare offset starts at -5%, +1% per common rolled, resets to -5 on rare. Starting decks: IC 5S/4D/Bash (10), Silent 5S/5D/Neutralize/Survivor (12), Defect 4S/4D/Zap/Dualcast (10), Watcher 4S/4D/Eruption/Vigilance (10).
- https://slaythespire.wiki.gg/wiki/Mechanics : 3 acts x 17 floors; energy 3; draw 5; hand max 10; chests small/med/large 50/33/17%; chest gold small 23-27 (Gold page says 23-28), med 45-55, large 68-82/83.
- https://slaythespire.wiki.gg/wiki/Shop : 5 colored cards (2A/2S/1P), one 50% off; 2 colorless (U,R) +20%. Common 45-55, Uncommon 68-83, Rare 135-165. Relics: shop/common 143-158, uncommon 238-263, rare 285-315. Potions 48-53/71-79/95-105. Removal 75 +25 per use. A16 +10%.
- https://slaythespire.wiki.gg/wiki/Gold : start 99 gold; normal 10-20; elite 25-35; boss 95-105 (71-79 A13). Neow 100 gold option.
- Map Locations https://slaythespire.wiki.gg/wiki/Map_Locations : rest heals 30% max HP rounded down; rest before boss always; treasure at halfway of acts 1-3; easy monster pool first 3 fights act1, first 2 acts 2/3; act 1/2 boss: 95-105 gold + 3 rares; shop 5 class cards, 2 colorless, 3 relics, 3 potions, 1 removal.
- Map room-type percentages: wiki gives none. kosgames guide (fan): elite 8% -> 16% at A1+, monster 53% -> 45%; floor 1 monsters, floor 9 treasure, floor 15 rest; elites/rest not below floor 6; no rest on 14. Could not find text source for shop/rest/event %.
- Bazzaz & Cooper FDG'25 https://arxiv.org/html/2504.03918v1 : ? room first odds monster 10%, treasure 2%, shop 3%, (elite 20% under deadly events?), event 65%; boss floors 16/33/50; dataset 77M runs; sampled 20k Ironclad runs.

## GDC 2019 talk transcript (YouTube 7rqfbvnO_H0, fetched via youtube-transcript-api)
- Balance = "every card should have its place ... reasonable to take a certain percentage of the time"; not equal power. Build-arounds vs staples.
- Avoid "warping" content: too powerful AND too easy to set up. OP is OK if rare and hard to assemble (Corruption + Dead Branch example).
- Metric server: on death/victory, anonymous run data: enemies, cards, relics, events, choices, run time.
- Madness confound: in winning decks disproportionately because obtained from a late act-3 event before boss. 
- Super-playtesters skew blind averages; individual testers played thousands of runs.
- Balanced primarily around base difficulty; slice metrics by Ascension level.
- Grindy optimal strategies (farmable healing) nuked hardest; big-number moments encouraged.
- Intent system: ~10 versions; random move sets felt too random; needed to know how much block to play.
- Started with 20-30 cards and basic enemies; designed in tandem.
- NO numeric pick-rate / win-rate bands given in the talk.
- Game Developer 2018 https://www.gamedeveloper.com/design/how-i-slay-the-spire-i-s-devs-use-data-to-balance-their-roguelike-deck-builder : two key metrics: pick rate when offered (too low -> "basically not a card in our game"), rate in winning decks (too high -> OP); also avg damage taken per enemy; Dual Wield changes; Awakened One tuned by data; 3 graphs -> 90+.

## Win rates / run length
- Fox Row 2022 https://foxrow.com/slay-the-spire-first-run-winrate : 18,209,495-run subset of Mega Crit's 77M dump (post-Watcher). First run (player_experience=0): 9.6% (10,426 W / 109,066 L); by build 6.0% vs 9.8%. A0 all chars 9.3%, A0 Ironclad 10.7%.
- Fox Row 2020 https://foxrow.com/slay-the-spire-statistical-analysis : 18M runs, 1.6M wins, 9% overall. Avg win 64 min, avg loss 23 min. Ironclad wins 58:32, Silent 1:09:11, Defect 1:06:44, Watcher 1:07:36. Runs 60-80 min highest winrate A1-A20. Heart kills ~50% of runs reaching it.
- Steam global achievements https://steamcommunity.com/stats/646570/achievements : Ruby (beat w/ Ironclad) 56.0%, Emerald 50.4%, Sapphire 44.0%, Amethyst 26.0%; Ascend 20 7.4%; Shrug It Off (win w/1HP) 58.9%.
- vegasera 2020: Ironclad sample implied ~7.5% win (baseline 92.5% losses).

## Cards / numbers
- Ironclad page https://slaythespire.wiki.gg/wiki/Ironclad : 80 HP (75 A14), Burning Blood heal 6 after combat; 20C/36U/16R = 72 cards.
- Ironclad_Cards: commons list with damage numbers (see brief).
- Costs from sts_lightspeed reimplementation include/constants/Cards.h (gamerpuppy): default 1; Bash/Carnage/Clothesline/Heavy Blade/Perfected/Uppercut/Sever Soul/Searing Blow 2; Bludgeon 3; Anger/Clash/Flex/Warcry 0.
- Monster HP from sts_lightspeed include/constants/MonsterIds.h monsterHpRange (base, asc): Jaw Worm 40-44; Cultist 48-54; Louse 10-17; Nob 82-86; Lagavulin 109-111; Sentry 38-42 x3; Slime Boss 140; Guardian 240; Hexaghost 250; Chosen 95-99; Snecko 114-120; Book of Stabbing 160-164; Gremlin Leader 140-148; Champ 420; Collector 282; Automaton 300; Orb Walker 90-96; Darkling 48-56 (x3); Writhing Mass 160; Giant Head 500; Nemesis 185; Reptomancer 180-190; Awakened One 300+300; Time Eater 456; Donu/Deca 250 each; Heart 750.
- Wiki spot checks agree: Gremlin Nob 82-86, Bull Rush 14, Skull Bash 6+2 Vuln; Jaw Worm 40-44, Chomp 11, Thrash 7+5blk, Bellow +3 str +6 blk; Champ 420, Heavy Slash 16, Face Slap 12, Execute 10x2, Anger +6 str at <50%.

## StS2 (Mega Crit, primary)
- Neowsletter May 2026 https://megacrit.com/news/2026-5-22-neowsletter-issue-22/ : 240M runs, 60.5M wins, 25% overall; A0 16% (StS1 9%); A10 ~17% (StS1 A20 3%).

## Monster Train (fandom wiki via MediaWiki API; WebFetch gets 402)
- Pyre https://monster-train.fandom.com/wiki/Pyre : 80 HP start, +30 per major boss, max 140; attack 20 (+10 per boss); damage persists.
- Gold https://monster-train.fandom.com/wiki/Gold : start 50 gold; skip rewards for gold.
- Starter_Deck https://monster-train.fandom.com/wiki/Starter_Deck : C0 = champion + 5 primary starters + 5 allied starters + 4 Train Stewards = 15; C1 16 (adds random commons/uncommon); C17-25 = 22.
- Battle https://monster-train.fandom.com/wiki/Battle : 8 battles per run; 5 minor bosses; major boss at battles 3, 6, 8. Draw 5, hand max 10. Guaranteed banner unit draw.
- Ember https://monster-train.fandom.com/wiki/Ember : 3 base ember.
- Rings https://monster-train.fandom.com/wiki/Rings : 9 rings; after ring 1 two branching paths per ring; battle rewards coins + two selections of 3 cards (one per clan).
- Merchants https://monster-train.fandom.com/wiki/Merchants : 3 items each; reroll 50; removal 50,75,100,150,200,250 cap; common upgrades 20 gold; rare 80-95 (steel) / 80-100 (magic); artifacts 160-220 [verify].
- Covenant_Ranks https://monster-train.fandom.com/wiki/Covenant_Ranks : 25 ranks; C1 adds random cards + boss HP; etc.
- Monster Train dev (Mark Cooke) Film Stories 2020-04-20 https://filmstories.co.uk/gaming/monster-train-literally-a-train-full-of-monsters/ : dashboards of card pick rates, win rates by clan combination, median player health lost per battle; "noticing a card is never picked, or a battle is way too easy or hard".

## Griftlands (fandom via API)
- Cards https://griftlands.fandom.com/wiki/Cards : start with pre-built 10-card deck; TWO decks (battle + negotiation), each its own pool; deck limit 50.
- Negotiation https://griftlands.fandom.com/wiki/Negotiation : draw 5, 3 action points; Resolve = negotiation HP, carries over between negotiations; restored by sleeping, winning battles, drinking at bar.
- Sal: battle deck 1 Daggers, 4 Feint, 3 Stab, 2 Elbow Strike, 1 Fight Dirty (11 listed incl. daggers); negotiation 1 Instincts, 3 Deflection, 3 Fast Talk, 2 Threaten, 1 Quick Thinking.
- Quests https://griftlands.fandom.com/wiki/Quests : each day = series of quests; difficulty 1-5 stars + focus (combat/negotiation/both) shown; Sal often chooses 1 of 3 quest givers; rewards shills by difficulty + one extra: bonus shills, upgrade card, remove card, restore 20 health or 10 resolve, item, or choice of 3 grafts; nothing if quest failed. Sal campaign 6 days.
- Prestige https://griftlands.fandom.com/wiki/Prestige : level 0 lets you restart the day once on death.

## More StS1 rules
- Card Rewards (fandom via API) https://slay-the-spire.fandom.com/wiki/Card_Rewards : choose 1 of 3, skip allowed; cards in a reward never identical; offset -5% start, +1% per common, max +40%; boss rewards all rare; upgraded C/U in rewards: Act1 0%, Act2 25%, Act3 50% (A12: 12.5/25). Singing Bowl: +2 max HP instead of card. Prayer Wheel extra reward.
- Potion https://slaythespire.wiki.gg/wiki/Potion : 40% base drop, -10 on drop / +10 on miss, resets each act; 3 slots (2 at A11).
- Ascension (fandom API) https://slay-the-spire.fandom.com/wiki/Ascension : A1 ~60% more elites; A5 heal 75% of missing HP after boss instead of 100% (=> A0 boss heal is full); A6 start -10% HP; A10 curse; A13 boss gold -25%; A14 -5/-4 max HP; A16 shop +10%; A20 double boss. Writhing Mass strong hit 32 (patch 56).
- Map room chances, sts_lightspeed src/game/Map.cpp: SHOP 0.05, REST 0.12, TREASURE 0, EVENT 0.22, ELITE 0.08 (A1: x1.6 = 0.128); rest = MONSTER. Fixed rows: row 0 monster, row 8 treasure, row 14 (floor 15) rest. Counts are fractions of all map nodes.
- Silent https://slaythespire.wiki.gg/wiki/The_Silent : 70 HP (66 A14); Ring of the Snake; 19C/33U/19R = 71.
- Time Eater 456 HP; Reverberate 7x3; Head Slam 26; Haste heals to 50% once. Orb Walker 90-96; Laser 10 + 2 Burns; Claw 15; +3 Str/turn.
- gamerofpassion (StS2 Spire Codex 1.15M runs) https://gamerofpassion.com/slay-the-spire-2-card-win-rates/ : skip ~5% after first fight -> 16-22% by 6th Act 1 reward; card win delta measured vs same-rarity average at same char/asc/version/floor; most C/U +2..+6%; noise ~±1% commons, ±3% rares. Third-party.
- Relics (fandom API) https://slay-the-spire.fandom.com/wiki/Relics : rarity odds 3:2:1 (50/33/17); chests 49/42/9; my row count: 36C, 36U, 34R, 30 boss, 20 shop, 18 event, 4 starter (~178).
- Kwan's Qualms 2025-02-19 https://www.kwansqualms.com/qualms/2025/2/19/sts : one player's A0-A20 climb, 253 h; winning decks avg 24-25 cards (~30 early, low 20s late, 20 at A20); upgraded share ~50% Ironclad, 35-40% others; relics 20-21 avg, 15-18 late; win times IC 59m, Silent 60m, Watcher 65m, Defect 81m.
- Map Locations: Act 3 and 4 bosses give no rewards; Act 1/2 bosses 95-105 gold + 3 rares.
- Monster Train run length: only anecdotes (30-90 min); not citing.
- Not found: any numeric pick/win-rate band from Mega Crit; per-encounter damage-taken averages; StS1 skip rates.

## Status
- Research done 2026-12-02; next: write brief at docs/yard/research/spire-economy.md

- Brief written 2026-12-02 (~2,500 words excluding URLs). Done.
