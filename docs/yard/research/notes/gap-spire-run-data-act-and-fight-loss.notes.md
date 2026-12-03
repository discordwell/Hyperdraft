# gap-spire-run-data-act-and-fight-loss notes

Started 2026-12-02. Question: from StS public run logs (2018-2020 dump), for A0 and first runs:
share of deaths per act; HP lost and turns per normal / elite / boss fight. Also check
spire-economy's simulated card-offer rates if the data allows.

Read first: BRIEF.md, spire-economy.md (+notes), leads-and-narrative.md, auto-balance.md.
- spire-economy targets: survival 80/57/55% per act; HP-loss bands 0-8% normal, 15-25% elite, 25-40% boss (own judgment).
- leads-and-narrative: 63% equal per act.
- auto-balance flag: non-boss death hazard >5% for P4; p90 HP loss >40% max HP.
- Fox Row already cited: 18.2M-run subset, first-run 9.6%, A0 all 9.3%, avg win 64 min / loss 23 min.

## Progress
- 2026-12-02: No published analysis found with deaths-by-act or per-fight HP loss for StS1 (searches: spirelogs, reddit dump thread, fox row). Decided to compute from the dump itself.
- Dump on archive.org: https://archive.org/details/slay-the-data.-7z (SlayTheData.7z, 29,074,129,887 bytes, uploaded 2020-11-15). 7z solid, one block, LZMA2:27, 44,822 JSON files, 370.6 GB unpacked, 68.7M runs by filename counts. Months: 2018-10..2019-07 and 2020-07..2020-09 (no 2019-08..2020-06). Smaller than the 77M Reddit post claims (torrent "doesn't have all the data").
- Range requests work (206). LZMA2 stream has dictionary resets mid-stream (multithreaded blocks); found one at packed offset 24,405,199,484 decoding to 2020-07-09 runs. Each file = JSON array of {"event": {...}}.
- Run fields seen: floor_reached, victory, killed_by, ascension_level, player_experience (seconds played, 0=first run per Fox Row), damage_taken [{damage, enemies, floor, turns}], path_per_floor (M/?/$/R/E/T/B, null at 17/34/51), current_hp_per_floor, max_hp_per_floor, card_choices, build_version, is_daily, is_endless, chose_seed, is_trial, is_beta, is_prod, playtime, neow_bonus.
- Fox Row first-run page (2022-11-26): filters beta, endless, daily, chosen-seed; player_experience=0; builds 2020-01-27 6.0% (2,069/32,357), 2020-07-30 9.8% (8,357/76,709). A0 all chars 9.3%, A0 Ironclad 10.7%.
- Fox Row analysis (2020-12-14): "Fatal%" per encounter, all ascensions mixed, per char: Heart ~51%, Automaton 35.9% (IC), Collector 31.8% (IC), Awakened One 29.9%(IC) ... Lagavulin Event ~18-19%, Gremlin Nob 12.3% (Watcher list). No per-act or per-fight HP numbers. Floor-win-prob chart is an image.
- Decompiled source (github.com/Li-Binghui/MySlayTheSpire, post-Watcher): MetricData.addEncounterData records floor, enemies=lastCombatMetricKey, damage=GameActionManager.damageReceivedThisCombat, turns=GameActionManager.turn (reset to 1 at combat start). AbstractPlayer.damage adds damageAmount after block/powers/relics to damageReceivedThisCombat before clamping HP to 0 (includes HP_LOSS self-damage; overkill counts; in-combat healing not netted). Metrics.java: player_experience = Settings.totalPlayTime; killed_by = lastCombatMetricKey on death; victory = !death.
- Data check: fatal fight IS in damage_taken (last entry floor == floor_reached for 21,220 of 21,278 deaths in a 26.8k-run test slice). Some runs store numbers as floats (1.0) - normalize. ~8.6% of runs end at floor 0 (abandoned at Neow) - exclude. Act floors: 1-17 (boss 16), 18-34 (boss 33), 35-51 (boss 50), 52-56 Act 4.
- Test slice (26.8k runs, 2020-07-06..10, build 2020-01-27): A0 win 10.0% excl floor-0 (9.4% incl; Fox Row 9.3%). A0 death rate given entry: Act1 30%, Act2 59%, Act3 55%. Death share 35/46/17/2 (Act 4). Card rarity offered in hallway rewards 60.8/36.6/2.6, elite 49.8/40.0/10.2 - matches wiki odds.
- Cleared-Act-3 A0 runs: 24 card rewards floors 1-50 (spire-economy estimated ~28), 72 cards offered (est. 84), 24 combats, 3.9 elites (1.5/1.3/1.1 per act), hallway fights ~5.8/act.
- Rarity map from sts_lightspeed Cards.h (cardStringIds x cardRarities).
- 18:05 launched 4 parallel range downloads: s1 Jul-2020 (from 24,405,199,484, 450MB), s2 Aug-2020 (26.83e9, 450MB), s3 Sep-2020 (28.49e9, 450MB), s0 Mar-2019 (16.2e9, 300MB). Scripts in scratchpad gapsts/scripts (extract.py, analyze.py, chain.py).
- Exordium/TheCity/TheBeyond.initializeBoss (decompiled): non-daily runs force unseen bosses first in order Guardian>Hexaghost>Slime; Champ>Automaton>Collector; Awakened One>Donu&Deca>Time Eater. So a first run always meets Guardian, Champ, Awakened One.
- PRELIM s1 partial (719k runs, 631k kept, build 2020-01-27, 2020-07-09..~07-14). A0 298,357 runs: win 10.0%, clear A1/A2/A3 68.8/27.9/12.2%; death|entered 29.7/58.6/55.8 (Act4 68.6); death share 34.0/45.7/17.7/2.6.
  First runs (xp=0) 6,801 (99.7% Ironclad): win 8.4; clear 62.9/23.0/8.4; death|entered 36.6/63.0/63.1; share 40.4/43.6/16.0.
  Per fight A0 | first: A1 normal hazard 1.39|0.76, median loss 2.5|7.5% maxHP, zero-dmg 39.6|16.0, turns 3|3; easy pool med 0|6.3 zero 52|18; A1 elite 7.2|7.0 haz, 25.8|35.2%, turns 5|6; A1 boss 15.6|27.1 haz, 37.5|61.2%, 9|10 turns. A2 normal 4.5|5.1, 14.4|19.5%, 4|5 turns; A2 elite 17.5|19.5, 28.6|35.8%; A2 boss 32.8|36.4, 47.1|53.8%. A3 normal 3.4|3.6, 12.5|17.5%; A3 elite 13.1|16.1, 22.4|30.0%; A3 boss 35.5|42.6, 55|70%.
  Per-act total damage for clearers (median % maxHP): A0 101/150/156; first 152/185/199. 3 rest sites/act.
  Cleared A0 runs: 24.2 rewards, 71 offered, 4.8 skips; skip rate by act A0 10.5/16.7/25.1, first 3.4/9.2/17.4, 100h+ 21.6/29.8/37.3. Offer rarity hallway 60.8/36.6/2.6, elite 49.7/40.0/10.3, boss 100% rare. Cleared runs see ~38C/25U/8.5R (test slice); all A0 runs avg 21.7C/13.8U/4.1R. Cleared runs rest 3.1x, smith 5.2x.
  Experience bands A0: Act1 hazard ~29-31% in every band; Act2 64(<5h)/59/59/50(100h+); confounded by char mix (Watcher new in 2020).
  A20: Act1 death 51%, win 4.7%.
