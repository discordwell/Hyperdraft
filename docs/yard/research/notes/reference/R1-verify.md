# R1 verified, figure by figure

2026-12-07. An independent check of research unit R1: the three pages
`reference-parity.md`, `reference-matched-figures.md` and `reference-spikes.md`,
and the data files `parity.json`, `figures.json` and `spikes.json` in
`yard/harness/reference/` on the trunk. No owner-late-notes file existed at the
start or at the end.

## Verdict

- `figures.json`, 391 figures: 376 confirmed, 12 confirmed with a label
  corrected, 3 corrected. None unsupported, so none removed.
- `parity.json`: the 20 Ascension levels confirmed, 1 corrected; the
  encounter table confirmed except the Awakened One's peak; the Regular step
  confirmed except the boss damage multiplier and the A0 win rate; 8 screen
  rows matched to a source, 7 not checkable against one.
- `spikes.json`: the 13 cards, 4 starters, 740 holding shares and 19 goes-off
  figures confirmed. The 39 model rows reproduce; each passing control was
  also played by hand, and the by-hand line differs from the model in ways
  the measure must answer (section 5).
- Every figure now carries `verified` in the data files. Every population
  carries `band_use`; every figure from a population that is not strong
  players at the top difficulty carries it too.

## 1. How each source was checked

| Source | Check | Result |
|---|---|---|
| Mega Crit's run dump | The same 2,000,000,000-byte range fetched again and decoded with a new decoder; new filters and counting code | 4,709,248 runs, 0 parse failures; 412,612 at A20; 164,973 A0 wins. Same as R1. |
| Baalorlord's run log | The 48 list pages fetched again; 60 random run files fetched again; all 1,436 cached run files recounted with new code | 2,400 runs, the same ids and results as R1's copy. The 60 files are byte-identical with R1's copies. 1,423 runs pass the filters, as R1 says. |
| SpireBench (arXiv 2610.12596v2) | Table 1, Table 9, Table 12 and the text read | Every figure R1 quotes is there. |
| Forgotten Arbiter, 2020-06-20 | Read | TerrenceM 52/40/46/72% and Lifecoach 94%, last 50 per character. |
| Mega Crit, Neowsletter May 2026 (issue 22) | Read | "9% in StS1" at A0, "3% at A20 in StS1". |
| sts_lightspeed | `MonsterIds.h`, `MonsterMoveDamage.cpp`, `MonsterSpecific.cpp`, `MonsterGroup.cpp`, `MonsterEncounters.h`, `Map.cpp` fetched again | Identical to R1's copies. Every quoted value matches. |
| Slay the Spire wiki | Ascension, Corrupt Heart, Awakened One, Masked Bandits, the four card tables, Colorless Cards, 14 card and relic pages, Merchant, Rest Site, Intent, Card Rewards, Neow, Map Locations | Every quoted value matches, except Battle Hymn's text on the page (section 3). |
| Decompiled screens | `DrawPileViewScreen` fetched; `SingleCardViewPopup` read | The draw pile is sorted unless the player holds Frozen Eye; the inspect view has an upgrade toggle. |

The dump's clean A20 set holds 289,516 runs. R1 counts 289,453 because it
also drops 63 victories on floors other than 52 and 57; with the 1,522 such
A0 victories, that is R1's "1,585 victories on other floors". Rates do not
move. 99.9% of the kept runs fall between 2020-07-09 and 2020-08-07; 354 of
577,585 fall outside, from 2020-07-04 to 2020-08-13.

## 2. Figures by group

