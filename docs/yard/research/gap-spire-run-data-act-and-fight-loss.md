# Where Spire runs end and what a fight costs

Research brief for HYPERDRAFT YARD, 2026-12-02. spire-economy's per-act survival targets and per-encounter HP bands were its own judgment, and leads-and-narrative assumed 63% survival in every act. Nobody has published Slay the Spire 1's act deaths or per-fight HP loss, so I counted them from Mega Crit's run dump. Tags: **[S]** read at the URL given; **[D]** counted by me from the dump, which is primary data (method in F0); **[I]** inferred; **[J]** my judgment. Notes: `notes/gap-spire-run-data-act-and-fight-loss.notes.md`.

## Findings

### F0. Source and method

- [S] The Internet Archive holds the dump as one 29.1 GB 7z file, uploaded 2020-11-15 (https://archive.org/details/slay-the-data.-7z). Its 44,822 JSON files hold 68.7 million runs by their names, from October 2018 to July 2019 and July to September 2020. Fox Row puts the full release at 77 million (https://foxrow.com/slay-the-spire-first-run-winrate), so this copy is partial.
- [D] I decoded three contiguous slices through HTTP range requests, each started where the compressed stream restarts: 15–18 March 2019 (build 2019-01-23), 9–15 July 2020 (build 2020-01-27) and 17–22 August 2020 (build 2020-07-30). They hold 2.76 million runs.
- [D] Filters follow Fox Row and Bazzaz & Cooper (https://arxiv.org/html/2504.03918v1): no daily, endless, chosen-seed, beta or trial runs, and, my addition, no runs that ended on floor 0. A first run is `player_experience = 0`, Fox Row's definition. Kept: 1,794,841 runs from 2020 (749,476 at Ascension 0, 13,879 first runs) and 593,318 from 2019 (192,814 and 3,240).
- [S] Field meanings come from decompiled game code (https://github.com/Li-Binghui/MySlayTheSpire: `MetricData.java`, `AbstractPlayer.java`, `Metrics.java`, `DeathScreen.java`). Each fight logs floor, encounter, `damage` and `turns`. `damage` is HP lost to unblocked damage and self-damage, with in-fight healing not subtracted and overkill included. `turns` counts player turns. The fatal fight is logged too.
- [S] `Metrics.java` writes `killed_by` whenever a run ends in defeat in a room that has monsters, and abandoning mid-run opens the same death screen (`ConfirmPopup.java`), so it also marks runs abandoned mid-fight. [D] About 15% of 2020 A0 runs carrying it ended above 0 HP. I count a death only at 0 HP and treat the rest (13.4% of A0 runs, mostly in Act 1, median play time 8.5 minutes against 28.5 for deaths) as censored. The act rates also censor the 2.7% of A0 runs abandoned outside a fight: every abandoned run leaves the denominator of the act it stopped in. Censoring only the mid-fight abandons would lower each act rate by at most 0.5 points.
- [D] Fight type comes from the room path: normal, elite, boss, or a fight in an unknown room. Act 1 is floors 1–17 (boss on 16), Act 2 18–34, Act 3 35–51. Death hazard is the share of started fights that ended the run. HP lost is a share of max HP over survived fights.
- [D] The A0 numbers agree with published ones: a 10.0% A0 win rate in 2020, against Fox Row's 9.3% (whose listed filters do not drop floor-0 runs) and Mega Crit's 9% (spire-economy §8). First runs agree less well. On build 2020-07-30 they win 11.0% (467 of 4,264, floor-0 runs kept), against Fox Row's 9.8%. The August slice's first runs win 9.4%, but that figure mixes in 926 first runs still on build 2020-01-27, which win 1.7%.
- [D] At A0 the two 2020 builds and the 2019 slice agree on every act rate within 3.2 points. First runs vary more: by build the 2020 rates run 32.8–37.6 / 59.0–64.3 / 56.6–63.5%, and the August slice's Act 3 rate is 57.0% against 63.3% in July and 64.2% in 2019.

### F1. Deaths by act

Table 1 [D]. The first three columns give the death rate among runs that entered the act, with abandoned runs censored (F0).

| Group | Runs | Act 1 | Act 2 | Act 3 | Share of deaths, Acts 1/2/3/4 | Beat Act 3 boss |
|---|---|---|---|---|---|---|
| A0, 2020 | 749,476 | 23.4% | 56.3% | 54.1% | 28/49/20/3 | 12.5% |
| A0, 2019 | 192,814 | 22.9% | 58.8% | 54.3% | 27/51/19/4 | 11.7% |
| First run, 2020 | 13,879 | 36.2% | 62.6% | 61.0% | 41/44/16/0 | 8.7% |
| First run, 2019 | 3,240 | 34.9% | 64.9% | 64.2% | 39/46/16/0 | 7.6% |
| A0, under 5 h played | 83,454 | 24.9% | 63.7% | 59.8% | 29/53/18/0 | 9.6% |
| A0, 100 h+ played | 121,663 | 20.9% | 46.1% | 41.7% | 28/44/20/8 | 18.5% |
| A20, 2020 | 124,193 | 40.5% | 63.0% | 53.6% | 48/39/11/2 | n/a |

- [D] Act 2 is where Spire runs end. It takes about half of all A0 deaths, the death rate more than doubles from Act 1 to Act 2, and Act 3 stays at Act 2's level.
- [I] First-timers die in Act 1 more than any other A0 group because of its boss: their Act 1 normal and elite hazards match A0's, and their boss hazard is double (F3).
- [S] A first run meets The Guardian, The Champ and Awakened One, because the game sends unseen bosses first (`initializeBoss` in the same code's `Exordium.java`, `TheCity.java`, `TheBeyond.java`). [D] In the 2020 first runs these bosses are 98.7%, 99.3% and 99.5% of the Act 1, 2 and 3 boss fights.
- [D] Experience moves Acts 2 and 3 far more than Act 1. From under 5 hours played to over 100, the Act 1 rate falls 4 points and the Act 2 and 3 rates 18.

### F2. Spire's shape scaled to a 25% win

[I] For each group I keep the ratio of the Act 2 and Act 3 death rates to the Act 1 rate, then scale all three until 25% of runs clear Act 3.

| Shape taken from | Survival, Acts 1/2/3 | Act visits per 4 runs | Share of deaths, Acts 1/2/3 |
|---|---|---|---|
| A0, 2020 | 81/55/56% | 4 / 3.2 / 1.8 | 25/49/26 |
| First run, 2020 | 75/57/58% | 4 / 3.0 / 1.7 | 33/43/24 |
| A0, 100 h+ | 79/54/58% | 4 / 3.2 / 1.7 | 28/49/24 |
| Flat 63% (leads-and-narrative) | 63/63/63% | 4 / 2.5 / 1.6 | 49/31/20 |

spire-economy's 80% and 57% fall inside the range of the three Spire shapes, and its 55% for Act 3 sits 1.4 points below their 56.4–58.4%. The flat 63% puts half of all deaths in Act 1.

### F3. What a fight costs

Table 2 [D]. Values are A0 / first run, 2020. HP lost is a share of max HP over survived fights. Turns are medians, with means in brackets.

| Fight | Death hazard | Median HP lost | 90th pct HP lost | No damage taken | Turns |
|---|---|---|---|---|---|
| Act 1 normal | 0.5 / 0.5% | 2.5 / 7.5% | 16 / 20% | 40 / 16% | 3 (3.3) / 3 (3.7) |
| Act 1 elite | 5.2 / 6.6% | 26 / 35% | 53 / 61% | 12 / 2% | 5 (5.8) / 6 (6.4) |
| Act 1 boss | 14.0 / 27.6% | 37 / 60% | 71 / 87% | 7 / 0.3% | 9 (9.4) / 10 (10.8) |
| Act 2 normal | 3.9 / 4.7% | 14 / 19% | 38 / 43% | 16 / 8% | 4 (4.7) / 5 (4.9) |
| Act 2 elite | 16.3 / 19.4% | 28 / 35% | 60 / 68% | 8 / 4% | 5 (5.1) / 5 (5.4) |
| Act 2 boss | 31.4 / 36.5% | 46 / 54% | 88 / 92% | 5 / 3% | 9 (8.9) / 10 (10.1) |
| Act 3 normal | 3.1 / 3.4% | 12 / 17% | 41 / 48% | 22 / 13% | 4 (4.4) / 4 (4.5) |
| Act 3 elite | 12.4 / 16.0% | 22 / 30% | 65 / 74% | 18 / 10% | 6 (5.9) / 6 (6.0) |
| Act 3 boss | 34.8 / 40.3% | 54 / 69% | 99 / 117% | 5 / 2% | 8 (9.0) / 10 (10.6) |

- [D] Every cell rests on at least 2,000 first-run fights and 140,000 A0 fights. Unknown-room fights have a 5–9% hazard. The 2019 slice's death hazards are within 3 points at A0 and 5 points for first runs. Its first-run median HP losses differ by up to 6 points (Act 3 boss 63% against 69%).
- [D] Encounters of one type and act sit close: Act 1 bosses 11.7–15.5% hazard, Act 2 bosses 29–33%, Act 2 elites 13–18%. Act 3 bosses spread from 27% (Donu and Deca) to 40% (Awakened One). On a first run The Guardian kills 27.8% and takes a median 60% of max HP.
- [I] HP at entry drives the hazard more than the encounter. [D] Act 2's first two normal fights and its later ones cost the same HP, a median 13.9% and 14.6%. The first two, entered at full HP after the boss heal, kill 0.5%; the later ones, entered at a median 65%, kill 6.2%. Act 1's first three fights take a median 0% and kill 0.04%.
- [D] After 100 hours, players lose a median 1.4/12/9% in normal fights and 33/40/46% against bosses (Acts 1/2/3), and boss hazards are 13/24/25%. A0 players enter bosses at a median 76/78/90% of max HP.

### F4. The HP budget per act

- [D] A0 players who clear an act take a median 101% of max HP in Act 1, 148% in Act 2 and 153% in Act 3. Their total is 150/184/197% on a first run and 91/131/130% after 100 hours. Their paths pass a median of 3 rest sites per act. Runs that beat Act 3 rest 3.1 times and upgrade 5.2 times.
- [S] Resting heals 30% of max HP. Ironclad's Burning Blood heals 6 HP after each combat, and beating a boss at A0 heals all missing HP (spire-economy §2 and §6).
- [I] Spire therefore deals one to two full HP bars per act and heals most of it back. Six HP on each of about 8 fights an act would be 60% of Ironclad's 80 HP. But the heal after the boss is redundant at A0, where the next act starts at full HP, and healing beyond max HP is lost. [D] Counted per fight from the HP entering it and the damage taken, Burning Blood returns a median 45/45/41% of max HP in Acts 1/2/3 to A0 Ironclads who clear the act (July 2020 slice; the other two slices agree within 1 point on Acts 2–3). In-fight healing makes that a slight overestimate.

### F5. Card offers and skips, as a check on spire-economy

- [D] A0 runs that beat the Act 3 boss took 24.1 card rewards on floors 1–50 from 24.2 fights, 3.8 of them elites. They saw 70.8 cards: 37.6 common, 24.8 uncommon and 8.4 rare. Per act they fought 5.6–5.9 normal or unknown-room fights and 1.1–1.5 elites. The average A0 run, which usually dies, saw 21.6 commons, 13.8 uncommons and 4.1 rares.
- [D] The published rarity odds hold: 60.8/36.6/2.6% after normal fights, 49.7/40.0/10.3% after elites, and all rare after bosses.
- [I] spire-economy's simulation gave 28 rewards and 84 cards (46/29/9) for a full run. That is 16–22% high on rewards, commons and uncommons, while its rare count is within 7%. For a full run on its 25/45/20 pool, each common is offered 1.5 times, each uncommon 0.55 and each rare 0.42, not 1.8, 0.6 and 0.5. Its per-act estimate of about 7 normal fights is also high: the measured figure is about 6.
- [D] Skip rates rise with skill. By act they are 3.9/10.1/19.3% on first runs, 11.5/18.0/26.6% at A0 overall, 21.2/29.6/37.2% after 100 hours and 19.3/34.2/43.8% at A20. spire-economy found no StS1 skip rate.
- [D] A0 wins take a median 63 minutes and first-run wins 85. Deaths come after 29 and 37 minutes.

### F6. What I could not find

- [S] No source publishes a per-act death split or per-fight HP loss for StS1. **Unverified:** this is a negative; a second search during verification also found none. Fox Row gives each encounter's "Fatal%" across all Ascensions, such as The Heart at about 51% and Automaton at 36% for Ironclad (https://foxrow.com/slay-the-spire-statistical-analysis). Bazzaz & Cooper and Andersson et al. (https://aeau.github.io/assets/papers/2023/andersson2023-cog03.pdf) used the dump for path entropy and player clustering. STS Tracker publishes per-encounter average damage and death rates for StS2 only (https://ststracker.app/).

## What this means for YARD

1. **Keep spire-economy's 80/57/55% act-survival target for the newcomer.** [I, F2] It matches Spire's own shape scaled to 25% within 1.5 points. Drop the flat 63% from leads-and-narrative. Under that model Act 1 takes half of all deaths, where Spire's Act 1 takes a quarter to a third.
2. **Re-split variant encounters by the measured exposure.** [I/J, F2] Over four runs a player sees Act 2 about 3.1 times, not 2.5, and Act 3 about 1.7 times. Under leads-and-narrative's R4 run-out rule (V/f visits), its 9 Act 2 variants would repeat on the second visit. Split the variants by exposure, 4 : 3.1 : 1.7. Of 30 variants that gives about 14/10/6 for Acts 1/2/3 (13.6/10.6/5.8 before rounding), against R4's 15/9/6.
3. **Set death-hazard flags per act and fight type.** [I/J, F3, F2] These replace auto-balance's single "non-boss hazard > 5%" flag, which every Act 2 and 3 elite trips at A0 (10.6–18.3%), as do Gremlin Nob (7.3%) and Act 2's later normal fights (6.2%). Only Lagavulin (4.8%) and Sentries (3.6%) pass. I scaled Spire's first-run hazards per fight until 6 normal fights, 2 elites and a boss (spire-economy's slots) give 80/57/55% survival. The newcomer budget per fight:

   | | Normal | Elite | Boss |
   |---|---|---|---|
   | Act 1 | 0.25% | 3% | 13% |
   | Act 2 | 2.4% | 10% | 19% |
   | Act 3 | 2.0% | 9.5% | 24% |

   Flag an encounter at 1.5 times its cell [J]. All-A0 ratios give nearly the same Acts 2–3 and an Act 1 of 0.4/4/11%. How hard the first boss lands is the owner's call, since it sets the newcomer's Act 1 deaths.
4. **Measure encounter difficulty from a fixed entry HP.** [J, F3] In Spire the hazard follows attrition more than the encounter. The harness should report each encounter's HP-loss distribution from 100% and from 60% of max HP, with a standard deck for each act. Run-level hazard should come only from full-run bots. Without that split, the death-hazard flag will blame whichever encounter comes late in an act.
5. **Use per-act HP bands with a per-act damage budget.** [J, F3, F4] spire-economy's 0–8% band for normal fights fits Act 1 only. Spire's normal fights in Acts 2–3 cost a median 12–14%, and 9–12% after 100 hours. Proposed newcomer medians: normal fights 3–8% in Act 1 and 10–15% in Acts 2–3, elites 20–30%, bosses 35–50%, with the Act 1 boss at the low end. Track two figures per act: the total damage taken by players who clear it, and their total healing. With no innate heal (spire-economy recommendation 3), the noir game lacks the 0.4–0.45 HP bars per act that Burning Blood returns to Spire's Ironclad (F4). It must either deal that much less damage or return it through drinks, relics or leads.
6. **Size case tracks to measured fight lengths.** [I, F3] Normal fights last a median 3 turns in Act 1 and 4–5 later, elites 5–6 and bosses 9–10 for newcomers. spire-economy's 7–10-turn elite estimate is too long. At its 1.5–2 symbols per turn, an elite case needs about 8–12 symbols and a boss case 14–20.
7. **Lower the card-offer rates and enlarge the bot budget.** [I, F5] Use offer counts logged from the bots' own runs. If none exist yet, scale spire-economy's per-card offer rates down to the measured ones: 14–18% fewer offers for rewards, commons and uncommons, and 7% fewer for rares. Its sample-size sum then needs about 16% more runs for an uncommon and 7% more for a rare, so its plan of 2,000–3,000 bot runs per tier rises to about 2,200–3,200. Those rates assume spire-economy's 90–100-card pool. Offers per card fall in proportion to pool size, so a larger card pool raises the bot budget by the same factor.
8. **Use skip rate as a skill marker in the newcomer and expert test.** [J, F5] Spire's Act 1 skip rate grows from 3.9% on first runs to 21% after 100 hours. If YARD's expert model skips no more often than its newcomer, its strategy notes have not taught deck discipline.

## Risks and unknowns

- [D] The slices cover 4–7 days each, not the whole dump. They agree with each other at A0, but a sale week could shift the population, and I did not check that the archive copy represents all 77 million runs. First-run rates are less stable (F0): their Act 3 death rate spans 57–64% across slices and builds, so treat the first-run shape as ±4 points.
- [D] A0 mixes newcomers with veterans trying new characters: the Watcher, new in 2020, wins 6.7% at A0 against Ironclad's 11.6%. The experience bands are confounded by character.
- [D] Censoring mid-fight abandons is an assumption. Counted as deaths, they would raise A0's Act 1 rate from 23% to about 30% and Act 2's from 56% to 58–59%. Their short play time points to rerolls, so the true rates sit near the lower ends.
- [S] Fox Row notes that a first run is an account's first, not a person's. For build 2020-01-27 it reports a 6.0% first-run win rate; I get 8.2% for July 2020 on that build (709 of 8,682) and have not reconciled the two. The window matters: August's first runs still on that build win 1.7%.
- [I] `damage` is gross HP lost, so fights with in-fight healing (Reaper, Feed) look costlier than they were.
- [I] The hazard budget treats fights as independent, and attrition makes them dependent. Spire's act survival still lands within 1–3 points of the product of its per-fight hazards, so the budget works as a first approximation.
- [J] Spire is not the noir game. Dual-use cards, case clocks and enemies that keep arriving change fight length and damage, and the Act 2 peak is Mega Crit's content choice. Every band here is a starting point for YARD's own simulation.
- [S] These are StS1 numbers from 2019–2020. Mega Crit puts StS2's A0 win rate at 16% (spire-economy §8), a gentler curve.

## Verification

Checked 2026-12-02 by an independent pass. Every [D] number was recounted with new code, not the author's scripts.

- **The extracted data.** I decoded the first 8 MB of the July 2020 slice straight from the archive (HTTP range request, own LZMA2 decode). All 19,448 runs in it match the author's extracted records field for field: floor, victory, `killed_by`, Ascension, experience, fights, path, HP, max HP, card choices and the filter flags. The archive's own 7z header lists 44,822 JSON files, 68,693,423 runs by file name and the months 2018-10 to 2019-07 and 2020-07 to 2020-09. Internet Archive metadata gives 29,074,129,887 bytes, uploaded 2020-11-15, described as "over 77 million runs". Run timestamps put the slices on 15–18 March 2019, 9–15 July 2020 and 17–22 August 2020. Confirmed.
- **Claim 1 (act death rates).** Recount: 749,476 A0 runs, 23.4/56.3/54.1%, death shares 28.1/48.7/19.9/3.3; 2019 192,814 runs, 22.9/58.8/54.3%. Confirmed. One wording fix: the denominators censor all abandoned runs, not only mid-fight ones (F0, Table 1). The difference is at most 0.5 points.
- **Claim 2 (first runs).** 13,879 runs, 36.2/62.6/61.0%, Act 3 cleared by 8.7%, Act 1 boss hazard 27.6% and median loss 60%. Confirmed. `initializeBoss` forces unseen bosses as stated. In the data, The Guardian is 98.7% of first-run Act 1 boss fights, not all of them (F1). Corrected in F0: first-run act rates vary by up to 7.6 points across slices and builds, not 3.5.
- **Claim 3 (per-fight hazard and HP).** Every cell of Table 2 recounts to the stated rounding: hazard, median and 90th-percentile HP lost, no-damage share and turns. Minimum cell sizes are 2,024 first-run and 143,743 A0 fights. `MetricData.addEncounterData` and `AbstractPlayer.damage` show that `damage` is HP lost after block, including HP-loss damage and overkill, with no healing netted. Confirmed.
- **Claim 4 (turns).** Medians and means match. `GameActionManager` sets `turn = 1` at combat start and adds 1 each player turn. Confirmed.
- **Claim 5 (entry HP).** Act 2's first two normal fights: 0.52% hazard, median loss 13.9%, entry HP 100%. Later ones: 6.23%, 14.6%, 65%. Act 1's first three: 0.04%, median 0%. Confirmed.
- **Claim 6 (scaling to 25%).** Recomputed 81/55/56, 75/57/58 and 79/54/58% survival; 3.25/1.77, 3.01/1.72 and 3.17/1.71 visits; death shares 25/49/26, 33/43/24 and 28/49/24. Confirmed. Corrected: spire-economy's Act 3 55% sits 1.4 points below the range, not inside it (F2). The hazard budget in recommendation 3 recomputes exactly. Corrected: the 30-variant split is 14/10/6, since 14/11/6 sums to 31 (recommendation 2). Also corrected: Lagavulin and Sentries do not trip the 5% flag (recommendation 3).
- **Claim 7 (HP budget).** Damage taken by act clearers, 101/148/153% at A0, 150/184/197% for first runs and 91/131/130% after 100 hours, recounts exactly. So do 3 rest sites per act, 3.1 rests and 5.2 upgrades. Rest 30%, Burning Blood 6 HP and the full A0 boss heal match the wiki and the decompiled `RestOption`, `BurningBlood` and `AbstractDungeon`. Corrected: Burning Blood returns about 40–45% of max HP per act, not 60%. Its heal after the boss is redundant at A0, and heals beyond max HP are lost (F4, recommendation 5).
- **Claim 8 (card offers and skips).** 93,400 runs beat the Act 3 boss: 24.08 rewards, 24.18 fights, 3.84 elites, 70.75 cards (37.59/24.80/8.36). The average A0 run saw 21.61/13.78/4.12. Rarity after normal fights and elites is 60.8/36.6/2.6 and 49.7/40.0/10.3. Skip rates are 3.9, 11.5 and 21.2%. All confirmed. The rarity map rebuilt from sts_lightspeed `Cards.h` matches the author's on all 371 cards. Corrected: the offer-rate cut and the bot-budget increase in recommendation 7 were larger than these figures support.
- **Other figures.** Corrected in F0: build 2020-07-30's first-run win rate is 11.0%, not 9.4%; 9.4% is the August slice across both builds. Corrected in Risks: build 2020-01-27's July first-run rate is 8.2%, not 8.4%. Confirmed: win rates of 10.0% (A0), 6.7% (Watcher) and 11.6% (Ironclad); 15.3% of `killed_by` runs above 0 HP; 13.4% mid-fight abandons; play times 8.5/28.5/62.8/85.2/37.0 min; counting abandons as deaths gives 30.5% and 58.6%; encounter hazards and the 100-hour figures; boss entry HP 76/78/90%; the 2019 hazard agreement; and act survival close to the product of per-fight hazards (within 1 point in my check, using act clearers' fight counts). Corrected: the A0 agreement across builds and years is within 3.2 points, not 2.5.
- **Web sources.** Confirmed: Fox Row's first-run page (77 million+, `player_experience = 0`, the account caveat, 6.0% and 9.8% by build, 9.3% at A0) and its analysis page (The Heart 51.12% and Automaton 35.87% for Ironclad, A0–A20, no per-act split). Bazzaz & Cooper (path entropy; excludes trial, daily, beta, endless and chosen-seed runs) and Andersson et al. (player clustering on the dump) are as described. Mega Crit's Neowsletter 22 (StS1 9% at A0, StS2 16%) matches. Corrected wording: STS Tracker covers StS2 and reports per encounter, not per enemy.
- **Unverified.** F6's negative (no published per-act split) cannot be proven. A search found none. That Fox Row's 9.3% keeps floor-0 runs is inferred from its filter list, which does not mention them.