- s0 (Mar 2019, build 2019-01-23, 697k runs, 593k kept): A0 192,814: win 9.0; death|entered 29.0/60.7/55.4; share 32.8/47.4/16.7/3.1. First 3,240: 37.1/65.2/64.5, win 7.6. Per-fight numbers within ~1-2 pts of 2020. => stable across 16 months and the Watcher patch.
- s2 (Aug 2020, build 2020-07-30, 1.02M runs, 880k kept): A0 331,655: win 9.96; 30.1/57.9/54.3; share 34.6/44.9/17.4/3.1. First 5,203: win 9.44 (Fox Row 9.8 for this build); 39.1/62.5/57.3.
- First-run win for build 2020-01-27 in July 2020 slice = 8.35% incl floor-0 (572/6,850) vs Fox Row 6.0% for same build (34k runs). Not reconciled; Fox Row's 2020-01-27 runs may span a different window.
- s1 complete: 1,045,385 runs (Jul 2020). s3 (Sep 2020) still downloading at 18:15.
- CORRECTION 18:20: DeathScreen.submitDefeatMetrics (decompiled) records the open fight and Metrics sets killed_by whenever monsters are present, so a run abandoned mid-fight also carries killed_by. In Aug-2020 A0, 15.7% of killed_by runs ended with HP > 0 (13,965 of 88,755), and in 12,021 of those the "fatal" fight's damage was below HP entering. Reclassified: death = killed_by and final HP 0; killed_by with HP > 0 = mid-fight abandon (censored; its last fight excluded from fight stats). Earlier PRELIM numbers above overstate deaths, mostly in Act 1 (A0 test slice Act 1: 30.2% -> 21.3% given entry, 23.8% excluding abandons; mid-fight abandons = 12.8% of A0 runs, mostly Act 1). Rerunning all.
- FINAL (after death fix). Samples: 2020 = s1 (2020-07-09..15, 1,045,385 runs) + s2 (2020-08-17..22, 1,019,898) -> 1,794,841 kept; builds 2020-01-27 (920,734) and 2020-07-30 (865,095). 2019 = s0 (2019-03-15..18, 697,253 -> 593,318 kept, build 2019-01-23). s3 abandoned (slow download, not needed).
  2020 A0 749,476: win 9.99; deaths 554,219; mid-fight abandons 100,265 (13.4%); death|entered (excl abandons) 23.4/56.3/54.1 (Act4 67.0); raw given-entered 20.8/52.9/52.7; death share 28.1/48.7/19.9/3.3; clear 68.5/28.0/12.5% of runs.
  2020 first 13,879 (13,831 Ironclad): win 8.69; 36.2/62.6/61.0 excl; share 40.5/43.7/15.8; clear 61.6/22.5/8.7.
  2019 A0: 22.9/58.8/54.3, share 27.3/50.5/18.7/3.6; first (3,240): 34.9/64.9/64.2.
  Builds 2020-01-27 vs 2020-07-30 A0: 23.5/56.9/54.8 vs 23.2/55.6/53.2.
  Bands A0 (excl): <5h 24.9/63.7/59.8 (win 9.5); 5-20h 22.5/58.4/58.1; 20-100h 23.9/56.3/55.3; 100h+ 20.9/46.1/41.7 (win 13.2). A20: 40.5/63.0/53.6, win 4.6. Watcher A0 28.7/56.3/58.8 win 6.7.
  Fights 2020 A0 | first (hazard %, median HP lost % max, p90, zero-dmg %, turns median/mean):
   A1 normal 0.54|0.50, 2.5|7.5, 16.0|20.0, 40.2|16.2, 3/3.27|3/3.65 (easy pool haz 0.04, med 0, zero 52; hard 1.1, 6.3, zero 26)
   A1 elite 5.2|6.6, 25.6|35.0, 52.9|61.3, 11.7|1.8, 5/5.77|6/6.41
   A1 boss 14.0|27.6, 37.3|60.0, 70.7|87.1, 6.7|0.3, 9/9.39|10/10.75
   A2 normal 3.9|4.7, 14.3|18.9, 37.5|43.2, 15.8|7.8, 4/4.66|5/4.93 (easy haz 0.52 at hp_in 100%, hard 6.2 at hp_in 65%, same HP loss 13.9 vs 14.6)
   A2 elite 16.3|19.4, 28.4|34.8, 60|67.5, 7.9|3.6, 5/5.14|5/5.43
   A2 boss 31.4|36.5, 46.3|53.8, 87.5|92.4, 4.6|2.6, 9/8.85|10/10.14
   A3 normal 3.1|3.4, 12.4|17.3, 41.3|47.5, 22.4|12.5, 4/4.35|4/4.49
   A3 elite 12.4|16.0, 21.7|29.6, 64.9|73.9, 18.0|9.6, 6/5.88|6/5.95
   A3 boss 34.8|40.3, 54.3|68.8, 98.9|116.7, 4.8|2.1, 8/8.99|10/10.59
   ?-room fights A1/A2/A3 hazard 5.2/9.1/6.4.
  100h+ A0: normal haz 0.41/2.94/2.21, elite 4.4/12.1/8.5, boss 12.7/24.1/25.4; median loss normal 1.4/12.4/9.3, boss 32.9/40.3/46.3; zero normal 43.9/19.4/27.4.
  HP entering bosses median 76/78/90% (A0).
  Per-act total damage, act clearers, median % max HP: A0 101/148/153; first 150/184/197; 100h+ 91/131/130. 3 rest sites per act; cleared runs rest 3.1x, smith 5.2x per run.
  Encounters A0 hazard: A1 bosses Guardian 15.5, Hexaghost 14.7, Slime 11.7; A1 elites Nob 7.3, Laga 4.8, Sentries 3.6; A2 bosses Automaton 33.4, Collector 31.8, Champ 29.2; A2 elites G.Leader 18.3, Slavers 17.6, Book 12.9; A3 bosses Awakened 40.4, Time Eater 37.3, Donu&Deca 26.6; A3 elites 10.6-13.5; Heart 64.0. First run Guardian 27.8% haz, 60% median loss.
  Card rewards, A0 runs that beat Act 3 boss (n 93,400): 24.1 rewards fl 1-50, 70.8 offered, 37.6 C / 24.8 U / 8.4 R, 5.1 skips, 24.2 fights, 3.8 elites. All A0 runs avg 21.6 C/13.8 U/4.1 R. First-run clearers 24.7 / 72.8. Rarity hallway 60.8/36.6/2.6, elite 49.7/40.0/10.3, boss 100 R.
  Skip by act A0 11.5/18.0/26.6; first 3.9/10.1/19.3; <5h 5.4/10.4/19.0; 100h+ 21.2/29.6/37.2; A20 19.3/34.2/43.8.
  Playtime A0 win median 62.8 min (mean 75.3); death 28.5; first-run win 85.4, death 37.0.
  25%-scaled StS shapes: A0 81/55/56 (visits per 4 runs A2 3.25, A3 1.77; death share 25/49/26); first 75/57/58 (3.01, 1.72; 33/43/24); 100h+ 79/54/58; 2019 A0 82/54/57; 2019 first 77/57/57.
  YARD 6 normal/2 elite/1 boss per act at those targets (first-run ratios): A1 0.3/4.0/16.9; A2 2.4/9.9/18.6; A3 1.9/8.7/21.9. (A0 ratios: A1 0.4/3.8/10.2; A2 2.5/10.6/20.4; A3 2.1/8.4/23.6.)
- Next: write brief.
- Hazard budget recomputed at exactly 80/57/55 with 6 normal/2 elite/1 boss: first-run ratios A1 0.24/3.2/13.4, A2 2.4/9.9/18.7, A3 2.0/9.5/24.0; A0 ratios A1 0.4/4.1/10.9, A2 2.4/9.9/19.1, A3 2.2/8.7/24.5.
- Brief written 2026-12-02: docs/yard/research/gap-spire-run-data-act-and-fight-loss.md (~2,450 words excl. table separators). Scripts lived in scratchpad gapsts/scripts (chain.py, extract.py, analyze.py, report.py, budget.py); not kept in repo. Done.