| Group | Figures | Status | Note |
|---|---|---|---|
| Population win rates at A20 | 5 | confirmed | "Abandoned" (30.4%) is a run that ended without a victory and with HP above 0; most quit mid-fight. Now stated in the file. |
| Baalorlord's win rates | 5 | confirmed | By year, longest streak (23) and the last 50 (32 won) also confirmed. Every "victory" on his list is a Heart kill: the 2 run files that end on floors 54 and 56 also hold the Heart fight. |
| SpireBench win rates | 4 | confirmed | panacea108, vmService and cheg0 are blocks the players chose to share (Table 9), not complete logs. Now in `band_use`. |
| Forgotten Arbiter win rates | 5 | confirmed | |
| Per-fight tables, 3 populations | 210 | confirmed | Medians, means, 90th percentiles and one-turn shares exact. Fight counts exact but in two cells, off by one (which three fights Neow's Lament skips). |
| Act totals and fights per act | 58 | confirmed | Act totals include the Neow's Lament fights and divide by max HP at the act's last fight. |
| Days off | 12 | confirmed, label corrected | The HP-band shares are rests over Rest-or-Smith choices; Recall, Lift, Dig and Toke are left out. The page called them shares of visits. |
| Pace, went off or not | 12 | confirmed | One cell counts 17,417 fights against R1's 17,423; its values do not move. |
| Damage a turn (enemy HP over median turns) | 40 | confirmed | HP from sts_lightspeed and the wiki; turns recounted; division redone. |
| Goes-off proxies | 19 | confirmed | |
| Enemy HP and peak by act | 21 | 18 confirmed, 3 corrected | Section 3. |

Also confirmed from the dump: Neow's Lament taken by 33.8% of A20 Heart
winners, its three fights won in one turn 90.6% of the time; starting HP at
A20 68/59/64/61 (the Ironclad reads 74 after floor 1, Burning Blood's 6) and
max HP 75/66/71/68; hours on the account, median 358 (p10 137, p90 881) and 89
at A0; the Heart rate by hours played.

## 3. Corrections

| Where | Was | Now | Why |
|---|---|---|---|
| Awakened One's peak attack (`parity.json` encounters; `figures.json` enemy.act3.boss) | 92 at A0 and A20 | 76 at A0, 86 at A20 | R1 counted Dark Echo (40) for both phases. Phase 1 peaks at Soul Strike, 6 x 4; phase 2 at Dark Echo 40. From A4 it has 2 Strength: 8 x 4 and 42. |
| Act 3 boss peak, A0 / A20 / ratio | 52.4 / 57.2 / 1.09 | 47.2 / 55.2 / 1.17 | Follows. Weights recounted; every other encounter's HP and peak reproduce exactly. |
| Boss peak growth, Act 2 to 3 (A20 / A0) | 1.43 / 1.40 | 1.38 / 1.26 | Follows. "Nearly the same at A0 and A20" no longer holds for this one cell. |
| Boss peak growth, Act 1 to 3 (A20 / A0) | 1.48 / 1.45 | 1.43 / 1.31 | Follows. |
| "A20 adds 7 to 14% to the biggest hit" | 7 to 14% | 7 to 17% | Act 3 bosses now 17%. |
| Regular step, boss damage | x0.93 (1/1.08) | x0.91 (1/1.10) | Boss ratios are 1.07, 1.07 and 1.17 by act and 1.13 for the Heart. |
| A0 any-win rate | 9.72% (losses sampled 1 in 20) | 9.75% | Counted exactly: 155,965 wins on floors 51 and 56 of 1,599,317 clean A0 runs. |
| Level 19, Donu and Deca | Deca adds 3 Plated Armor | Deca's Square of Protection gives Donu and Deca 3 Plated Armor each | `MonsterSpecific.cpp`. |
| Levels 17 and 19, A0 column of the page | Louse Curl Up 4-8; Guardian mode shift 35 | 4-8 from A7 (3-7 at A0); 35 from A9 (30 at A0) | The json already said A7 and A9; the page dropped it. |
| Expert's builds | 797, 286, 225, 82, 16, 15, 6 (sums to 1,427) | 795, 286, 224, 81, 16, 15, 6 (1,423) | R1 counted before dropping the 2 seeded and 2 odd-floor runs. |
| Expert's mods | "BaseMod, information mods and RNG Fix" | 233 of the files list their mods (those); the rest list none | |
| Forgotten Arbiter's 83/73/75/97% | "with his correction" | for runs without the Heart | His text. |
| Winning deck's growth, first boss to the Heart | three to four times | 3.0 to 4.7 times (4.0 against the Guardian) | 100 HP a turn over 21.4 to 33. |
| Act 3 boss peak in matched figures, section 5 | 57 | 55 | Follows the Awakened One. |
| Holding shares on the spikes page | Creative AI 27% (expert); Echo Form 49% | 26%; 48% | Rounding: 26.45% and 48.46%. The json was right. |
| Battle Hymn on the spikes page | "innate" | innate when upgraded | Wiki card table: "(Innate.)". The model plays the base card, so its numbers stand. |
| "SpireBench: the expert fights 2.61 elites in Act 1" | the expert | SpireBench's four experts, A20 Ironclad runs that reached the Act 1 boss, won or lost; 2.61 before the boss against 1.95 | Table 12. R1 counts 2.60 for Baalorlord's Heart wins. |
| "Per-fight figures of the two populations agree within a few points" | | Turns and no-damage shares agree; the expert loses less HP in elite, boss and Heart fights (Heart median 36% against 46%; 90th percentiles 7 to 12 points lower) | The tables. |
| "Strong players" for `dump-a20-heart` | strong players | A20 Heart winners | That population is everyone who played A20; see section 4. |

The hand-off summary also needs two fixes: strong players win 40 to 94% of
A20 Heart runs (TerrenceM's Silent is 40%), not 46 to 94%; and per enemy A20
adds 4 to 17%, not 4 to 14%.

## 4. Who each population stands for

Only Baalorlord's log (`bl-a20-heart`, `bl-a20-all`), SpireBench's experts and
Forgotten Arbiter's two players are strong players at the top difficulty.

- `dump-a20-heart` is the 3.2% of runs that went well for everyone who played
  A20. Its figures stay, labelled "comparison only, never a band for the
  strongest player".
- `dump-a20-all` is everyone who played A20. Same label.
- `dump-a0-heart` and `dump-a0-win` are the base difficulty. Same label.
- `r1-model` is R1's model, not players. Same label.
- Enemy figures are game values weighted by how often A20 Heart winners met
  each encounter; they say so.

Where a page called the dump's winners "strong players", it now says "A20 Heart
winners" or "winners".

## 5. The passing controls, played by hand

The model's code was read against each card's text on the wiki. It plays the
published values. Two timings differ from the game: Shuriken's Strength
applies to the attack that earns it, and Echo Form doubles a card on the turn
it is played. With both fixed, no row moves by more than 0.01. A rerun with
another seed moves no growth figure by more than 0.01. The Demon Form row's
median best turn moves from 72 to 81, so that figure is noted as seed-bound.

The by-hand line: the card in the opening hand, played on turn 1; then three
6-damage Strikes a turn, fewer on turn 1 by the card's cost. The Defect adds
its Cracked Core Lightning (3 a turn); poison counts in the turn whose enemy
turn it ticks in; the Watcher stays neutral and has Pure Water's Miracle on
turn 1.

| Control | G9 by hand | G9 in the model | Model, card in the opening hand | Turns 1 to 9 by hand |
|---|---|---|---|---|
| Demon Form | 3.33 (R1's 3.3 confirmed) | 4.11 | 3.68 | 0 24 30 36 42 48 54 60 66 |
| Demon Form+ | 3.86 (R1's 3.9 confirmed) | 4.98 | 4.26 | 0 27 36 45 54 63 72 81 90 |
| Brimstone | 2.20 | 2.33 | 2.33 (a relic) | 24 30 36 42 48 54 60 66 72 |
| Shuriken | 1.86 | 1.51 | 1.51 (a relic) | 18 21 24 27 30 33 36 39 42 |
| Noxious Fumes | 1.47 | 1.50 | 1.50 | 12 20 21 22 23 24 25 26 27 |
| Noxious Fumes+ | 1.77 | 1.88 | 1.86 | 12 21 23 25 27 29 31 33 35 |
| Echo Form | 1.42 | 1.69 | 1.60 | 3 27 27 27 27 27 27 27 27 |
| Deva Form | 1.29 (3.00 if the hand always holds Strikes) | 1.66 | 1.52 | 6 18 18 18 18 18 18 18 18 |
| Devotion | 1.00 | 1.51 | 1.26 | 18 18 18 18 18 54 18 18 18 |
| Devotion+ | 1.67 | 1.64 | 1.63 | 18 18 18 18 54 18 18 54 18 |
| Inflame (not a spike) | 1.12 | 1.46 | 1.36 | 16 24 24 24 24 24 24 24 24 |
| Footwork (not a spike) | 1.12 | 1.05 | 1.07 | 12 18 18 18 18 18 18 18 18 |

Also confirmed by arithmetic: DESIGN 5.5's "2.5 times" is one Strike, 8 on
turn 2 against 20 on turn 8.

What this changes:

- Demon Form clears 3 times either way (3.3 by hand, 4.1 in the model).
  Brimstone sits near 2.2 either way.
- The claim that the weak spikes sit within 0.05 of Inflame holds only with a
  random draw. Inflame reads 1.46 there partly because the model often draws
  it on turn 2 or 3, so the first third holds turns without it, and partly
  because the Ironclad starter itself climbs to 1.19 (Ascender's Bane takes a
  turn-1 slot; Bash's Vulnerable helps the turns after). With the card in the
  opening hand the model gives Inflame 1.36 against 1.50 for Noxious Fumes and
  1.51 for Shuriken; by hand, 1.12 against 1.47 and 1.86.
- Devotion fails once the draw is fixed: 1.26 in the model and 1.00 by hand.
  Its one Divinity turn comes on turn 6, in the middle third, where the 9-turn
  measure does not look.
- Noxious Fumes and Devotion were compared with Inflame across starters. Read
  against its own starter, Noxious Fumes reads 1.58 and Inflame 1.23; Shuriken
  (1.27) and Devotion (1.28) still sit by Inflame.

The page and `spikes.json` now carry this: `by_hand` and
`growth_L9_card_in_opening_hand` on each control.

## 6. Gaps

- Nothing was unsupported; no figure was removed.
- Seven screen rows (character select, top bar, combat rewards, event, deck
  view, death or victory, run history) describe the game from knowledge.
  `parity.json` marks each `checked`; check them in play before marking parity.
- The growth measure depends on when the card is drawn (section 5). Finding Z2
  must fix the draw or read growth against the card's own starter before it
  sets a line, and must say what it does about Devotion.
- The built decks are R1's choice. They keep the co-held cards the model plays
  and skip others held more often (Shockwave, Feel No Pain, Reaper for Demon
  Form; Piercing Wail, Well-Laid Plans for Noxious Fumes). The Watcher deck
  adds Prostrate, which 44% of Devotion decks hold and 17% of Deva Form decks.
- No other simulator checked the model. The by-hand lines are a check on it,
  not a second simulator.
- R1's build scripts (`growth.py`'s peak table, `build_reference.py`, the
  matched-figures template) still carry the errors fixed here. A rerun of R1's
  refresh would undo these corrections. When the scripts move into the
  repository, fix the Awakened One's peak there and add a test for it.
- No code in the repository changed, so no regression test was added.

## How to check this check

The scripts are in the session scratchpad under `v1/scripts`: `vfetch.sh`
fetches the dump range in 20 parts; `vextract.py` decodes it; `vcount.py`
recounts every population; `vcompare.py` compares each figure; `vbands.py`
and `vholds.py` recount the HP bands, holdings, Neow's Lament and floor-1 HP;
`blfetch.sh` fetches the expert's list and a sample of run files; `vapply.py`
writes the corrections and marks into the data files and is idempotent. The
scratchpad is temporary.
